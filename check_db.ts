
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();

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
      if (error.code === '42P01') { // undefined_table
        console.error("Error: The 'messages' table does not exist.");
        console.log("Recommendation: Run the schema in backend/schema.sql in your Supabase SQL Editor.");
      } else {
        console.error("Connection Error:", error.message);
      }
    } else {
        console.log("✅ Success! Connected to Supabase and 'messages' table exists.");
    }

  } catch (err: any) {
    console.error("Unexpected error:", err.message);
  }
}

checkConnection();
