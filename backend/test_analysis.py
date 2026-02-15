"""
Test script to demonstrate the two-stage analysis
Run this to see what statistical insights are generated before LLM processing
"""

import sys
sys.path.append('d:\\lavakumar.baskaran\\LavaCode\\ChartAIEchart\\backend')

from services.analysis_service import analyze_time_series
import json

# Sample PCE data (simulated)
sample_chart_data = {
    "series": [
        {
            "name": "Personal Consumption Expenditure",
            "type": "line",
            "data": [
                ["2020-01", 2.1],
                ["2020-04", 1.8],
                ["2020-07", 2.0],
                ["2020-10", 2.2],
                ["2021-01", 2.4],
                ["2021-04", 2.8],
                ["2021-07", 3.1],
                ["2021-10", 3.5],
                ["2022-01", 3.8],
                ["2022-04", 4.2],
                ["2022-07", 4.5],
                ["2022-10", 4.1],
                ["2023-01", 3.9],
                ["2023-04", 3.6],
                ["2023-07", 3.4],
                ["2023-10", 3.2],
                ["2024-01", 3.1],
                ["2024-04", 3.3],
                ["2024-07", 3.5],
                ["2024-10", 3.4]
            ]
        },
        {
            "name": "Core PCE (ex food/energy)",
            "type": "line",
            "data": [
                ["2020-01", 1.9],
                ["2020-04", 1.7],
                ["2020-07", 1.8],
                ["2020-10", 2.0],
                ["2021-01", 2.2],
                ["2021-04", 2.5],
                ["2021-07", 2.7],
                ["2021-10", 3.0],
                ["2022-01", 3.2],
                ["2022-04", 3.5],
                ["2022-07", 3.7],
                ["2022-10", 3.5],
                ["2023-01", 3.3],
                ["2023-04", 3.1],
                ["2023-07", 2.9],
                ["2023-10", 2.8],
                ["2024-01", 2.7],
                ["2024-04", 2.8],
                ["2024-07", 2.9],
                ["2024-10", 2.8]
            ]
        }
    ]
}

print("=" * 80)
print("STAGE 1: STATISTICAL ANALYSIS OUTPUT")
print("=" * 80)

insights = analyze_time_series(sample_chart_data)

print("\n[SERIES ANALYSIS]:")
print(json.dumps(insights['series_analysis'], indent=2))

print("\n[OVERALL TRENDS]:")
for trend in insights['overall_trends']:
    print(f"  • {trend}")

print("\n[ANOMALIES DETECTED]:")
if insights['anomalies']:
    for anomaly in insights['anomalies']:
        print(f"  • {anomaly['series']} at {anomaly['date']}: {anomaly['value']} (z-score: {anomaly['z_score']})")
else:
    print("  None detected")

print("\n[KEY SHIFTS]:")
if insights['key_shifts']:
    for shift in insights['key_shifts']:
        print(f"  • {shift['series']} at {shift['date']}: {shift['type']} (slope change: {shift['slope_change']})")
else:
    print("  None detected")

print("\n" + "=" * 80)
print("This data will be passed to Stage 2 (LLM) for narrative generation")
print("=" * 80)
