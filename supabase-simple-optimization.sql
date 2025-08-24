-- Simple Database Optimization for AI Witness
-- Works with current schema (camelCase columns)

-- 1. Set statement timeout (if possible)
-- Note: This may fail in managed databases like Supabase/Neon
DO $$
BEGIN
  ALTER DATABASE current_database() SET statement_timeout = '300s';
EXCEPTION
  WHEN insufficient_privilege THEN
    RAISE NOTICE 'Cannot set statement_timeout - managed database';
END $$;

-- 2. Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_recordings_sessionid ON recordings("sessionId");
CREATE INDEX IF NOT EXISTS idx_recordings_userid ON recordings("userId");
CREATE INDEX IF NOT EXISTS idx_recordings_createdat ON recordings("createdAt");
CREATE INDEX IF NOT EXISTS idx_recordings_status ON recordings(status);
CREATE INDEX IF NOT EXISTS idx_recordings_blockchainhash ON recordings("blockchainHash");

-- 3. Add indexes for activities table
CREATE INDEX IF NOT EXISTS idx_activities_recordingid ON activities("recordingId");
CREATE INDEX IF NOT EXISTS idx_activities_type ON activities(type);
CREATE INDEX IF NOT EXISTS idx_activities_timestamp ON activities(timestamp);

-- 4. Add indexes for legal_reports table
CREATE INDEX IF NOT EXISTS idx_legal_reports_recordingid ON legal_reports("recordingId");
CREATE INDEX IF NOT EXISTS idx_legal_reports_createdat ON legal_reports("createdAt");

-- 5. Add indexes for recording_metadata table
CREATE INDEX IF NOT EXISTS idx_recording_metadata_recordingid ON recording_metadata("recordingId");

-- 6. Add indexes for blockchain_transactions table
CREATE INDEX IF NOT EXISTS idx_blockchain_transactions_hash ON blockchain_transactions(hash);
CREATE INDEX IF NOT EXISTS idx_blockchain_transactions_createdat ON blockchain_transactions("createdAt");

-- 7. Add indexes for users table
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_createdat ON users("createdAt");

-- 8. Add indexes for api_keys table
CREATE INDEX IF NOT EXISTS idx_api_keys_userid ON api_keys("userId");
CREATE INDEX IF NOT EXISTS idx_api_keys_createdat ON api_keys("createdAt");

-- 9. Create a function to get database statistics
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

-- 10. Create a function to get recording statistics
CREATE OR REPLACE FUNCTION get_recording_stats()
RETURNS TABLE (
  total_recordings BIGINT,
  total_activities BIGINT,
  total_legal_reports BIGINT,
  avg_recording_duration NUMERIC,
  total_file_size BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(r.id) as total_recordings,
    COUNT(a.id) as total_activities,
    COUNT(lr.id) as total_legal_reports,
    ROUND(AVG(r.duration), 2) as avg_recording_duration,
    SUM(r."fileSize") as total_file_size
  FROM recordings r
  LEFT JOIN activities a ON r.id = a."recordingId"
  LEFT JOIN legal_reports lr ON r.id = lr."recordingId";
END;
$$ LANGUAGE plpgsql;

-- 11. Create a function to clean up old data (optional)
CREATE OR REPLACE FUNCTION cleanup_old_recordings(days_old INTEGER DEFAULT 30)
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM recordings 
  WHERE "createdAt" < NOW() - INTERVAL '1 day' * days_old
  AND status = 'COMPLETED';
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

-- 12. Add comments for documentation
COMMENT ON FUNCTION get_database_stats() IS 'Get database table statistics for monitoring';
COMMENT ON FUNCTION get_recording_stats() IS 'Get recording statistics for analytics';
COMMENT ON FUNCTION cleanup_old_recordings(INTEGER) IS 'Clean up old completed recordings';

-- 13. Analyze tables for better query planning
ANALYZE recordings;
ANALYZE activities;
ANALYZE legal_reports;
ANALYZE recording_metadata;
ANALYZE blockchain_transactions;
ANALYZE users;
ANALYZE api_keys;

-- 14. Show current statistics
SELECT 'Database optimization completed. Current stats:' as message;
SELECT get_database_stats();
SELECT 'Recording stats:' as message;
SELECT get_recording_stats(); 