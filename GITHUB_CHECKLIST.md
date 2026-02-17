# GitHub Cleanup Checklist

## ✅ Files Already Ignored (via .gitignore)
- [x] Python cache (`__pycache__/`, `*.pyc`)
- [x] Node modules (`node_modules/`)
- [x] Database files (`backend/storage/*.db`)
- [x] Uploaded files (`backend/storage/uploads/*`)
- [x] Environment config (`backend/config.py`)
- [x] IDE files (`.vscode/`, `.idea/`)
- [x] Test CSV/Excel files (`*.csv`, `*.xlsx`)
- [x] Unused folder (`Unused/`)

## 🗑️ Files to Delete Before Commit

### Root Directory
```bash
# Delete test data files
del curated_Section2All_xls.xlsx
del FRED_EMPLOYMENT_DATA_2seris.csv
del FRED_PCE.csv
```

### Backend
```bash
# Delete test files
del backend\test_analysis.py
del backend\test_chartcloner.py

# Delete duplicate storage folder
rmdir /s /q backend\backend\storage
```

### Documentation (Optional - Keep or Archive)
```bash
# These are already documented, consider keeping in docs/archive/
# CHART_CLONER_FIXES.md
# CHART_CLONER_TEST_GUIDE.md
# DATA_CHATBOT_PHASE1.md
# GITHUB_UPLOAD_GUIDE.md
```

## 📝 Files to Keep

### Essential Files
- ✅ README.md
- ✅ .gitignore
- ✅ start_all.bat, start_backend.bat, start_frontend.bat, stop_all.bat
- ✅ backend/config.template.py (template for users)
- ✅ backend/requirements.txt
- ✅ frontend/package.json
- ✅ docs/USER_GUIDE.md
- ✅ docs/DEVELOPER_GUIDE.md

### Source Code
- ✅ All files in `backend/api/`
- ✅ All files in `backend/services/`
- ✅ All files in `backend/models/`
- ✅ All files in `backend/db/`
- ✅ All files in `backend/chartcloner/`
- ✅ All files in `frontend/src/`
- ✅ backend/main.py
- ✅ backend/config.template.py

## 🔒 Sensitive Files (Already Protected)
- ❌ `backend/config.py` - Contains AWS credentials (ignored)
- ❌ `backend/storage/chartai.db` - Database with data (ignored)
- ❌ `backend/storage/uploads/*` - User uploaded files (ignored)

## 📋 Pre-Commit Commands

Run these commands to clean up:

```bash
# 1. Delete test data files
del curated_Section2All_xls.xlsx
del FRED_EMPLOYMENT_DATA_2seris.csv
del FRED_PCE.csv

# 2. Delete test scripts
del backend\test_analysis.py
del backend\test_chartcloner.py

# 3. Remove duplicate storage folder if exists
if exist backend\backend\storage rmdir /s /q backend\backend\storage

# 4. Verify .gitignore is working
git status

# 5. Check what will be committed
git add .
git status
```

## 🚀 Git Commands for First Commit

```bash
# Initialize git (if not already done)
git init

# Add all files (respecting .gitignore)
git add .

# Check what's being added
git status

# Commit
git commit -m "Initial commit: Chart AI Assistant with AI-powered insights"

# Add remote (replace with your repo URL)
git remote add origin https://github.com/yourusername/ChartAIEchart.git

# Push to GitHub
git branch -M main
git push -u origin main
```

## 📦 What Will Be Committed

### Backend (~50 files)
- API routes (5 files)
- Services (8 files)
- Models & DB (2 files)
- Chart Cloner (5 files)
- Config template
- Main app
- Requirements

### Frontend (~20 files)
- React components
- Pages
- Services
- Styles
- Config files

### Documentation (~15 files)
- User guide
- Developer guide
- Feature documentation
- Archive docs

### Root Files
- README.md
- .gitignore
- Batch scripts (4 files)

## ⚠️ Important Notes

1. **Never commit `backend/config.py`** - Contains AWS credentials
2. **Database is ignored** - Users will create their own
3. **Uploads folder is ignored** - Users will upload their own data
4. **Node_modules is ignored** - Users run `npm install`
5. **Test data is ignored** - Keep repo clean

## ✨ Repository Size Estimate
- **Without ignored files:** ~2-3 MB
- **With ignored files:** ~500+ MB (don't commit!)

## 🎯 Final Check

Before pushing:
- [ ] Run `git status` - verify no sensitive files
- [ ] Check `backend/config.py` is NOT listed
- [ ] Check `*.db` files are NOT listed
- [ ] Check `node_modules/` is NOT listed
- [ ] Check CSV/Excel files are NOT listed
- [ ] Verify README.md is up to date
- [ ] Test batch scripts work
- [ ] Verify config.template.py exists

## 📖 After Push

Update README.md with:
- GitHub repository URL
- Installation instructions
- Configuration steps
- Sample data links (if public)
