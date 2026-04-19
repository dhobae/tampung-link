-- Run this SQL in Supabase SQL Editor (https://supabase.com/dashboard)
-- Go to your project > SQL Editor > New query > Paste and run

CREATE TABLE IF NOT EXISTS items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('link', 'text')),
  content TEXT NOT NULL,
  title TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_items_type ON items(type);
CREATE INDEX IF NOT EXISTS idx_items_created_at ON items(created_at DESC);

-- Enable Row Level Security (RLS) but allow all operations with anon key
ALTER TABLE items ENABLE ROW LEVEL SECURITY;

-- Policy to allow all operations (since auth is handled at app level)
CREATE POLICY "Allow all operations" ON items
  FOR ALL
  USING (true)
  WITH CHECK (true);
