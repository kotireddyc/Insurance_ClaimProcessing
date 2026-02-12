# 🚀 Start Insurance ClaimProcessing Locally

Complete guide to run the application on your local machine.

## Prerequisites

### Required Software
- **Node.js** 18.x or 20.x (LTS recommended)
  - Download: https://nodejs.org/
  - Verify: `node --version`
- **npm** 9.x or 10.x (comes with Node.js)
  - Verify: `npm --version`

### Optional (Recommended)
- **Git Bash** or **PowerShell** for running commands
- **VS Code** for code editing
- **Chrome** or **Firefox** for testing

---

## 🏃 Quick Start (5 Minutes)

### Option 1: Automated Start (Windows)

**Create this script: `start-app.bat`**

```batch
@echo off
echo ========================================
echo Insurance ClaimProcessing - Local Start
echo ========================================

echo.
echo [1/5] Installing Backend Dependencies...
cd backend
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Backend npm install failed!
    pause
    exit /b 1
)

echo.
echo [2/5] Installing Frontend Dependencies...
cd ..\frontend
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Frontend npm install failed!
    pause
    exit /b 1
)

echo.
echo [3/5] Starting Backend Server...
cd ..\backend
start cmd /k "npm run start:dev"
timeout /t 5

echo.
echo [4/5] Starting Frontend Server...
cd ..\frontend
start cmd /k "npm start"

echo.
echo [5/5] Opening Application in Browser...
timeout /t 15
start http://localhost:4200

echo.
echo ========================================
echo Application Started Successfully!
echo ========================================
echo Backend:  http://localhost:3000/api
echo Frontend: http://localhost:4200
echo ========================================
pause
```

**Run it:**
```batch
cd "c:\Users\2210967\Downloads\Insurance.ClaimProcessing-main\Insurance.ClaimProcessing-main"
start-app.bat
```

### Option 2: Manual Start (Step-by-Step)

Follow the detailed steps below for more control.

---

## 📋 Detailed Manual Steps

### Step 1: Install Backend Dependencies

```powershell
# Navigate to backend
cd "c:\Users\2210967\Downloads\Insurance.ClaimProcessing-main\Insurance.ClaimProcessing-main\backend"

# Install dependencies (takes 2-3 minutes)
npm install

# Expected output:
# added XXX packages in XX seconds
```

**Verify installation:**
```powershell
# Should show no errors
npm list --depth=0
```

### Step 2: Install Frontend Dependencies

```powershell
# Navigate to frontend
cd ..\frontend

# Install dependencies (takes 3-4 minutes)
npm install

# Expected output:
# added XXX packages in XX seconds
```

**Verify installation:**
```powershell
npm list --depth=0
```

### Step 3: Start Backend Server

**Open a NEW terminal (keep it running):**

```powershell
cd "c:\Users\2210967\Downloads\Insurance.ClaimProcessing-main\Insurance.ClaimProcessing-main\backend"

# Start backend in development mode
npm run start:dev
```

**Expected output:**
```
[Nest] 12345  - 02/12/2026, 2:30:45 PM     LOG [NestFactory] Starting Nest application...
[Nest] 12345  - 02/12/2026, 2:30:45 PM     LOG [InstanceLoader] AppModule dependencies initialized
[Nest] 12345  - 02/12/2026, 2:30:45 PM     LOG [RoutesResolver] AuthController {/auth}:
[Nest] 12345  - 02/12/2026, 2:30:45 PM     LOG [RouterExplorer] Mapped {/auth/login, POST} route
[Nest] 12345  - 02/12/2026, 2:30:45 PM     LOG [RoutesResolver] ClaimsController {/claims}:
[Nest] 12345  - 02/12/2026, 2:30:45 PM     LOG [RouterExplorer] Mapped {/claims, GET} route
[Nest] 12345  - 02/12/2026, 2:30:45 PM     LOG [RouterExplorer] Mapped {/claims, POST} route
[Nest] 12345  - 02/12/2026, 2:30:45 PM     LOG [NestApplication] Nest application successfully started
Application running on: http://localhost:3000
Swagger documentation: http://localhost:3000/api
```

✅ **Backend is ready when you see:** `Nest application successfully started`

**Test backend:**
```powershell
# Open browser to: http://localhost:3000/api
# You should see Swagger API documentation
```

### Step 4: Start Frontend Server

**Open ANOTHER NEW terminal (keep both running):**

```powershell
cd "c:\Users\2210967\Downloads\Insurance.ClaimProcessing-main\Insurance.ClaimProcessing-main\frontend"

# Start frontend development server
npm start
```

**Expected output:**
```
** Angular Live Development Server is listening on localhost:4200 **

✔ Browser application bundle generation complete.

Initial Chunk Files   | Names         |  Raw Size
main.js               | main          | 123.45 kB |
polyfills.js          | polyfills     |  45.67 kB |
styles.css            | styles        |  12.34 kB |

Build at: 2026-02-12T14:30:00.000Z - Hash: abcdef1234567890
** ✔ Compiled successfully **
```

✅ **Frontend is ready when you see:** `✔ Compiled successfully`

**Auto-opens browser to:** http://localhost:4200

---

## 🧪 Testing the Application

### Step 5: Access the Application

**Frontend URL:** http://localhost:4200
**Backend API:** http://localhost:3000/api
**Swagger Docs:** http://localhost:3000/api

### Step 6: Login

1. **Open:** http://localhost:4200
2. **You should see:** Login page
3. **Enter credentials:**
   - Username: `admin`
   - Password: `password`
4. **Click:** "Login"
5. **Should redirect to:** Dashboard

### Step 7: Test Claims Workflow

#### Test 1: View Dashboard
```
✓ Check: Dashboard loads
✓ Check: 4 KPI cards display (Total, Pending, Approved, Rejected)
✓ Check: Doughnut chart renders
✓ Check: Sample data shows
```

#### Test 2: View Claims List
```
1. Click "Claims" in navigation
✓ Check: Claims list loads
✓ Check: Material table displays
✓ Check: Sample claims show (4+ claims)
✓ Check: Status badges show colors
```

#### Test 3: Create New Claim
```
1. Click "Create Claim" or "+ New Claim"
2. Step 1: Enter claim details
   - Type: Select "Health"
   - Amount: Enter "5000"
   - Description: Enter "Medical procedure"
   - Date: Select today's date
3. Click "Next"
✓ Check: Proceeds to Step 2 (Review)
4. Step 2: Review details
✓ Check: All entered data displays correctly
5. Click "Submit"
✓ Check: Success message appears
✓ Check: Redirects to claims list
✓ Check: New claim appears in list
```

#### Test 4: View Claim Details
```
1. Click on any claim row in the list
✓ Check: Detail page loads
✓ Check: All claim information displays
✓ Check: Status indicator correct color
✓ Check: Can navigate back to list
```

#### Test 5: Logout
```
1. Click "Logout" in header/navigation
✓ Check: Redirects to login page
✓ Check: Cannot access dashboard without login
```

---

## 🔍 Verification Checklist

### Backend Health Check
```powershell
# Test in browser or PowerShell:
curl http://localhost:3000/api

# Should return Swagger documentation page
```

### Frontend Health Check
```powershell
# Test in browser:
# Open: http://localhost:4200
# Should see: Login page (no errors)
```

### Console Check
**Backend terminal:**
- ✅ No errors
- ✅ Shows "Nest application successfully started"
- ✅ Shows all routes mapped

**Frontend terminal:**
- ✅ No errors
- ✅ Shows "Compiled successfully"
- ✅ Shows chunk files generated

**Browser console (F12):**
- ✅ No red errors
- ✅ Angular application loaded
- ✅ API calls successful

---

## 🐛 Troubleshooting

### Issue 1: "npm: command not found"

**Solution:**
```powershell
# Install Node.js from: https://nodejs.org/
# Restart terminal after installation
node --version
npm --version
```

### Issue 2: "Port 3000 already in use"

**Solution:**
```powershell
# Find process using port 3000
netstat -ano | findstr :3000

# Kill the process (use PID from above)
taskkill /PID <PID> /F

# Or use different port:
# Edit backend/src/main.ts and change port to 3001
```

### Issue 3: "Port 4200 already in use"

**Solution:**
```powershell
# Find and kill process
netstat -ano | findstr :4200
taskkill /PID <PID> /F

# Or start on different port:
ng serve --port 4201
```

### Issue 4: "npm install fails"

**Solution:**
```powershell
# Clear npm cache
npm cache clean --force

# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Reinstall
npm install
```

### Issue 5: "Backend won't start"

**Check:**
```powershell
# Verify dependencies installed
cd backend
npm list --depth=0

# Try building first
npm run build

# Check for errors in src/main.ts
```

### Issue 6: "Frontend won't compile"

**Check:**
```powershell
# Verify dependencies
cd frontend
npm list --depth=0

# Check Angular CLI
ng version

# Try clean build
rm -rf .angular dist
npm run build
```

### Issue 7: "CORS errors in browser"

**Solution:**
Backend is configured with CORS enabled for localhost:4200. If still seeing errors:

1. Check backend terminal for CORS messages
2. Verify frontend is running on port 4200
3. Check backend/src/main.ts CORS configuration

### Issue 8: "Cannot login"

**Verify:**
- Backend is running (check http://localhost:3000/api)
- Credentials: username=`admin`, password=`password`
- Check browser console (F12) for errors
- Check backend terminal for API call logs

---

## 📊 Expected Behavior

### Successful Startup

**Terminal 1 (Backend):**
```
[Nest] Application running on: http://localhost:3000
[Nest] Swagger documentation: http://localhost:3000/api
```

**Terminal 2 (Frontend):**
```
** ✔ Compiled successfully **
** Angular Live Development Server is listening on localhost:4200 **
```

**Browser:**
- Login page loads at http://localhost:4200
- No errors in console (F12)
- Login with admin/password works
- Dashboard shows with sample data

### API Endpoints Working

Test in browser or Postman:

```
GET  http://localhost:3000/api                     → Swagger docs
POST http://localhost:3000/auth/login              → Login
GET  http://localhost:3000/claims                  → Get claims
POST http://localhost:3000/claims                  → Create claim
GET  http://localhost:3000/dashboard/metrics       → Dashboard data
```

---

## 🎯 What to Test

### Functional Testing Checklist

#### Authentication
- [ ] Login page displays
- [ ] Login with valid credentials (admin/password)
- [ ] Invalid credentials show error
- [ ] Logout works
- [ ] Protected routes redirect to login

#### Dashboard
- [ ] Loads after login
- [ ] 4 KPI cards display with numbers
- [ ] Doughnut chart renders
- [ ] Chart shows correct data
- [ ] Chart is interactive (hover)

#### Claims List
- [ ] List page loads
- [ ] Material table displays
- [ ] Sample claims show (4+ claims)
- [ ] Columns: ID, Type, Amount, Status, Date
- [ ] Status badges colored correctly
- [ ] Click row navigates to detail

#### Create Claim
- [ ] Create button visible
- [ ] Multi-step form loads (3 steps)
- [ ] Step 1: Form validation works
- [ ] Step 1: Can fill all fields
- [ ] Step 2: Review shows data
- [ ] Step 2: Can go back to edit
- [ ] Step 3: Submit works
- [ ] New claim appears in list

#### Claim Detail
- [ ] Detail page loads
- [ ] All information displays
- [ ] Status indicator correct
- [ ] Back button works

#### UI/UX
- [ ] Material theme looks good
- [ ] Navigation works
- [ ] Responsive (resize browser)
- [ ] No console errors
- [ ] Loading states show
- [ ] Error messages clear

---

## 🔧 Advanced Testing

### Run Tests

**Backend Tests:**
```powershell
cd backend
npm test              # Unit tests
npm run test:cov      # With coverage
npm run test:e2e      # E2E tests
```

**Frontend Tests:**
```powershell
cd frontend
npm test              # Karma tests
ng test --code-coverage
```

### Build Production

**Backend:**
```powershell
cd backend
npm run build
npm run start:prod
```

**Frontend:**
```powershell
cd frontend
npm run build -- --configuration production
# Outputs to: dist/claim-management-frontend/
```

### Lint Code

**Backend:**
```powershell
cd backend
npm run lint
npm run format
```

**Frontend:**
```powershell
cd frontend
npm run lint
```

---

## 🎉 Success Criteria

Application is working correctly when:

✅ Both servers start without errors
✅ Frontend accessible at http://localhost:4200
✅ Backend API accessible at http://localhost:3000/api
✅ Login works with admin/password
✅ Dashboard displays with data
✅ Can view claims list
✅ Can create new claim
✅ Can view claim details
✅ Charts render correctly
✅ No console errors
✅ All navigation works

---

## 📝 Notes

### Default Configuration

**Backend:**
- Port: 3000
- Database: In-memory (sample data)
- Auth: JWT with mock credentials
- Swagger: /api endpoint

**Frontend:**
- Port: 4200
- API URL: http://localhost:3000
- Theme: Angular Material (blue/gray)
- Router: Hash-based navigation

### Sample Data

**Users:**
- Username: `admin`, Password: `password`

**Claims:**
- 4 sample claims with different statuses
- Types: Health, Auto, Home, Life
- Statuses: Approved, Pending, Under Review, Rejected

### Development Tips

**Hot Reload:**
- Both servers support hot reload
- Save files to see changes immediately
- No need to restart servers

**Debugging:**
- Use VS Code debugger
- Check browser console (F12)
- View backend logs in terminal
- Use Chrome DevTools

**Database:**
- Currently in-memory
- Data resets on server restart
- For persistence, add database (PostgreSQL, MongoDB)

---

## 🆘 Getting Help

If stuck:

1. **Check terminal output** for errors
2. **Check browser console** (F12) for errors
3. **Review this guide** for troubleshooting
4. **Verify prerequisites** (Node.js, npm installed)
5. **Try clean reinstall** (delete node_modules, reinstall)

---

**Good luck! Your application should be running smoothly!** 🚀
