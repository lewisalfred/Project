// Create User Script - Supabase Version
// Usage: node createUser.js <username> <password>
// This script creates a new user with a bcrypt-hashed password in the Supabase users table.

const bcrypt = require('bcrypt');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_KEY
);

async function createUser(username, password) {
    if (!username || !password) {
        console.error('Usage: node createUser.js <username> <password>');
        console.error('Example: node createUser.js admin myPassword123');
        process.exit(1);
    }

    try {
        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);
        console.log('🔐 Password hashed successfully');

        // Check if user already exists
        const { data: existingUsers, error: checkError } = await supabase
            .from('users')
            .select('id')
            .eq('username', username);

        if (checkError) throw checkError;

        if (existingUsers && existingUsers.length > 0) {
            console.error('❌ Username already exists.');
            process.exit(1);
        }

        // Insert new user
        const { data, error } = await supabase
            .from('users')
            .insert([{
                username: username,
                password: hashedPassword
            }])
            .select();

        if (error) throw error;

        console.log('✅ User created successfully!');
        console.log(`📝 User ID: ${data[0].id}`);
        console.log(`👤 Username: ${data[0].username}`);
        console.log(`🕐 Created at: ${data[0].created_at}`);
        process.exit(0);
    } catch (err) {
        if (err.code === '23505') {
            // PostgreSQL unique constraint violation
            console.error('❌ Username already exists.');
        } else {
            console.error('❌ Error creating user:', err.message);
        }
        process.exit(1);
    }
}

const [, , username, password] = process.argv;
createUser(username, password);
