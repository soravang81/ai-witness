import { createClient } from '@supabase/supabase-js';

// Supabase configuration - replace with your actual config
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'your-supabase-url';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'your-supabase-anon-key';

// Create Supabase client with proper configuration
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  },
  global: {
    headers: {
      'X-Client-Info': 'ai-witness'
    }
  }
});

// Recording storage functions
export const uploadRecording = async (file: Blob, metadata: any): Promise<string> => {
  console.log('🚀 Starting Supabase upload process...');
  
  const sessionId = metadata.sessionId || metadata.id || `session_${Date.now()}`;
  const fileName = `recordings/${sessionId}_${Date.now()}.webm`;
  
  console.log('📁 File details:', {
    fileName,
    size: `${(file.size / 1024 / 1024).toFixed(2)}MB`,
    sessionId
  });
  
  try {
    // Upload file to Supabase Storage
    console.log('☁️ Uploading file to Supabase Storage...');
    const { data, error } = await supabase.storage
      .from('recordings')
      .upload(fileName, file, {
        contentType: 'video/webm',
        cacheControl: '3600'
      });

    if (error) {
      console.error('❌ Supabase storage upload error:', error);
      throw error;
    }

    console.log('✅ File uploaded to storage successfully');

    // Get public URL
    console.log('🔗 Generating public download URL...');
    const { data: urlData } = supabase.storage
      .from('recordings')
      .getPublicUrl(fileName);

    console.log('📋 URL generated:', urlData.publicUrl);

    // Prepare data for database insertion with optimized metadata
    const optimizedMetadata = {
      ...metadata,
      // Limit activities to prevent timeout - keep only essential data
      activities: (metadata.activities || []).slice(0, 50).map((activity: any) => ({
        id: activity.id,
        timestamp: activity.timestamp,
        type: activity.type,
        category: activity.category,
        confidence: activity.confidence,
        // Include only essential element data
        element: activity.element ? {
          tagName: activity.element.tagName,
          id: activity.element.id,
          textContent: activity.element.textContent?.substring(0, 100),
          type: activity.element.type
        } : null,
        // Include only essential context
        context: activity.context ? {
          pageUrl: activity.context.pageUrl,
          pageTitle: activity.context.pageTitle
        } : null,
        // Include AI analysis summary
        aiAnalysis: activity.aiAnalysis ? {
          intent: activity.aiAnalysis.intent,
          riskLevel: activity.aiAnalysis.riskLevel,
          complianceScore: activity.aiAnalysis.complianceScore
        } : null
      })),
      // Add activity summary for quick access
      activitySummary: {
        totalActivities: metadata.activities?.length || 0,
        categories: (metadata.activities || []).reduce((acc: any, activity: any) => {
          acc[activity.category] = (acc[activity.category] || 0) + 1;
          return acc;
        }, {}),
        averageConfidence: metadata.activities?.length ? 
          Math.round(metadata.activities.reduce((sum: number, activity: any) => sum + activity.confidence, 0) / metadata.activities.length) : 0,
        highRiskActivities: (metadata.activities || []).filter((activity: any) => 
          activity.aiAnalysis?.riskLevel === 'high'
        ).length
      }
    };

    const dbData = {
      session_id: sessionId,
      file_name: fileName,
      download_url: urlData.publicUrl,
      uploaded_at: new Date().toISOString(),
      file_size: file.size,
      metadata: optimizedMetadata,
      duration: metadata.duration || 0,
      activities: optimizedMetadata.activities,
      ai_insights: metadata.aiInsights || [],
      legal_compliance: metadata.legalCompliance || {},
      size: metadata.size || file.size,
      format: metadata.format || 'webm',
      quality: metadata.quality || 'HD 1080p'
    };

    console.log('💾 Saving metadata to Supabase Database...');
    console.log('📊 Database payload:', {
      session_id: dbData.session_id,
      file_size: `${(dbData.file_size / 1024 / 1024).toFixed(2)}MB`,
      duration: `${Math.floor(dbData.duration / 1000)}s`,
      activities_count: dbData.activities.length,
      blockchain_hash: metadata.metadata?.blockchainHash || 'N/A (will be updated after blockchain transaction)'
    });

    // Save metadata to Supabase Database with retry mechanism
    let dbError = null;
    let retryCount = 0;
    const maxRetries = 3;
    
    while (retryCount < maxRetries) {
      try {
        const { error } = await supabase
          .from('recordings')
          .insert(dbData);
        
        if (error) {
          dbError = error;
          retryCount++;
          
          if (retryCount < maxRetries) {
            console.log(`⚠️ Database insert failed, retrying (${retryCount}/${maxRetries})...`);
            // Wait before retry
            await new Promise(resolve => setTimeout(resolve, 1000 * retryCount));
          }
        } else {
          break; // Success
        }
      } catch (error) {
        dbError = error;
        retryCount++;
        
        if (retryCount < maxRetries) {
          console.log(`⚠️ Database insert exception, retrying (${retryCount}/${maxRetries})...`);
          await new Promise(resolve => setTimeout(resolve, 1000 * retryCount));
        }
      }
    }

    if (dbError) {
      console.error('❌ Database insert failed after retries:', dbError);
      
      // If it's a timeout error, try with minimal data
      if ((dbError as any).message?.includes('timeout')) {
        console.log('🔄 Attempting to save with minimal data...');
        
        const minimalData = {
          session_id: sessionId,
          file_name: fileName,
          download_url: urlData.publicUrl,
          uploaded_at: new Date().toISOString(),
          file_size: file.size,
          metadata: {
            sessionId: metadata.sessionId,
            timestamp: metadata.timestamp,
            activitySummary: {
              totalActivities: metadata.activities?.length || 0,
              averageConfidence: metadata.activities?.length ? 
                Math.round(metadata.activities.reduce((sum: number, activity: any) => sum + activity.confidence, 0) / metadata.activities.length) : 0
            }
          },
          duration: metadata.duration || 0,
          activities: [],
          ai_insights: [],
          legal_compliance: metadata.legalCompliance || {},
          size: metadata.size || file.size,
          format: metadata.format || 'webm',
          quality: metadata.quality || 'HD 1080p'
        };
        
        const { error: minimalError } = await supabase
          .from('recordings')
          .insert(minimalData);
        
        if (minimalError) {
          console.error('❌ Minimal data insert also failed:', minimalError);
          throw minimalError;
        } else {
          console.log('✅ Saved with minimal data due to timeout');
        }
      } else {
        throw dbError;
      }
    }

    console.log('✅ Metadata saved to database successfully');
    console.log('🎉 Supabase upload process completed!');
    
    return urlData.publicUrl;
  } catch (error) {
    console.error('Error uploading recording:', error);
    throw error;
  }
};

export const deleteRecording = async (fileName: string): Promise<void> => {
  try {
    // Delete from Supabase Storage
    const { error: storageError } = await supabase.storage
      .from('recordings')
      .remove([fileName]);

    if (storageError) {
      console.error('Storage delete error:', storageError);
      throw storageError;
    }

    // Delete from Supabase Database
    const { error: dbError } = await supabase
      .from('recordings')
      .delete()
      .eq('file_name', fileName);

    if (dbError) {
      console.error('Database delete error:', dbError);
      throw dbError;
    }
  } catch (error) {
    console.error('Error deleting recording:', error);
    throw error;
  }
};

export const getRecordings = async (): Promise<any[]> => {
  try {
    const { data, error } = await supabase
      .from('recordings')
      .select('*')
      .order('uploaded_at', { ascending: false });

    if (error) {
      console.error('Database fetch error:', error);
      throw error;
    }

    return data || [];
  } catch (error) {
    console.error('Error fetching recordings:', error);
    return [];
  }
};

// Get recording by ID
export const getRecordingById = async (id: string): Promise<any> => {
  try {
    const { data, error } = await supabase
      .from('recordings')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error('Database fetch error:', error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error('Error fetching recording:', error);
    return null;
  }
};

// Update blockchain hash after successful transaction
export const updateBlockchainHash = async (sessionId: string, transactionHash: string): Promise<void> => {
  try {
    console.log('🔗 Updating blockchain hash in database:', { sessionId, transactionHash });
    
    // First, get the current recording to update its metadata
    const { data: recording, error: fetchError } = await supabase
      .from('recordings')
      .select('metadata')
      .eq('session_id', sessionId)
      .single();

    if (fetchError) {
      console.error('❌ Failed to fetch recording:', fetchError);
      throw fetchError;
    }

    // Update the metadata object with the blockchain hash
    const updatedMetadata = {
      ...recording.metadata,
      blockchainHash: transactionHash
    };

    // Try to update with updated_at column first
    let { error } = await supabase
      .from('recordings')
      .update({ 
        metadata: updatedMetadata,
        updated_at: new Date().toISOString()
      })
      .eq('session_id', sessionId);

    // If that fails, try without updated_at column
    if (error && error.message?.includes('updated_at')) {
      console.log('⚠️ updated_at column not found, trying without it...');
      const { error: fallbackError } = await supabase
        .from('recordings')
        .update({ 
          metadata: updatedMetadata
        })
        .eq('session_id', sessionId);
      
      if (fallbackError) {
        console.error('❌ Failed to update blockchain hash (fallback):', fallbackError);
        throw fallbackError;
      }
    } else if (error) {
      console.error('❌ Failed to update blockchain hash:', error);
      throw error;
    }

    console.log('✅ Blockchain hash updated successfully in metadata');
  } catch (error) {
    console.error('Error updating blockchain hash:', error);
    throw error;
  }
}; 