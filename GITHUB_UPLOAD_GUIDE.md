# GitHub Upload Guide

## Step 1: Initialize Git Repository

Open terminal in your project folder and run:

```bash
cd d:\lavakumar.baskaran\LavaCode\ChartAIEchart
git init
```

## Step 2: Add Files to Git

```bash
git add .
git commit -m "Initial commit: Chart AI Assistant with vertical line annotations"
```

## Step 3: Create GitHub Repository

1. Go to https://github.com
2. Click the "+" icon (top right) → "New repository"
3. Name it: `ChartAIEchart` or `chart-ai-assistant`
4. Choose: **Private** (recommended for internal projects)
5. **DO NOT** initialize with README (we already have one)
6. Click "Create repository"

## Step 4: Link and Push to GitHub

GitHub will show you commands. Use these:

```bash
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git branch -M main
git push -u origin main
```

Replace `YOUR_USERNAME` and `YOUR_REPO_NAME` with your actual values.

## Step 5: Setup Instructions for Team

After cloning, team members should:

1. **Backend Setup:**
   ```bash
   cd backend
   copy config.template.py config.py
   # Edit config.py with AWS credentials
   pip install -r requirements.txt
   ```

2. **Frontend Setup:**
   ```bash
   cd frontend
   npm install
   ```

3. **Run:**
   ```bash
   # From project root
   start_all.bat
   ```

## Important Notes

✅ **Included in Git:**
- Source code (backend, frontend)
- Documentation
- Configuration templates
- Batch scripts

❌ **Excluded from Git (.gitignore):**
- `node_modules/`
- `__pycache__/`
- `backend/storage/` (database and uploads)
- `backend/config.py` (contains AWS credentials)
- `.env` files

## Quick Commands Reference

```bash
# Check status
git status

# Add new changes
git add .
git commit -m "Your commit message"
git push

# Pull latest changes
git pull

# Create new branch
git checkout -b feature-name

# Switch branches
git checkout main
```

## Troubleshooting

**If you get authentication errors:**
- Use GitHub Personal Access Token instead of password
- Generate at: Settings → Developer settings → Personal access tokens

**If files are too large:**
- Check `.gitignore` is working
- Remove large files: `git rm --cached filename`
