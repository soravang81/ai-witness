import { authenticateUser } from '@/app/lib/auth';
import prisma from '@/prisma/client';
import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const user = await authenticateUser(req);
    if (!user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { recordingId, reportType, caseId } = req.body;

    // Get recording with all data
    const recording = await prisma.recording.findFirst({
      where: { id: recordingId, userId: user.id },
      include: {
        metadata: true,
        activities: true
      }
    });

    if (!recording) {
      return res.status(404).json({ error: 'Recording not found' });
    }

    let reportContent;
    switch (reportType) {
      case 'COURT_AFFIDAVIT':
        reportContent = generateAffidavit(recording, user);
        break;
      case 'UPWORK_DISPUTE':
        reportContent = generateDisputeReport(recording, 'upwork');
        break;
      case 'HR_INCIDENT':
        reportContent = generateDisputeReport(recording, 'hr');
        break;
      default:
        return res.status(400).json({ error: 'Invalid report type' });
    }

    // Create legal report
    const legalReport = await prisma.legalReport.create({
      data: {
        recordingId,
        userId: user.id,
        reportType: reportType.toUpperCase(),
        caseId,
        affidavit: reportContent.affidavit,
        summary: reportContent.summary,
        keyFindings: reportContent.keyFindings
      }
    });

    res.json({
      success: true,
      report: {
        id: legalReport.id,
        reportType: legalReport.reportType,
        generatedAt: legalReport.generatedAt,
        content: reportContent
      }
    });
  } catch (error) {
    console.error('Report generation error:', error);
    res.status(500).json({ error: 'Failed to generate report' });
  }
}
