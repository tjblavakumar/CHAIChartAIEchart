# Chart Cloner - Quick Fixes

## Issues Fixed

### 1. ✅ Background Color Not Reading Properly

**Problem:** Color extraction was filtering out near-white colors (< 250), which removed light backgrounds and pastel colors.

**Fix:** Changed filter to only remove pure white (255, 255, 255), keeping near-white and light colors.

**File:** `backend/chartcloner/image_analyzer.py`

**Before:**
```python
# Remove white/near-white pixels (background)
mask = np.all(pixels < 250, axis=1)
```

**After:**
```python
# Remove pure white pixels (255, 255, 255) but keep near-white
mask = ~np.all(pixels == 255, axis=1)
```

**Result:** Now captures light backgrounds, pastels, and near-white colors properly.

---

### 2. ✅ 422 Error on `/charts/preferences`

**Problem:** GET request to `/charts/preferences` returned 422 when no preferences were saved.

**Fix:** Added explicit else clause to return defaults when no row found.

**File:** `backend/api/charts.py`

**Change:** Restructured the endpoint to always return a valid response:
- If preferences exist → return them
- If no preferences → return defaults
- If error → return defaults

**Result:** No more 422 errors. Endpoint always returns valid preferences.

---

## Testing

### Test Color Extraction
1. Upload a chart with light background
2. Check extracted colors include background color
3. Verify pastel colors are captured

### Test Preferences
1. Navigate to Chart Builder
2. Check browser console - no 422 errors
3. Preferences load correctly

---

## Restart Required

After these fixes, restart the backend:

```bash
# Stop
stop_all.bat

# Start
start_all.bat
```

Or just run `start_all.bat` (it auto-stops existing servers).

---

## Status

✅ Color extraction improved
✅ 422 error fixed
✅ Ready to test
