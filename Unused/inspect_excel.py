import pandas as pd

df = pd.read_excel('curated_Section2All_xls.xlsx', nrows=30)
print('Shape:', df.shape)
print('\n=== First 5 Column Names ===')
print(list(df.columns)[:5])
print('\n=== Last 5 Column Names ===')
print(list(df.columns)[-5:])
print('\n=== First 15 rows (first 3 columns) ===')
print(df.iloc[:15, :3].to_string())
print('\n=== Sample of hierarchy (checking indentation) ===')
for i in range(min(20, len(df))):
    val = str(df.iloc[i, 1])
    spaces = len(val) - len(val.lstrip())
    print(f'Row {i}: spaces={spaces}, text={repr(val[:60])}')
