
require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error("Missing SUPABASE_URL or SUPABASE_KEY");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function checkConnection() {
  console.log("Testing Supabase connection...");
  try {
    // Try to select from messages table to see if it exists
    const { data, error } = await supabase.from('messages').select('count', { count: 'exact', head: true });

    if (error) {
      console.error("Supabase Error Code:", error.code);
      console.error("Message:", error.message);
      
      if (error.code === '42P01') { // undefined_table
        console.log("\n⚠️  The 'messages' table is missing.");
        console.log("Please run the SQL in 'backend/schema.sql' in your Supabase SQL Editor.");
      }
    } else {
        console.log("✅ Success! Connected to Supabase and 'messages' table exists.");
    }
  } catch (err) {
    console.error("Unexpected error:", err.message);
  }
}

checkConnection();
