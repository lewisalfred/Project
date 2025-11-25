// Visitor Monitoring API - Supabase Version
// This is the migrated version using Supabase instead of MySQL
// Replace the original index.js with this file after running supabase-schema.sql

const express = require('express');
const supabase = require('./db-supabase');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
require('dotenv').config();

const app = express();

// CORS Configuration
const cors = require('cors');
app.use(cors({
    origin: true,
    credentials: true,
    allowedHeaders: [
        'Origin',
        'X-Requested-With',
        'Content-Type',
        'Accept',
        'Authorization',
        'ngrok-skip-browser-warning'
    ],
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE']
}));

app.use(express.json());

// Middleware
app.use((req, res, next) => {
    res.setHeader('ngrok-skip-browser-warning', 'true');
    next();
});

// ============================================================
// VISITORS DATA ENDPOINTS
// ============================================================

// POST /api/visitorsdata - Add visitor data
app.post('/api/visitorsdata', async (req, res) => {
    console.log('Received visitor data:', req.body);
    const {
        visitorsID,
        first_name,
        middle_name,
        last_name,
        suffix,
        gender,
        birth_date,
        purpose_of_visit,
        faculty_to_visit,
        address,
        phone
    } = req.body;

    try {
        const { data, error } = await supabase
            .from('visitorsdata')
            .insert([{
                visitorsID: visitorsID || null,
                first_name: first_name || null,
                middle_name: middle_name || null,
                last_name: last_name || null,
                suffix: suffix || null,
                gender: gender || null,
                birth_date: birth_date || null,
                purpose_of_visit: purpose_of_visit || null,
                faculty_to_visit: faculty_to_visit ? JSON.stringify(faculty_to_visit) : null,
                address: address || null,
                phone: phone || null
            }])
            .select();

        if (error) throw error;
        
        res.status(201).json({ 
            message: 'Visitor data added successfully', 
            id: data[0]?.id,
            data: data[0]
        });
    } catch (error) {
        console.error('Error inserting visitor data:', error.message);
        res.status(500).json({ message: 'Internal server error', error: error.message });
    }
});

// GET /api/visitorsdata/:visitorsID - Get visitor by ID
app.get('/api/visitorsdata/:visitorsID', async (req, res) => {
    try {
        const { visitorsID } = req.params;
        
        const { data, error } = await supabase
            .from('visitorsdata')
            .select('*')
            .eq('visitorsID', visitorsID);

        if (error) throw error;
        
        if (data.length === 0) {
            return res.status(404).json({ message: 'Visitor not found' });
        }

        const visitor = {
            ...data[0],
            faculty_to_visit: data[0].faculty_to_visit 
                ? JSON.parse(data[0].faculty_to_visit) 
                : []
        };

        res.json(visitor);
    } catch (error) {
        console.error('Error fetching visitor data:', error.message);
        res.status(500).json({ message: 'Internal server error', error: error.message });
    }
});

// ============================================================
// VISITORS LOG ENDPOINTS
// ============================================================

// POST /api/visitorslog - Create visitor log entry
app.post('/api/visitorslog', async (req, res) => {
    const { visitorsID } = req.body;
    if (!visitorsID) {
        return res.status(400).json({ message: 'visitorsID is required' });
    }

    try {
        const { data, error } = await supabase
            .from('visitorslog')
            .insert([{ visitorsID }])
            .select();

        if (error) throw error;

        res.status(201).json({ 
            message: 'Visitor log saved', 
            visitorsID,
            data: data[0]
        });
    } catch (error) {
        console.error('Error saving visitor log:', error.message);
        res.status(500).json({ message: 'Internal server error', error: error.message });
    }
});

// POST /api/visitorslog/timein - Record time in
app.post('/api/visitorslog/timein', async (req, res) => {
    const { visitorsID } = req.body;
    if (!visitorsID) {
        return res.status(400).json({ message: 'visitorsID is required' });
    }

    const now = new Date();
    const timeIn = now.toTimeString().split(' ')[0]; // HH:MM:SS format

    try {
        const { error } = await supabase
            .from('visitorslog')
            .update({ timeIn })
            .eq('visitorsID', visitorsID);

        if (error) throw error;

        res.status(200).json({ message: 'Time in recorded', visitorsID, timeIn });
    } catch (error) {
        console.error('Error saving time in:', error.message);
        res.status(500).json({ message: 'Internal server error', error: error.message });
    }
});

// POST /api/visitorslog/timeout - Record time out
app.post('/api/visitorslog/timeout', async (req, res) => {
    const { visitorsID } = req.body;
    if (!visitorsID) {
        return res.status(400).json({ message: 'visitorsID is required' });
    }

    const now = new Date();
    const timeOut = now.toTimeString().split(' ')[0]; // HH:MM:SS format

    try {
        const { error } = await supabase
            .from('visitorslog')
            .update({ timeOut })
            .eq('visitorsID', visitorsID);

        if (error) throw error;

        res.status(200).json({ message: 'Time out recorded', visitorsID, timeOut });
    } catch (error) {
        console.error('Error saving time out:', error.message);
        res.status(500).json({ message: 'Internal server error', error: error.message });
    }
});

// GET /api/visitorslog/:visitorsID - Get visitor logs
app.get('/api/visitorslog/:visitorsID', async (req, res) => {
    const { visitorsID } = req.params;

    try {
        const { data, error } = await supabase
            .from('visitorslog')
            .select('*')
            .eq('visitorsID', visitorsID);

        if (error) throw error;

        if (data.length === 0) {
            return res.status(404).json({ message: 'No visitor logs found for this visitorsID' });
        }

        res.json(data);
    } catch (error) {
        console.error('Error fetching visitor log:', error.message);
        res.status(500).json({ message: 'Internal server error', error: error.message });
    }
});

// POST /api/visitorslog/scan - Handle QR code scan (time in/out)
app.post('/api/visitorslog/scan', async (req, res) => {
    console.log('Scan received data:', req.body);
    const { visitorsID } = req.body;
    if (!visitorsID) {
        return res.status(400).json({ message: 'visitorsID is required' });
    }

    const now = new Date();
    const currentTime = now.toTimeString().split(' ')[0];

    try {
        // Get the latest log for this visitor
        const { data: rows, error: selectError } = await supabase
            .from('visitorslog')
            .select('*')
            .eq('visitorsID', visitorsID)
            .order('logid', { ascending: false })
            .limit(1);

        if (selectError) throw selectError;

        if (rows.length > 0 && rows[0].timeIn && rows[0].timeOut) {
            return res.status(400).json({ 
                message: 'Already timed in and out. Please wait for a new log to be created by the system.' 
            });
        }

        // Try to update a log with timeIn IS NULL
        const { data: updateData, error: updateError } = await supabase
            .from('visitorslog')
            .update({ timeIn: currentTime })
            .eq('visitorsID', visitorsID)
            .is('timeIn', null)
            .select();

        if (updateError) throw updateError;

        if (updateData.length > 0) {
            return res.status(200).json({ 
                message: 'Time in recorded', 
                visitorsID, 
                timeIn: currentTime 
            });
        }

        // If already timed in, update timeOut if not set
        const { data: timeoutData, error: timeoutError } = await supabase
            .from('visitorslog')
            .update({ timeOut: currentTime })
            .eq('visitorsID', visitorsID)
            .not('timeIn', 'is', null)
            .is('timeOut', null)
            .select();

        if (timeoutError) throw timeoutError;

        if (timeoutData.length > 0) {
            return res.status(200).json({ 
                message: 'Time out recorded', 
                visitorsID, 
                timeOut: currentTime 
            });
        }

        // If no log was updated, return not found
        return res.status(404).json({ message: 'No log found to update time in or out.' });
    } catch (error) {
        console.error('Error processing scan:', error.message);
        res.status(500).json({ message: 'Internal server error', error: error.message });
    }
});

// ============================================================
// VISITOR JOIN QUERIES - For Dashboard/Reports
// ============================================================

// GET /api/visitors-joined - Get visitors with their logs
app.get('/api/visitors-joined', async (req, res) => {
    const { createdAt } = req.query;

    try {
        let query = supabase
            .from('visitorsdata')
            .select(`
                *,
                visitorslog(logid, timeIn, timeOut, created_at)
            `);

        if (createdAt) {
            query = query.gte('created_at', `${createdAt}T00:00:00`)
                        .lt('created_at', `${createdAt}T23:59:59`);
        }

        const { data, error } = await query.order('created_at', { ascending: false });

        if (error) throw error;

        const result = data.map(row => ({
            ...row,
            faculty_to_visit: row.faculty_to_visit 
                ? JSON.parse(row.faculty_to_visit) 
                : [],
            visitorslog: row.visitorslog || []
        }));

        res.json(result);
        console.log('Joined visitor data:', result);
    } catch (error) {
        console.error('Error fetching joined visitor data:', error.message);
        res.status(500).json({ message: 'Internal server error', error: error.message });
    }
});

// GET /api/visitors - Get visitors by date range
app.get('/api/visitors', async (req, res) => {
    const { createdAt, startDate, endDate } = req.query;
    console.log('Received query parameters:', req.query);

    try {
        let query = supabase
            .from('visitorsdata')
            .select(`
                *,
                visitorslog(logid, timeIn, timeOut, created_at)
            `);

        if (startDate && endDate && startDate !== '' && endDate !== '') {
            query = query
                .gte('visitorslog.created_at', `${startDate}T00:00:00`)
                .lt('visitorslog.created_at', `${endDate}T23:59:59`);
            console.log('Filtering by date range:', startDate, endDate);
        } else if (createdAt && createdAt !== '') {
            query = query
                .gte('visitorslog.created_at', `${createdAt}T00:00:00`)
                .lt('visitorslog.created_at', `${createdAt}T23:59:59`);
            console.log('Filtering by createdAt:', createdAt);
        }

        const { data, error } = await query.order('created_at', { ascending: false });

        if (error) throw error;

        const visitors = data.map(row => ({
            ...row,
            faculty_to_visit: row.faculty_to_visit 
                ? JSON.parse(row.faculty_to_visit) 
                : [],
            visitorslog: row.visitorslog || [],
            logCreatedAtUTC: row.visitorslog?.[0]?.created_at 
                ? new Date(row.visitorslog[0].created_at).toISOString() 
                : null
        }));

        res.json(visitors);
        console.log('Visitors data:', visitors);
    } catch (error) {
        console.error('Error fetching visitors by date:', error.message);
        res.status(500).json({ message: 'Internal server error', error: error.message });
    }
});

// ============================================================
// AUTHENTICATION ENDPOINTS
// ============================================================

// POST /api/login - Admin login
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ message: 'Username and password are required.' });
    }

    try {
        const { data: rows, error: selectError } = await supabase
            .from('users')
            .select('*')
            .eq('username', username);

        if (selectError) throw selectError;

        if (rows.length === 0) {
            return res.status(401).json({ message: 'Invalid username or password.' });
        }

        const user = rows[0];
        const passwordMatch = await bcrypt.compare(password, user.password);

        if (!passwordMatch) {
            return res.status(401).json({ message: 'Invalid username or password.' });
        }

        const adminToken = crypto.randomBytes(32).toString('hex');
        
        const { error: updateError } = await supabase
            .from('users')
            .update({ token: adminToken })
            .eq('id', user.id);

        if (updateError) throw updateError;

        const { password: _, ...userWithoutPassword } = user;
        res.json({ 
            message: 'Login successful', 
            user: { ...userWithoutPassword, adminToken } 
        });
    } catch (error) {
        console.error('Login error:', error.message);
        res.status(500).json({ message: 'Internal server error', error: error.message });
    }
});

// POST /api/logout - Admin logout
app.post('/api/logout', async (req, res) => {
    const { username } = req.body;
    if (!username) {
        return res.status(400).json({ message: 'Username is required.' });
    }

    try {
        const { error } = await supabase
            .from('users')
            .update({ token: null })
            .eq('username', username);

        if (error) throw error;

        res.json({ message: 'Logout successful' });
    } catch (error) {
        console.error('Logout error:', error.message);
        res.status(500).json({ message: 'Internal server error', error: error.message });
    }
});

// ============================================================
// OFFICES ENDPOINTS
// ============================================================

// POST /api/offices - Add office/department
app.post('/api/offices', async (req, res) => {
    const { department } = req.body;
    if (!department) {
        return res.status(400).json({ message: 'Department is required.' });
    }

    try {
        const { data, error } = await supabase
            .from('offices')
            .insert([{ department }])
            .select();

        if (error) throw error;

        res.status(201).json({ 
            message: 'Office added successfully', 
            id: data[0]?.id,
            data: data[0]
        });
    } catch (error) {
        console.error('Error inserting office:', error.message);
        res.status(500).json({ message: 'Internal server error', error: error.message });
    }
});

// GET /api/offices - Get all offices
app.get('/api/offices', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('offices')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;

        res.json(data);
    } catch (error) {
        console.error('Error fetching offices:', error.message);
        res.status(500).json({ message: 'Internal server error', error: error.message });
    }
});

// PUT /api/offices/:id - Update office/department
app.put('/api/offices/:id', async (req, res) => {
    const { id } = req.params;
    const { department } = req.body;

    if (!id || !department) {
        return res.status(400).json({ message: 'Office ID and new department are required.' });
    }

    try {
        const { data, error } = await supabase
            .from('offices')
            .update({ department })
            .eq('id', id)
            .select();

        if (error) throw error;

        if (data.length === 0) {
            return res.status(404).json({ message: 'Office not found.' });
        }

        res.json({ message: 'Office updated successfully', id, department });
    } catch (error) {
        console.error('Error updating office:', error.message);
        res.status(500).json({ message: 'Internal server error', error: error.message });
    }
});

// DELETE /api/offices/:id - Delete office
app.delete('/api/offices/:id', async (req, res) => {
    const { id } = req.params;

    if (!id) {
        return res.status(400).json({ message: 'Office ID is required.' });
    }

    try {
        const { data, error } = await supabase
            .from('offices')
            .delete()
            .eq('id', id)
            .select();

        if (error) throw error;

        if (data.length === 0) {
            return res.status(404).json({ message: 'Office not found.' });
        }

        res.json({ message: 'Office deleted successfully', id });
    } catch (error) {
        console.error('Error deleting office:', error.message);
        res.status(500).json({ message: 'Internal server error', error: error.message });
    }
});

// ============================================================
// PROFESSORS ENDPOINTS
// ============================================================

// POST /api/professors - Add professor
app.post('/api/professors', async (req, res) => {
    const {
        first_name,
        last_name,
        middle_name,
        birth_date,
        phone,
        email,
        position,
        department
    } = req.body;

    if (!first_name || !last_name || !middle_name || !birth_date || !phone || !email || !position || !department) {
        return res.status(400).json({ message: 'All fields are required.' });
    }

    try {
        const { data, error } = await supabase
            .from('professors')
            .insert([{
                first_name,
                last_name,
                middle_name,
                birth_date,
                phone,
                email,
                position,
                department: parseInt(department)
            }])
            .select();

        if (error) throw error;

        res.status(201).json({ 
            message: 'Professor added successfully', 
            id: data[0]?.id,
            data: data[0]
        });
    } catch (error) {
        console.error('Error inserting professor:', error.message);
        res.status(500).json({ message: 'Internal server error', error: error.message });
    }
});

// GET /api/professors - Get all professors
app.get('/api/professors', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('professors')
            .select(`
                *,
                offices:department(id, department)
            `)
            .order('created_at', { ascending: false });

        if (error) throw error;

        res.json(data);
    } catch (error) {
        console.error('Error fetching professors:', error.message);
        res.status(500).json({ message: 'Internal server error', error: error.message });
    }
});

// GET /api/professors/department/:departmentId - Get professors by department
app.get('/api/professors/department/:departmentId', async (req, res) => {
    const { departmentId } = req.params;

    try {
        const { data, error } = await supabase
            .from('professors')
            .select(`
                *,
                offices:department(id, department)
            `)
            .eq('department', parseInt(departmentId))
            .order('created_at', { ascending: false });

        if (error) throw error;

        res.json(data);
    } catch (error) {
        console.error('Error fetching professors by department:', error.message);
        res.status(500).json({ message: 'Internal server error', error: error.message });
    }
});

// PUT /api/professors/:id - Update professor
app.put('/api/professors/:id', async (req, res) => {
    const { id } = req.params;
    const {
        first_name,
        last_name,
        middle_name,
        birth_date,
        phone,
        email,
        position,
        department
    } = req.body;

    if (!id) {
        return res.status(400).json({ message: 'Professor ID is required.' });
    }

    try {
        const updateData = {};
        if (first_name !== undefined) updateData.first_name = first_name;
        if (last_name !== undefined) updateData.last_name = last_name;
        if (middle_name !== undefined) updateData.middle_name = middle_name;
        if (birth_date !== undefined) updateData.birth_date = birth_date;
        if (phone !== undefined) updateData.phone = phone;
        if (email !== undefined) updateData.email = email;
        if (position !== undefined) updateData.position = position;
        if (department !== undefined) updateData.department = parseInt(department);

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({ message: 'No fields provided to update.' });
        }

        const { data, error } = await supabase
            .from('professors')
            .update(updateData)
            .eq('id', parseInt(id))
            .select();

        if (error) throw error;

        if (data.length === 0) {
            return res.status(404).json({ message: 'Professor not found.' });
        }

        res.json({ message: 'Professor updated successfully', id });
    } catch (error) {
        console.error('Error updating professor:', error.message);
        res.status(500).json({ message: 'Internal server error', error: error.message });
    }
});

// DELETE /api/professors/:id - Delete professor
app.delete('/api/professors/:id', async (req, res) => {
    const { id } = req.params;

    if (!id) {
        return res.status(400).json({ message: 'Professor ID is required.' });
    }

    try {
        const { data, error } = await supabase
            .from('professors')
            .delete()
            .eq('id', parseInt(id))
            .select();

        if (error) throw error;

        if (data.length === 0) {
            return res.status(404).json({ message: 'Professor not found.' });
        }

        res.json({ message: 'Professor deleted successfully', id });
    } catch (error) {
        console.error('Error deleting professor:', error.message);
        res.status(500).json({ message: 'Internal server error', error: error.message });
    }
});

// ============================================================
// ERROR HANDLING
// ============================================================

app.use((req, res) => {
    res.status(404).json({ message: 'Not found' });
});

// ============================================================
// SERVER START
// ============================================================

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
    console.log(`📊 Using Supabase as database backend`);
});
