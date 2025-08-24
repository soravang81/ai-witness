import { authenticateUser } from '@/app/lib/auth';
import { generateBlockchainHash, deployToBlockchain } from '@/app/lib/blockchain';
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

    // Check recording limits
    if (user.recordingsLeft <= 0) {
      return res.status(403).json({ error: 'Recording limit reached. Please upgrade your plan.' });
    }

    const {
      sessionId,
      duration,
      fileSize,
      metadata,
      activities
    } = req.body;

    // Generate blockchain verification
    const blockchainHash = generateBlockchainHash();
    
    // Create recording
    const recording = await prisma.recording.create({
      data: {
        sessionId,
        userId: user.id,
        duration,
        fileSize,
        blockchainHash,
        recordingStarted: new Date(Date.now() - duration),
        recordingEnded: new Date(),
        status: 'PROCESSING',
        
        // Create metadata
        metadata: {
          create: {
            ...metadata,
            integrityScore: 0,
            complianceScore: 0,
            admissible: false
          }
        },
        
        // Create activities
        activities: {
          create: activities.map((activity: any) => ({
            timestamp: new Date(activity.timestamp),
            activity: activity.activity,
            details: activity.details,
            category: activity.category.toUpperCase(),
            confidence: activity.confidence,
            windowTitle: activity.windowTitle,
            keywordMatches: activity.keywordMatches || []
          }))
        }
      },
      include: {
        metadata: true,
        activities: true
      }
    });

    // Update user's recording count
    await prisma.user.update({
      where: { id: user.id },
      data: { recordingsLeft: user.recordingsLeft - 1 }
    });

    // Background: Deploy to blockchain and IPFS
    deployToBlockchain(recording.id, blockchainHash);

    res.status(201).json({
      success: true,
      recording: {
        id: recording.id,
        sessionId: recording.sessionId,
        blockchainHash: recording.blockchainHash,
        legalCompliance: {
          score: recording.metadata?.complianceScore || 0,
          admissible: recording.metadata?.admissible || false
        }
      }
    });
  } catch (error) {
    console.error('Recording creation error:', error);
    res.status(500).json({ error: 'Failed to create recording' });
  }
}