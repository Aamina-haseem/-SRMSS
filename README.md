# SRMSS — Smart Route Management & Scheduling System
## Run in VS Code — No MySQL needed!

---

## STEP 1 — Open in VS Code

1. Extract (unzip) this folder anywhere on your computer (e.g. Desktop)
2. Open VS Code
3. Click **File → Open Folder**
4. Select the `srmss-sqlite` folder → click **Select Folder**

---

## STEP 2 — Open Two Terminals in VS Code

In VS Code press **Ctrl + `** (backtick key, top left of keyboard)
A terminal opens at the bottom of VS Code.

---

## STEP 3 — Start the Backend

In the VS Code terminal, type these one by one and press Enter each time:

```
cd backend
npm install
node server.js
```

Wait for this message:
```
✓ Users seeded
🚌 SRMSS API running on http://localhost:5000
```

---

## STEP 4 — Open a Second Terminal

In VS Code click the **+** button next to the terminal tab at the bottom.
A new terminal opens. Type these one by one:

```
cd frontend
npm install
npm start
```

Wait 2-3 minutes. Your browser opens automatically at http://localhost:3000 ✅

---

## Login Credentials

| Username  | Password   | Role               |
|-----------|------------|--------------------|
| admin     | admin123   | Administrator      |
| shehan    | shehan123  | Supervisor         |
| nilanjana | nil123     | Supervisor         |
| imalshi   | imal123    | Operational Staff  |
| staff     | staff123   | Operational Staff  |

---

## If npm install fails

Try this instead:
```
npm install --legacy-peer-deps
```
