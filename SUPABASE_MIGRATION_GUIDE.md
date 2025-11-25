# Supabase Migration Guide

This guide will help you migrate your Visitor Monitoring System from a traditional MySQL database to Supabase.

## Table of Contents
1. [What is Supabase?](#what-is-supabase)
2. [Prerequisites](#prerequisites)
3. [Step 1: Create Supabase Project](#step-1-create-supabase-project)
4. [Step 2: Set Up Database Schema](#step-2-set-up-database-schema)
5. [Step 3: Update Backend Dependencies](#step-3-update-backend-dependencies)
6. [Step 4: Migrate API Code](#step-4-migrate-api-code)
7. [Step 5: Update Environment Variables](#step-5-update-environment-variables)
8. [Step 6: Test the Migration](#step-6-test-the-migration)
9. [Troubleshooting](#troubleshooting)

---

## What is Supabase?

Supabase is an open-source Firebase alternative that provides:
- PostgreSQL database
- Real-time subscriptions
- Authentication & Authorization
- RESTful API auto-generated from your schema
- Storage for files
- Vector embeddings (AI features)

**Benefits for your project:**
- No need to manage your own MySQL server
- Built-in authentication support
- Better scalability
- RESTful API automatically generated
- Free tier with generous limits

---

## Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [Supabase account](https://supabase.com) (free to sign up)
- Git (optional but recommended)
- Postman or similar API testing tool (optional)

---

## Step 1: Create Supabase Project

### 1.1 Sign Up / Log In to Supabase
1. Go to [https://supabase.com](https://supabase.com)
2. Click "Start your project"
3. Sign in with GitHub, Google, or create an account

### 1.2 Create a New Project
1. In the Supabase dashboard, click "New project"
2. **Project Name**: `visitor-monitoring` (or your preferred name)
3. **Database Password**: Create a strong password (save this!)
4. **Region**: Select the region closest to you
5. Click "Create new project"
6. Wait 2-5 minutes for the database to be created

### 1.3 Get Your Connection Credentials
1. Go to **Settings** → **Database** → **Connection Pooling**
2. Copy the following values (you'll need them later):
   - `Host`
   - `Port`
   - `Database`
   - `User`
   - `Password`

3. Also get from **Settings** → **API**:
   - `Project URL` (SUPABASE_URL)
   - `API Key` (SUPABASE_ANON_KEY for frontend, or SUPABASE_SERVICE_KEY for backend)

---

## Step 2: Set Up Database Schema

### 2.1 Create Tables in Supabase

1. In the Supabase dashboard, go to **SQL Editor**
2. Click **New Query**
3. Copy and paste the entire SQL schema from `supabase-schema.sql`
4. Click **Run**
5. Verify all tables are created in the **Table Editor**

### 2.2 Expected Tables

After running the SQL, you should have:
- `users` - Admin/staff login
- `offices` - Departments/faculties
- `professors` - Faculty members
- `visitorsdata` - Visitor information
- `visitorslog` - Visitor check-in/check-out logs

---

## Step 3: Update Backend Dependencies

### 3.1 Install Supabase Client

In the `visitorMonitoringAPI` folder, update your dependencies:

```bash
npm install @supabase/supabase-js dotenv bcrypt
npm remove mysql2  # Optional: if you don't need MySQL anymore
```

### 3.2 Your package.json should look like:

```json
{
  "dependencies": {
    "@supabase/supabase-js": "^2.38.0",
    "bcrypt": "^6.0.0",
    "body-parser": "^2.2.0",
    "cors": "^2.8.5",
    "dotenv": "^16.5.0",
    "express": "^5.1.0",
    "nodemon": "^3.1.10"
  }
}
```

---

## Step 4: Migrate API Code

### 4.1 Update Database Connection

Replace `db.js` with Supabase client initialization:

```javascript
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_KEY
);

module.exports = supabase;
```

### 4.2 Update index.js

The provided `index-supabase.js` file includes all the migrated endpoints.

**Key migration changes:**

| MySQL | Supabase |
|-------|----------|
| `db.execute(query, params)` | `supabase.from('table').select()` |
| `INSERT` | `.insert(data)` |
| `SELECT` | `.select()` |
| `UPDATE` | `.update(data).eq('column', value)` |
| `DELETE` | `.delete().eq('column', value)` |

---

## Step 5: Update Environment Variables

### 5.1 Create `.env` file in `visitorMonitoringAPI`:

```env
PORT=5001

# Supabase Configuration
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_KEY=your_service_role_key_here

# Only use ANON_KEY in frontend
SUPABASE_ANON_KEY=your_anon_key_here
```

### 5.2 Get Your Credentials

1. Open your Supabase project
2. Go to **Settings** → **API**
3. Copy:
   - `Project URL` → `SUPABASE_URL`
   - `service_role key` → `SUPABASE_SERVICE_KEY`
   - `anon key` → `SUPABASE_ANON_KEY`

⚠️ **Security Warning**: Never commit `.env` file to git. Add to `.gitignore`.

---

## Step 6: Test the Migration

### 6.1 Start the Backend

```bash
cd visitorMonitoringAPI
npm install
node index.js
```

You should see: `Server is running on port 5001`

### 6.2 Test API Endpoints

Use Postman or curl to test:

```bash
# Create a test office
curl -X POST http://localhost:5001/api/offices \
  -H "Content-Type: application/json" \
  -d '{"department":"IT Department"}'

# Get all offices
curl http://localhost:5001/api/offices

# Create a test user (if createUser.js is used)
node createUser.js testuser testpass123
```

### 6.3 Frontend Connection

Update any hardcoded API URLs in your frontend components to use the new endpoints. The backend API endpoints remain the same, but the database connection is now through Supabase.

---

## Step 7: Update Frontend (Optional but Recommended)

### 7.1 Direct Supabase Integration (Advanced)

If you want to use Supabase directly from the frontend:

```bash
cd visitormonitoring
npm install @supabase/supabase-js
```

### 7.2 Create a Supabase Client in Frontend

Create `src/lib/supabase.ts`:

```typescript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
```

Add to `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

### 7.3 Update API Calls

You can now call Supabase directly or through your Express API. Both work!

---

## Troubleshooting

### Connection Issues

**Problem**: `Error: getaddrinfo ENOTFOUND`
- **Solution**: Check your `SUPABASE_URL` is correct in `.env`

**Problem**: `Error: Invalid API Key`
- **Solution**: Verify you're using `SUPABASE_SERVICE_KEY` (not ANON_KEY) in backend

**Problem**: `Error: relation "users" does not exist`
- **Solution**: Run the SQL schema again in SQL Editor

### Authentication Errors

**Problem**: Login returns `User not found`
- **Solution**: Run `node createUser.js username password` again with correct credentials

**Problem**: CORS errors in browser
- **Solution**: CORS is pre-configured in the Express app - no additional setup needed

### Performance Issues

**Problem**: Queries are slow
- **Solution**: 
  1. Check Supabase project status in dashboard
  2. Verify your connection is using Connection Pooling
  3. Add indexes on frequently queried columns (visitorsID, username, etc.)

---

## Migration Checklist

- [ ] Created Supabase project
- [ ] Ran database schema SQL
- [ ] Updated backend dependencies
- [ ] Created `.env` file with Supabase credentials
- [ ] Replaced `db.js` with Supabase client
- [ ] Updated `index.js` with new endpoints
- [ ] Tested all endpoints
- [ ] Updated `.gitignore` to exclude `.env`
- [ ] Optionally updated frontend for direct Supabase calls
- [ ] Deployed to production (when ready)

---

## Next Steps

1. **Backup your current MySQL database** (if needed)
2. **Test thoroughly** in development before production
3. **Monitor performance** using Supabase Analytics
4. **Enable backups** in Supabase settings
5. **Set up Row Level Security (RLS)** for authentication

---

## Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [PostgreSQL vs MySQL Differences](https://www.postgresql.org/docs/)
- [Supabase JavaScript Client](https://supabase.com/docs/reference/javascript)
- [Express.js Guide](https://expressjs.com/)

---

## Support

For issues or questions:
1. Check Supabase docs
2. Review error logs in Supabase dashboard
3. Check Express server console output
4. Verify network connectivity and credentials

---

**Last Updated**: November 2025
