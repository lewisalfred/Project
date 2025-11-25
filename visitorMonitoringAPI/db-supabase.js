// Supabase Client Configuration
// Replaces the previous MySQL connection with Supabase PostgreSQL client

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Initialize Supabase client
const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_KEY
);

// Test connection on initialization
supabase.from('users').select('count', { count: 'exact', head: true })
    .then(({ count, error }) => {
        if (error) {
            console.error('❌ Supabase connection error:', error.message);
        } else {
            console.log('✅ Supabase connected successfully');
        }
    })
    .catch(err => {
        console.error('❌ Failed to connect to Supabase:', err.message);
    });

module.exports = supabase;
