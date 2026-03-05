import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://eracgneagqczcauuzgbn.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVyYWNnbmVhZ3FjemNhdXV6Z2JuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE2MDY4NTksImV4cCI6MjA4NzE4Mjg1OX0.NSilB0UJj8imBJ07o_hBQfVvbsLMI2iaHjtu6QU759k';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
