const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://jiqqikfkgaehugjpczhp.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImppcXFpa2ZrZ2FlaHVnanBjemhwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NjU3OTcwMiwiZXhwIjoyMDkyMTU1NzAyfQ.9SfRfheeFEO-PB98y3_7yM_T7hBbtMdutdSAW41Wb4Y'
);

async function setup() {
  // Try to create table using rpc or direct SQL
  const { data, error } = await supabase.rpc('exec_sql', {
    query: `
      CREATE TABLE IF NOT EXISTS items (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        type TEXT NOT NULL CHECK (type IN ('link', 'text')),
        content TEXT NOT NULL,
        title TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `
  });
  
  if (error) {
    console.log('RPC not available, trying REST check...');
    // Check if table exists by trying to query it
    const { data: items, error: queryErr } = await supabase
      .from('items')
      .select('id')
      .limit(1);
    
    if (queryErr) {
      console.log('Table does not exist yet. Error:', queryErr.message);
      console.log('');
      console.log('Please run the SQL from supabase-schema.sql in your Supabase SQL Editor');
      console.log('URL: https://supabase.com/dashboard/project/jiqqikfkgaehugjpczhp/sql/new');
    } else {
      console.log('Table "items" already exists! Ready to go.');
    }
  } else {
    console.log('Table created successfully!');
  }
}

setup().catch(console.error);
