# 🚀 Chart Cloner - Quick Test Guide

## ⚡ Quick Start (5 minutes)

### 1. Install Dependencies
```bash
cd backend
pip install requests Pillow scikit-learn
```

### 2. Start Services
```bash
# Terminal 1
cd backend
python main.py

# Terminal 2
cd frontend
npm start
```

### 3. Test Feature
1. Open http://localhost:3000
2. Click **"🎨 Chart Cloner"** in top menu
3. Paste: `https://fred.stlouisfed.org/series/PCE/`
4. Click **"Next"**
5. Upload any chart image (PNG/JPG)
6. Click **"Clone Chart 🚀"**
7. Wait 10-30 seconds
8. Click **"Open Chart Builder"**

---

## 📋 Test Checklist

### Step 1: URL Validation
- [ ] Valid URL → Proceeds to Step 2
- [ ] Invalid URL → Shows error
- [ ] Empty URL → Shows error
- [ ] Series title displays correctly

### Step 2: Image Upload
- [ ] File picker opens
- [ ] Image preview shows
- [ ] "Change Image" works
- [ ] Progress bar animates
- [ ] Status messages update

### Step 3: Success
- [ ] Success screen shows
- [ ] Chart details correct
- [ ] Color swatches display
- [ ] Navigate to Chart Builder works
- [ ] Chart has data loaded

### Navigation
- [ ] Menu item visible
- [ ] Route works
- [ ] Back button works
- [ ] Cancel button works

---

## 🧪 Test URLs

### FRED Series to Try
```
https://fred.stlouisfed.org/series/PCE/
https://fred.stlouisfed.org/series/GDP/
https://fred.stlouisfed.org/series/UNRATE/
https://fred.stlouisfed.org/series/CPIAUCSL/
```

### Invalid URLs (Should Error)
```
https://fred.stlouisfed.org/
https://google.com
https://fred.stlouisfed.org/series/INVALID123/
```

---

## 🐛 Common Issues

### Backend Won't Start
```bash
# Missing dependencies
pip install -r backend/requirements.txt

# Port already in use
# Kill process on port 8001
```

### Frontend Won't Start
```bash
# Missing dependencies
cd frontend
npm install

# Port already in use
# Kill process on port 3000
```

### "Module not found: PIL"
```bash
pip install Pillow
```

### "Module not found: sklearn"
```bash
pip install scikit-learn
```

### Image Analysis Fails
- Check AWS Bedrock credentials in `config.py`
- System will use fallback defaults (still works!)

---

## ✅ Expected Results

### After Cloning PCE Series
- **Dataset Created:** "PCE - Personal Consumption Expenditures"
- **Data Points:** 800+ rows
- **Chart Type:** Line (or detected from image)
- **Colors:** Extracted from uploaded image
- **Ready to Edit:** Opens in Chart Builder

---

## 📊 Files to Check

### Backend Logs
```bash
# Check if routes registered
INFO:     Application startup complete.
INFO:     Uvicorn running on http://127.0.0.1:8001

# Check for errors
ERROR:    ...
```

### Frontend Console
```javascript
// Check API calls
POST /chartcloner/validate-url → 200 OK
POST /chartcloner/clone → 200 OK

// Check for errors
Error: ...
```

### Database
```bash
cd backend
python -c "from db.database import get_connection; conn = get_connection(); print('Datasets:', conn.execute('SELECT COUNT(*) FROM datasets').fetchone()[0])"
```

---

## 🎯 Success Criteria

✅ All 3 wizard steps work
✅ FRED data downloads
✅ Image uploads and previews
✅ Chart creates successfully
✅ Navigation to Chart Builder works
✅ Chart has data and colors applied

---

## 📞 Need Help?

### Check Documentation
- `docs/CHART_CLONER_PHASE1.md` - Backend details
- `docs/CHART_CLONER_PHASE2.md` - Frontend details
- `docs/CHART_CLONER_SUMMARY.md` - Complete overview

### Debug Steps
1. Check backend is running (http://localhost:8001/docs)
2. Check frontend is running (http://localhost:3000)
3. Check browser console for errors
4. Check backend terminal for errors
5. Verify dependencies installed

---

## 🎉 Ready to Test!

**Time to complete:** 5-10 minutes
**Expected outcome:** Working chart cloner feature
**Next step:** Provide feedback and suggestions!

Good luck! 🚀
