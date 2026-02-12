# 🔧 Troubleshooting: "Localhost Refused to Connect"

## Problem
Getting error: "localhost refused to connect" when trying to access http://localhost:4200 or http://localhost:3000

## Root Cause
The servers are not running. Let's fix this step by step.

---

## ✅ Step-by-Step Solution

### Step 1: Verify Node.js is Installed

**Open PowerShell and run:**
```powershell
node --version
npm --version
```

**Expected output:**
```
v20.11.0  (or similar)
10.2.4    (or similar)
```

**If you see "command not found" or error:**
1. Download Node.js from: https://nodejs.org/
2. Install LTS version (20.x recommended)
3. Restart PowerShell
4. Try again

---

### Step 2: Check if Ports are Available

**Check port 3000 (Backend):**
```powershell
netstat -ano | findstr :3000
```

**Check port 4200 (Frontend):**
```powershell
netstat -ano | findstr :4200
```

**If ports are in use:**
```powershell
# Kill the process (replace XXXX with PID from above command)
taskkill /PID XXXX /F
```

---

### Step 3: Navigate to Project Directory

```powershell
cd "c:\Users\2210967\Downloads\Insurance.ClaimProcessing-main\Insurance.ClaimProcessing-main"
```

**Verify you're in the right place:**
```powershell
dir
```

**You should see:**
- backend (folder)
- frontend (folder)
- start-app.bat
- README.md

---

### Step 4: Install Dependencies

**Backend:**
```powershell
cd backend
npm install
cd ..
```

**Wait for it to complete** (2-3 minutes)

**Frontend:**
```powershell
cd frontend
npm install
cd ..
```

**Wait for it to complete** (3-4 minutes)

---

### Step 5: Start Backend Server

**Open PowerShell Window #1:**
```powershell
cd "c:\Users\2210967\Downloads\Insurance.ClaimProcessing-main\Insurance.ClaimProcessing-main\backend"
npm run start:dev
```

**Wait for this message:**
```
[Nest] Application running on: http://localhost:3000
[Nest] Swagger documentation: http://localhost:3000/api
```

✅ **Leave this window open!** Backend is now running.

**Test backend is working:**
Open browser to: http://localhost:3000/api
You should see Swagger documentation page.

---

### Step 6: Start Frontend Server

**Open PowerShell Window #2 (NEW WINDOW):**
```powershell
cd "c:\Users\2210967\Downloads\Insurance.ClaimProcessing-main\Insurance.ClaimProcessing-main\frontend"
npm start
```

**Wait for this message:**
```
** ✔ Compiled successfully **
** Angular Live Development Server is listening on localhost:4200 **
```

✅ **Leave this window open too!** Frontend is now running.

**Test frontend is working:**
Open browser to: http://localhost:4200
You should see the login page.

---

### Step 7: Test the Application

**In browser, go to:** http://localhost:4200

**Login with:**
- Username: `admin`
- Password: `password`

**Should redirect to:** Dashboard with charts and data

---

## 🚨 Common Errors & Solutions

### Error: "npm: command not found"

**Problem:** Node.js not installed

**Solution:**
1. Download from https://nodejs.org/
2. Install LTS version (20.x)
3. Restart all terminals
4. Verify: `node --version`

---

### Error: "EADDRINUSE: address already in use"

**Problem:** Port already being used

**Solution for port 3000:**
```powershell
netstat -ano | findstr :3000
taskkill /PID XXXX /F
```

**Solution for port 4200:**
```powershell
netstat -ano | findstr :4200
taskkill /PID XXXX /F
```

Then restart the servers.

---

### Error: "Cannot find module"

**Problem:** Dependencies not installed

**Solution:**
```powershell
# For backend
cd backend
rm -rf node_modules package-lock.json
npm install

# For frontend
cd ..\frontend
rm -rf node_modules package-lock.json
npm install
```

---

### Error: "ENOENT: no such file or directory"

**Problem:** Wrong directory

**Solution:**
```powershell
# Verify you're in the right place
cd "c:\Users\2210967\Downloads\Insurance.ClaimProcessing-main\Insurance.ClaimProcessing-main"
dir  # Should show backend and frontend folders
```

---

### Error: Backend starts but frontend can't connect

**Problem:** Backend not running or wrong port

**Check backend is running:**
```powershell
# Should return Swagger page
curl http://localhost:3000/api
```

**If not working:**
1. Check backend terminal for errors
2. Restart backend server
3. Verify port 3000 in use: `netstat -ano | findstr :3000`

---

### Error: Firewall blocking connection

**Problem:** Windows Firewall blocking Node.js

**Solution:**
1. Windows Security → Firewall & network protection
2. Allow an app through firewall
3. Find "Node.js" in the list
4. Check both Private and Public boxes
5. Click OK
6. Restart servers

---

## 📝 Complete Startup Checklist

Use this checklist to start the app:

### Prerequisites
- [ ] Node.js 20.x installed (`node --version`)
- [ ] npm 10.x installed (`npm --version`)
- [ ] No processes using ports 3000 or 4200
- [ ] Firewall allows Node.js

### Backend
- [ ] Navigate to backend folder
- [ ] `npm install` completed successfully
- [ ] `npm run start:dev` running
- [ ] See "Application running" message
- [ ] http://localhost:3000/api shows Swagger
- [ ] Terminal window stays open

### Frontend
- [ ] Navigate to frontend folder (in NEW terminal)
- [ ] `npm install` completed successfully
- [ ] `npm start` running
- [ ] See "Compiled successfully" message
- [ ] http://localhost:4200 shows login page
- [ ] Terminal window stays open

### Application
- [ ] Login page loads
- [ ] Can login with admin/password
- [ ] Dashboard displays
- [ ] No console errors (F12)

---

## 🎯 Alternative: Use Automated Script

Instead of manual steps, use the automated script:

**Method 1: Double-click**
```
Double-click: start-app.bat
```

**Method 2: PowerShell**
```powershell
cd "c:\Users\2210967\Downloads\Insurance.ClaimProcessing-main\Insurance.ClaimProcessing-main"
.\start-app.bat
```

This script:
- ✅ Checks Node.js installed
- ✅ Installs dependencies
- ✅ Starts backend
- ✅ Starts frontend
- ✅ Opens browser

---

## 🔍 Diagnostic Commands

Run these to diagnose issues:

**Check Node.js:**
```powershell
node --version
npm --version
```

**Check ports:**
```powershell
netstat -ano | findstr :3000
netstat -ano | findstr :4200
```

**Check if servers running:**
```powershell
# Should return HTML
curl http://localhost:3000/api

# Should return HTML
curl http://localhost:4200
```

**Check processes:**
```powershell
# Find Node.js processes
tasklist | findstr node
```

---

## 💡 Pro Tips

### Keep Terminals Open
- Backend terminal must stay open
- Frontend terminal must stay open
- Closing them stops the servers

### Watch for Errors
- Read terminal output carefully
- Errors show in RED
- Success messages show in GREEN

### Use Multiple Terminals
- Terminal 1: Backend
- Terminal 2: Frontend
- Terminal 3: Commands/testing

### Development Workflow
```
1. Start backend (terminal 1)
2. Wait for "Application running"
3. Start frontend (terminal 2)
4. Wait for "Compiled successfully"
5. Browser opens automatically
6. Keep both terminals open while working
```

---

## 🆘 Still Not Working?

Try these in order:

### Nuclear Option 1: Clean Reinstall
```powershell
cd "c:\Users\2210967\Downloads\Insurance.ClaimProcessing-main\Insurance.ClaimProcessing-main"

# Clean backend
cd backend
rm -rf node_modules package-lock.json .angular dist
npm install

# Clean frontend
cd ..\frontend
rm -rf node_modules package-lock.json .angular dist
npm install

# Try again
cd ..\backend
npm run start:dev

# In new terminal
cd ..\frontend
npm start
```

### Nuclear Option 2: Restart Computer
Sometimes Windows needs a restart for PATH changes to take effect after installing Node.js.

### Nuclear Option 3: Check Node.js Version
```powershell
node --version
# If not 18.x or 20.x, reinstall Node.js LTS from nodejs.org
```

---

## ✅ Success Indicators

**Backend running correctly:**
```
Terminal shows:
[Nest] Application running on: http://localhost:3000

Browser http://localhost:3000/api shows:
Swagger UI with API endpoints
```

**Frontend running correctly:**
```
Terminal shows:
** ✔ Compiled successfully **

Browser http://localhost:4200 shows:
Login page (Username/Password fields)
```

**Both working:**
```
✓ Backend terminal: "Application running"
✓ Frontend terminal: "Compiled successfully"
✓ http://localhost:3000/api shows Swagger
✓ http://localhost:4200 shows login page
✓ Login works (admin/password)
✓ Dashboard loads with data
```

---

## 📞 Quick Reference

| URL | Expected Result |
|-----|-----------------|
| http://localhost:3000/api | Swagger API documentation |
| http://localhost:4200 | Login page |
| http://localhost:4200/dashboard | Dashboard (after login) |
| http://localhost:4200/claims | Claims list (after login) |

| Credentials | Value |
|-------------|-------|
| Username | admin |
| Password | password |

---

**Follow these steps carefully and the application will start!** 🚀
