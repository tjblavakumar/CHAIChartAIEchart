# Long-Format File Upload Fix

## Problem
File upload was showing 0 records for FRED_PCE.csv file. The file has structure:
```
observation_date,PCE
1959-01-01,306.1
1959-02-01,309.6
...
```

This is **long format** (date and value in columns), but the system only supported **wide format** (dates as column headers).

## Root Cause
The `dataset_service.py` only handled wide-format files where:
- Dates are column headers (e.g., "2000M01", "2000Q1", "2000")
- Each row is an item
- Values are in cells at intersection of item row and date column

It couldn't handle long-format files where:
- Date is a column value
- Value is a column value
- Each row is a data point

## Solution

Updated `backend/services/dataset_service.py` to:

1. **Auto-detect format** by looking for date/value columns
2. **Handle both formats**:
   - Long format: date + value columns → route to `ingest_long_format()`
   - Wide format: date column headers → route to `ingest_wide_format()`

### Detection Logic

```python
# Look for date column
date_col_candidates = ['date', 'observation_date', 'Date', 'DATE', 'time', 'period']
date_col = next((c for c in df.columns if c in date_col_candidates), None)

# Look for value column (or any numeric column)
value_col_candidates = ['value', 'Value', 'VALUE', 'data', 'Data']
value_col = next((c for c in df.columns if c in value_col_candidates), None)
if not value_col:
    # Find first numeric column that's not date or item
    for col in df.columns:
        if col != date_col and col != item_col and pd.api.types.is_numeric_dtype(df[col]):
            value_col = col
            break

# If date + value columns exist → long format
if date_col and value_col:
    return ingest_long_format(...)
else:
    return ingest_wide_format(...)
```

### Long Format Handling

**Single Series (no item column):**
- Creates 1 item with dataset name
- Inserts all rows as data points for that item

**Multiple Series (has item column):**
- Creates 1 item per unique item name
- Inserts data points grouped by item

## Test Results

**File:** FRED_PCE.csv (803 rows)
- **Before:** 803 items, 0 data points ❌
- **After:** 1 item ("FRED PCE"), 803 data points ✅

**Sample Data:**
```
Item: FRED PCE
  1959-01-01: 306.1
  1959-02-01: 309.6
  1959-03-01: 312.7
  ...
```

## Supported Formats

### Long Format (NEW)
```csv
observation_date,PCE
1959-01-01,306.1
1959-02-01,309.6
```

```csv
date,series,value
2020-01,GDP,1000
2020-01,CPI,250
2020-02,GDP,1050
2020-02,CPI,252
```

### Wide Format (EXISTING)
```csv
Item,2000M01,2000M02,2000M03
GDP,1000,1050,1100
CPI,250,252,255
```

## Benefits

✓ Handles FRED data downloads (long format)
✓ Handles BEA/Census data (wide format)
✓ Auto-detects format - no user action needed
✓ Flexible value column detection (any numeric column)
✓ Supports both single and multi-series long format
