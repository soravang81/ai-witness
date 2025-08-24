-- Database Optimization for Large Activity Datasets
-- Run this in your Supabase SQL Editor to optimize performance

-- 1. Increase statement timeout for large inserts
ALTER DATABASE postgres SET statement_timeout = '60s';

-- 2. Optimize the recordings table for JSONB performance
CREATE INDEX IF NOT EXISTS idx_recordings_metadata_gin ON recordings USING GIN (metadata);
CREATE INDEX IF NOT EXISTS idx_recordings_activities_gin ON recordings USING GIN (activities);

-- 3. Add compression for large JSONB columns
ALTER TABLE recordings ALTER COLUMN metadata SET COMPRESSION lz4;
ALTER TABLE recordings ALTER COLUMN activities SET COMPRESSION lz4;
ALTER TABLE recordings ALTER COLUMN ai_insights SET COMPRESSION lz4;
ALTER TABLE recordings ALTER COLUMN legal_compliance SET COMPRESSION lz4;

-- 4. Create a separate activities table for better performance (optional)
CREATE TABLE IF NOT EXISTS recording_activities (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  recording_id UUID REFERENCES recordings(id) ON DELETE CASCADE,
  activity_id TEXT NOT NULL,
  occurred_at TIMESTAMP WITH TIME ZONE NOT NULL,
  type TEXT NOT NULL,
  category TEXT NOT NULL,
  confidence INTEGER NOT NULL,
  element_data JSONB,
  context_data JSONB,
  form_data JSONB,
  ai_analysis JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Create indexes for the activities table
CREATE INDEX IF NOT EXISTS idx_recording_activities_recording_id ON recording_activities(recording_id);
CREATE INDEX IF NOT EXISTS idx_recording_activities_occurred_at ON recording_activities(occurred_at);
CREATE INDEX IF NOT EXISTS idx_recording_activities_type ON recording_activities(type);
CREATE INDEX IF NOT EXISTS idx_recording_activities_category ON recording_activities(category);

-- 6. Create a function to migrate activities to separate table
CREATE OR REPLACE FUNCTION migrate_activities_to_separate_table()
RETURNS void AS $$
DECLARE
  rec_record RECORD;
  activity_record RECORD;
BEGIN
  FOR rec_record IN SELECT id, activities FROM recordings WHERE activities IS NOT NULL AND jsonb_array_length(activities) > 0
  LOOP
    FOR activity_record IN SELECT * FROM jsonb_array_elements(rec_record.activities)
    LOOP
      INSERT INTO recording_activities (
        recording_id,
        activity_id,
        occurred_at,
        type,
        category,
        confidence,
        element_data,
        context_data,
        form_data,
        ai_analysis
      ) VALUES (
        rec_record.id,
        activity_record->>'id',
        (activity_record->>'timestamp')::timestamp with time zone,
        activity_record->>'type',
        activity_record->>'category',
        (activity_record->>'confidence')::integer,
        activity_record->'element',
        activity_record->'context',
        activity_record->'formData',
        activity_record->'aiAnalysis'
      );
    END LOOP;
  END LOOP;
END;
$$ LANGUAGE plpgsql;

-- 7. Create a view for easy access to recording data with activities
CREATE OR REPLACE VIEW recordings_with_activities AS
SELECT 
  r.*,
  COUNT(ra.id) as activity_count,
  AVG(ra.confidence) as avg_confidence,
  MAX(ra.occurred_at) as last_activity_time
FROM recordings r
LEFT JOIN recording_activities ra ON r.id = ra.recording_id
GROUP BY r.id;

-- 8. Create a function to get activities for a recording
CREATE OR REPLACE FUNCTION get_recording_activities(recording_uuid UUID)
RETURNS TABLE (
  activity_id TEXT,
  occurred_at TIMESTAMP WITH TIME ZONE,
  type TEXT,
  category TEXT,
  confidence INTEGER,
  element_data JSONB,
  context_data JSONB,
  form_data JSONB,
  ai_analysis JSONB
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ra.activity_id,
    ra.occurred_at,
    ra.type,
    ra.category,
    ra.confidence,
    ra.element_data,
    ra.context_data,
    ra.form_data,
    ra.ai_analysis
  FROM recording_activities ra
  WHERE ra.recording_id = recording_uuid
  ORDER BY ra.occurred_at;
END;
$$ LANGUAGE plpgsql;

-- 9. Add RLS policies for the activities table
ALTER TABLE recording_activities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on recording_activities" ON recording_activities
  FOR ALL USING (true) WITH CHECK (true);

-- 10. Grant permissions
GRANT ALL ON recording_activities TO anon;
GRANT ALL ON recording_activities TO authenticated;
GRANT ALL ON recording_activities TO service_role;

-- 11. Create a function to clean up old activities (optional)
CREATE OR REPLACE FUNCTION cleanup_old_activities(days_to_keep INTEGER DEFAULT 30)
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM recording_activities 
  WHERE created_at < NOW() - INTERVAL '1 day' * days_to_keep;
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

-- 12. Create a scheduled job to clean up old activities (optional)
-- Note: This requires pg_cron extension which may not be available in Supabase
-- SELECT cron.schedule('cleanup-old-activities', '0 2 * * *', 'SELECT cleanup_old_activities(30);');

-- 13. Add performance monitoring
CREATE OR REPLACE FUNCTION get_database_stats()
RETURNS TABLE (
  table_name TEXT,
  row_count BIGINT,
  table_size TEXT,
  index_size TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    schemaname||'.'||relname as table_name,
    n_tup_ins + n_tup_upd + n_tup_del as row_count,
    pg_size_pretty(pg_total_relation_size(relid)) as table_size,
    pg_size_pretty(pg_indexes_size(relid)) as index_size
  FROM pg_stat_user_tables
  WHERE schemaname = 'public'
  ORDER BY pg_total_relation_size(relid) DESC;
END;
$$ LANGUAGE plpgsql;

-- 14. Create a function to optimize table performance (VACUUM is not allowed inside functions)
CREATE OR REPLACE FUNCTION optimize_tables()
RETURNS void AS $$
BEGIN
  -- Analyze tables to update statistics
  ANALYZE recordings;
  ANALYZE recording_activities;
END;
$$ LANGUAGE plpgsql;

-- Optional: run these manually outside any transaction block
-- VACUUM (ANALYZE) recordings;
-- VACUUM (ANALYZE) recording_activities;

-- 15. Add comments for documentation
COMMENT ON TABLE recording_activities IS 'Separate table for storing detailed activity data to improve performance';
COMMENT ON FUNCTION migrate_activities_to_separate_table() IS 'Migrates activities from recordings.metadata to separate table';
COMMENT ON FUNCTION get_recording_activities(UUID) IS 'Returns all activities for a specific recording';
COMMENT ON FUNCTION cleanup_old_activities(INTEGER) IS 'Removes activities older than specified days';
COMMENT ON FUNCTION get_database_stats() IS 'Returns database statistics for monitoring';
COMMENT ON FUNCTION optimize_tables() IS 'Optimizes table performance with analyze and vacuum';

-- 16. Create a trigger to automatically migrate new activities
CREATE OR REPLACE FUNCTION trigger_migrate_activities()
RETURNS TRIGGER AS $$
DECLARE
  activity_record RECORD;
BEGIN
  -- Only process if activities are being inserted
  IF NEW.activities IS NOT NULL AND jsonb_array_length(NEW.activities) > 0 THEN
    -- Clear existing activities for this recording
    DELETE FROM recording_activities WHERE recording_id = NEW.id;
    
    -- Insert new activities
    FOR activity_record IN SELECT * FROM jsonb_array_elements(NEW.activities)
    LOOP
      INSERT INTO recording_activities (
        recording_id,
        activity_id,
        occurred_at,
        type,
        category,
        confidence,
        element_data,
        context_data,
        form_data,
        ai_analysis
      ) VALUES (
        NEW.id,
        activity_record->>'id',
        (activity_record->>'timestamp')::timestamp with time zone,
        activity_record->>'type',
        activity_record->>'category',
        (activity_record->>'confidence')::integer,
        activity_record->'element',
        activity_record->'context',
        activity_record->'formData',
        activity_record->'aiAnalysis'
      );
    END LOOP;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create the trigger
DROP TRIGGER IF EXISTS recordings_activities_migration ON recordings;
CREATE TRIGGER recordings_activities_migration
  AFTER INSERT OR UPDATE ON recordings
  FOR EACH ROW
  EXECUTE FUNCTION trigger_migrate_activities();

-- 17. Final optimization
-- Run this to apply all optimizations
SELECT optimize_tables();
SELECT get_database_stats(); 