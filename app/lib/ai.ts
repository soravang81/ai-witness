import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || "sk-abcdqrstefgh5678abcdqrstefgh5678abcdqrst"
});

export async function analyzeWithOpenAI(data: any) {
  const prompt = `
Analyze this legal recording data and provide insights:

Transcript: ${data.transcript}
Duration: ${data.duration}ms
Existing Activities: ${JSON.stringify(data.existingActivities)}

Please identify:
1. Key legal events and their significance
2. Evidence quality and admissibility factors
3. Potential legal implications
4. Confidence scores for each finding

Return as JSON with: events, insights, legalSignificance, overallConfidence
`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4',
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' }
  });

  return JSON.parse(response.choices[0].message.content!);
}

export function detectKeyEvents(events: any[]) {
  return events.filter(event => 
    event.legalSignificance > 0.7 || 
    event.category === 'LEGAL' ||
    event.keywords.some((k: string) => 
      ['contract', 'payment', 'dispute', 'harassment', 'violation'].includes(k.toLowerCase())
    )
  );
}

// Helper functions
function calculateIntegrityScore(metadata: any): number {
  let score = 0;
  if (metadata.blockchainHash) score += 25;
  if (metadata.coordinates) score += 20;
  if (metadata.ipAddress) score += 15;
  if (metadata.consentProvided) score += 20;
  if (metadata.encryptionLevel === 'AES-256') score += 20;
  return Math.min(score, 100);
}

function calculateComplianceScore(metadata: any, activities: any[]): number {
  let score = calculateIntegrityScore(metadata);
  if (activities.length > 0) score += 10;
  if (activities.some(a => a.confidence > 90)) score += 10;
  return Math.min(score, 100);
}

function calculateAdmissibility(metadata: any, activities: any[]): boolean {
  return calculateComplianceScore(metadata, activities) >= 80;
}

function formatRecordingResponse(recording: any) {
  return {
    id: recording.id,
    sessionId: recording.sessionId,
    duration: recording.duration,
    fileSize: recording.fileSize,
    status: recording.status,
    videoUrl: recording.videoUrl,
    thumbnailUrl: recording.thumbnailUrl,
    blockchainHash: recording.blockchainHash,
    createdAt: recording.createdAt,
    legalCompliance: {
      score: recording.metadata?.complianceScore || 0,
      admissible: recording.metadata?.admissible || false
    },
    activities: recording.activities?.length || 0,
    reports: recording.legalReports?.length || 0
  };
}
