# Supabase Migration - Quick Reference Card

Print this or keep it handy while migrating!

---

## 🚀 The 9-Step Migration Process

```
Step 1: Create Supabase Project (5 min)
    ↓
Step 2: Run Database Schema (5 min)
    ↓
Step 3: Get Credentials (5 min)
    ↓
Step 4: Install Dependencies (2 min)
    ↓
Step 5: Replace Files (5 min)
    ↓
Step 6: Create .env File (5 min)
    ↓
Step 7: Create Admin User (2 min)
    ↓
Step 8: Start Server (2 min)
    ↓
Step 9: Test Endpoints (10 min)
    
TOTAL: ~45 minutes
```

---

## 📍 Important URLs

**Supabase Dashboard:**
- Go to: https://supabase.com/dashboard
- Login with your email/GitHub

**Your Project:**
- Format: https://[PROJECT-ID].supabase.co
- Get from: Settings → API → Project URL

**Local Backend:**
- Frontend: http://localhost:3000
- API: http://localhost:5001
- API endpoints: /api/offices, /api/login, etc.

---

## 🔐 Credentials You'll Need

```
SUPABASE_URL         = https://xxxxx.supabase.co
SUPABASE_SERVICE_KEY = eyJhbGc...  (long key from Settings → API)
SUPABASE_ANON_KEY    = eyJhbGc...  (another key in same place)
```

**Where to find:**
1. Go to Supabase dashboard
2. Open your project
3. Click Settings (gear icon)
4. Click API
5. Copy the values you need

---

## 💾 Files You'll Modify

**In visitorMonitoringAPI folder:**

```
db.js              ← Replace with db-supabase.js
index.js           ← Replace with index-supabase.js
createUser.js      ← Replace with createUser-supabase.js
.env               ← Create NEW file from .env.example
```

**Windows PowerShell commands:**
```powershell
Copy-Item db-supabase.js db.js -Force
Copy-Item index-supabase.js index.js -Force
Copy-Item createUser-supabase.js createUser.js -Force
Copy-Item .env.example .env
```

---

## 📦 Commands You'll Run

### 1. Install Supabase Client
```bash
cd visitorMonitoringAPI
npm install @supabase/supabase-js
```

### 2. Create Admin User
```bash
node createUser.js admin MyPassword123
```

### 3. Start Server (Choose One)
```bash
# Simple start
npm start

# Or with auto-reload
npm install -g nodemon
nodemon index.js
```

### 4. Test API
```bash
curl http://localhost:5001/api/offices
curl -X POST http://localhost:5001/api/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"MyPassword123"}'
```

---

## ✅ Verification Checklist

After each step:

**After Step 2 (Schema):**
- [ ] Can see 5 tables in Supabase Table Editor:
  - users
  - offices
  - professors
  - visitorsdata
  - visitorslog

**After Step 5 (Files):**
- [ ] db.js exists and contains Supabase client
- [ ] index.js exists and has /api/offices endpoint
- [ ] createUser.js exists and handles Supabase

**After Step 6 (.env):**
- [ ] .env file exists in visitorMonitoringAPI folder
- [ ] Contains SUPABASE_URL with https://
- [ ] Contains SUPABASE_SERVICE_KEY (long string)

**After Step 7 (User):**
- [ ] See "✅ User created successfully!" in console
- [ ] Admin user visible in Supabase Table Editor → users

**After Step 8 (Server):**
- [ ] See "🚀 Server is running on port 5001"
- [ ] See "✅ Supabase connected successfully"
- [ ] No error messages in console

**After Step 9 (Test):**
- [ ] GET /api/offices returns `[]` or offices list
- [ ] POST /api/login returns success with token
- [ ] POST /api/offices creates new office

---

## 🐛 Quick Troubleshooting

**Server won't start:**
```
Check:
1. Is .env file in the right folder?
2. Are credentials correct?
3. Did you run npm install?
```

**ENOTFOUND error:**
```
Check:
1. SUPABASE_URL includes https://
2. SUPABASE_URL is complete (not truncated)
3. Internet connection works
```

**Invalid API Key error:**
```
Check:
1. Using SUPABASE_SERVICE_KEY (not ANON_KEY)
2. Key is complete (not cut off)
3. Copied from correct location (Settings → API)
```

**User creation fails:**
```
Check:
1. Did you run supabase-schema.sql first?
2. Is users table visible in Supabase?
3. Is .env file setup correctly?
```

**Frontend can't connect:**
```
Check:
1. Is backend server running on port 5001?
2. Are CORS headers configured? (they are by default)
3. Check browser console for specific error
```

---

## 📚 File Reference

### Key Files Provided

| File | Original | New | Purpose |
|------|----------|-----|---------|
| Database client | db.js | db-supabase.js | Connects to DB |
| Main API | index.js | index-supabase.js | All endpoints |
| User script | createUser.js | createUser-supabase.js | Create users |
| Config | (none) | .env | Credentials |
| Schema | (MySQL) | supabase-schema.sql | DB tables |

### Documentation

| File | What it Contains |
|------|-----------------|
| SUPABASE_README.md | Overview (you are here) |
| SUPABASE_IMPLEMENTATION_STEPS.md | Step-by-step guide (START HERE) |
| SUPABASE_MIGRATION_GUIDE.md | Detailed explanations |
| MYSQL_TO_SUPABASE_DIFFERENCES.md | Technical differences |

---

## 📊 Query Pattern Cheatsheet

### SELECT
```javascript
// Old (MySQL)
const [rows] = await db.execute('SELECT * FROM users WHERE id = ?', [1]);

// New (Supabase)
const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', 1);
```

### INSERT
```javascript
// Old (MySQL)
const [result] = await db.execute('INSERT INTO users (username) VALUES (?)', [name]);

// New (Supabase)
const { data, error } = await supabase
    .from('users')
    .insert([{ username: name }])
    .select();
```

### UPDATE
```javascript
// Old (MySQL)
await db.execute('UPDATE users SET username = ? WHERE id = ?', [name, 1]);

// New (Supabase)
await supabase
    .from('users')
    .update({ username: name })
    .eq('id', 1);
```

### DELETE
```javascript
// Old (MySQL)
await db.execute('DELETE FROM users WHERE id = ?', [1]);

// New (Supabase)
await supabase
    .from('users')
    .delete()
    .eq('id', 1);
```

---

## 🔄 Frontend Impact

**Good News: NO CHANGES NEEDED!**

Your frontend code stays exactly the same:
```javascript
// This still works without any changes
fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
}).then(res => res.json())
```

The only thing that changed:
- Backend now uses Supabase instead of MySQL
- Frontend doesn't care - it just calls HTTP endpoints

---

## ⏱️ Time Breakdown

| Step | Time | Difficulty |
|------|------|------------|
| Create project | 5 min | ⭐ Easy |
| Run schema | 5 min | ⭐ Easy |
| Get credentials | 5 min | ⭐ Easy |
| Install deps | 2 min | ⭐ Easy |
| Replace files | 5 min | ⭐ Easy |
| Create .env | 5 min | ⭐ Easy |
| Create user | 2 min | ⭐ Easy |
| Start server | 2 min | ⭐ Easy |
| Test | 10 min | ⭐⭐ Medium |
| **TOTAL** | **45 min** | **Easy** |

---

## 🎯 Success Signs

You'll know it's working when you see:

```
✅ Supabase connected successfully

AND

Server is running on port 5001

AND

GET /api/offices returns valid JSON
```

---

## 📞 Quick Help Links

| Problem | Where to Find Answer |
|---------|---------------------|
| "How do I start?" | SUPABASE_IMPLEMENTATION_STEPS.md |
| "What is Supabase?" | SUPABASE_MIGRATION_GUIDE.md |
| "How are queries different?" | MYSQL_TO_SUPABASE_DIFFERENCES.md |
| "My setup is broken" | SUPABASE_IMPLEMENTATION_STEPS.md → Troubleshooting |
| "I need official docs" | https://supabase.com/docs |

---

## 🔗 Important Links

```
Supabase Dashboard:     https://supabase.com/dashboard
Documentation:          https://supabase.com/docs
Getting Help:           https://discord.supabase.com
GitHub Issues:          https://github.com/supabase/supabase
Status Page:            https://status.supabase.com
```

---

## 💡 Pro Tips

1. **Make backups** before replacing files (just in case)
2. **Test with curl first** before testing with frontend
3. **Check the console** - it shows connection status
4. **Save your credentials** - you'll need them later
5. **Use .gitignore** - never commit .env file
6. **Ask for help** - Supabase community is friendly

---

## 📋 Pre-Migration Checklist

- [ ] I have Node.js v18+ installed
- [ ] I have Supabase account (created at supabase.com)
- [ ] I have all the files from the migration package
- [ ] I have 45 minutes of free time
- [ ] I'm ready to follow the steps
- [ ] I have my Supabase credentials ready (will get in Step 3)

---

**YOU ARE READY TO START! 🚀**

Open: **SUPABASE_IMPLEMENTATION_STEPS.md**

Start with: **Step 1: Create Supabase Project**

---

*Quick Reference Card v1.0 - November 2025*
*Print this page for easy reference while migrating!*
