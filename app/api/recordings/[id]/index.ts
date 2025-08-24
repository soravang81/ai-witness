import { authenticateUser } from '@/app/lib/auth';
import prisma from '@/prisma/client';
import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const user = await authenticateUser(req);
    if (!user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { page = 1, limit = 10, status, category } = req.query;
    
    const where: any = { userId: user.id };
    if (status) where.status = status;

    const recordings = await prisma.recording.findMany({
      where,
      include: {
        metadata: true,
        activities: category ? {
          where: { category: category as any }
        } : true,
        legalReports: true
      },
      orderBy: { createdAt: 'desc' },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit)
    });

    const total = await prisma.recording.count({ where });

    res.json({
      success: true,
      recordings: recordings.map((recording: any) => ({
        ...recording,
        metadata: recording.metadata as any,
        activities: recording.activities as any,
        legalReports: recording.legalReports as any
      })),
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    console.error('Recordings fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch recordings' });
  }
}