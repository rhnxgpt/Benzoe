const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://tpsseozcdntqugdlbrvb.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRwc3Nlb3pjZG50cXVnZGxicnZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA5MjA0NTcsImV4cCI6MjA5NjQ5NjQ1N30.Nsy1xdro0jf3GJ-a7v3TPVIL3u7bySpLjnGs2eVE5i4';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkSchema() {
  const { data, error } = await supabase.from('doctors').select('*').limit(1);
  if (error) {
    console.error('Error fetching doctors:', error);
  } else {
    console.log('Doctors schema example:', data[0]);
  }
}

checkSchema();
