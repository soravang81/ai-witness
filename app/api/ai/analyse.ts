import { authenticateUser } from '@/app/lib/auth';
import { analyzeWithOpenAI, detectKeyEvents } from '@/app/lib/ai';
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

    const { recordingId, audioTranscript, videoFrames } = req.body;

    const recording = await prisma.recording.findFirst({
      where: { id: recordingId, userId: user.id },
      include: { activities: true }
    });

    if (!recording) {
      return res.status(404).json({ error: 'Recording not found' });
    }

    // Advanced AI analysis
    const aiAnalysis = await analyzeWithOpenAI({
      transcript: audioTranscript,
      existingActivities: recording.activities,
      duration: recording.duration
    });

    // Detect key legal events
    const keyEvents = detectKeyEvents(aiAnalysis.events);

    // Update activities with enhanced AI insights
    const enhancedActivities = await Promise.all(
      recording.activities.map(async (activity) => {
        const enhancement = aiAnalysis.enhancements.find((e: any) => e.activityId === activity.id);
        if (enhancement) {
          return await prisma.activity.update({
            where: { id: activity.id },
            data: {
              confidence: Math.max(activity.confidence, enhancement.confidence),
              details: enhancement.details || activity.details,
              keywordMatches: enhancement.keywords || activity.keywordMatches
            }
          });
        }
        return activity;
      })
    );

    res.json({
      success: true,
      analysis: {
        keyEvents,
        enhancedActivities,
        aiInsights: aiAnalysis.insights,
        legalSignificance: aiAnalysis.legalSignificance,
        confidenceScore: aiAnalysis.overallConfidence
      }
    });
  } catch (error) {
    console.error('AI analysis error:', error);
    res.status(500).json({ error: 'AI analysis failed' });
  }
}
