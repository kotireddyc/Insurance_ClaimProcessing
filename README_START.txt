═══════════════════════════════════════════════════════════════════
  INSURANCE CLAIMS PROCESSING - QUICK START GUIDE
═══════════════════════════════════════════════════════════════════

🚀 TO START THE APPLICATION:

  Just double-click this file:

  ➤ START_HERE.bat

  That's it! The script will:
  ✓ Check Node.js is installed
  ✓ Install dependencies automatically
  ✓ Start backend server
  ✓ Start frontend server
  ✓ Open browser automatically

  Total time: ~30 seconds (first time: 3-5 minutes for dependencies)

═══════════════════════════════════════════════════════════════════

📋 WHAT YOU'LL SEE:

  1. A console window with startup progress
  2. Backend server window (blue) - KEEP OPEN
  3. Frontend server window (yellow) - KEEP OPEN
  4. Browser opens to: http://localhost:4200

═══════════════════════════════════════════════════════════════════

🔐 LOGIN CREDENTIALS:

  Username: admin
  Password: password

═══════════════════════════════════════════════════════════════════

🛑 TO STOP THE APPLICATION:

  Double-click:

  ➤ STOP_SERVERS.bat

  Or simply close the two server windows

═══════════════════════════════════════════════════════════════════

📌 IMPORTANT NOTES:

  ✓ Keep both server windows open while using the app
  ✓ Don't close the blue (backend) or yellow (frontend) windows
  ✓ First run takes 3-5 minutes to install dependencies
  ✓ Subsequent runs take only ~30 seconds

═══════════════════════════════════════════════════════════════════

🔧 PREREQUISITES:

  Before running START_HERE.bat, you need:

  ✓ Node.js 20.x installed
    Download from: https://nodejs.org/
    Choose the LTS version

  If Node.js is not installed, the script will tell you and stop.

═══════════════════════════════════════════════════════════════════

🌐 URLs:

  Frontend:     http://localhost:4200
  Backend API:  http://localhost:3000
  API Docs:     http://localhost:3000/api

═══════════════════════════════════════════════════════════════════

🎯 TESTING THE APPLICATION:

  1. Login with admin/password
  2. View Dashboard - Should show 4 KPI cards and a chart
  3. Click "Claims" - Should show list of sample claims
  4. Click "Create Claim" - Test the 3-step form
  5. Submit claim - Should appear in the list
  6. Click on a claim - View details

═══════════════════════════════════════════════════════════════════

❗ TROUBLESHOOTING:

  Problem: "Node.js is not installed"
  Solution: Install Node.js from https://nodejs.org/ (LTS version)
            Restart computer, then run START_HERE.bat again

  Problem: Port already in use
  Solution: Run STOP_SERVERS.bat first, then START_HERE.bat

  Problem: Browser doesn't open
  Solution: Manually open: http://localhost:4200

  Problem: Can't login
  Solution: Check backend window for errors
            Make sure backend shows "Application running"

═══════════════════════════════════════════════════════════════════

📁 PROJECT FILES:

  START_HERE.bat          ← START THE APP (DOUBLE-CLICK THIS!)
  STOP_SERVERS.bat        ← Stop all servers
  start-app.bat           ← Alternative startup script
  test-app.bat            ← Run tests
  START_LOCAL.md          ← Detailed documentation
  TROUBLESHOOTING.md      ← Detailed troubleshooting guide

═══════════════════════════════════════════════════════════════════

✨ YOU'RE READY!

  Just double-click: START_HERE.bat

═══════════════════════════════════════════════════════════════════
