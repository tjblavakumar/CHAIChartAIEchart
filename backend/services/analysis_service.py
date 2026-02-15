import numpy as np
import pandas as pd
from datetime import datetime
from typing import Dict, List, Any

def analyze_time_series(chart_data: Dict[str, Any]) -> Dict[str, Any]:
    """Stage 1: Statistical analysis of chart data"""
    
    series_list = chart_data.get('series', [])
    if not series_list:
        return {}
    
    insights = {
        'series_analysis': [],
        'overall_trends': [],
        'anomalies': [],
        'key_shifts': [],
        'statistics': {}
    }
    
    for series in series_list:
        data = series.get('data', [])
        if not data or len(data) < 3:
            continue
        
        # Extract values (handle [x, y] or just y format)
        if isinstance(data[0], list):
            values = [point[1] for point in data if point[1] is not None]
            dates = [point[0] for point in data if point[1] is not None]
        else:
            values = [v for v in data if v is not None]
            dates = list(range(len(values)))
        
        if len(values) < 3:
            continue
        
        series_name = series.get('name', 'Unknown')
        arr = np.array(values, dtype=float)
        
        # Basic statistics
        mean_val = np.mean(arr)
        std_val = np.std(arr)
        min_val = np.min(arr)
        max_val = np.max(arr)
        
        # Trend analysis
        trend = calculate_trend(arr)
        volatility = calculate_volatility(arr)
        
        # Growth rates
        growth_rates = calculate_growth_rates(arr)
        
        # Anomalies (values beyond 2 std devs)
        anomalies = detect_anomalies(arr, dates, series_name)
        
        # Key shifts (significant changes in trend)
        shifts = detect_shifts(arr, dates, series_name)
        
        insights['series_analysis'].append({
            'name': series_name,
            'mean': round(mean_val, 2),
            'std': round(std_val, 2),
            'min': round(min_val, 2),
            'max': round(max_val, 2),
            'range': round(max_val - min_val, 2),
            'trend': trend,
            'volatility': volatility,
            'latest_value': round(arr[-1], 2),
            'change_from_start': round(((arr[-1] - arr[0]) / arr[0] * 100) if arr[0] != 0 else 0, 2),
            'avg_growth_rate': round(np.mean(growth_rates), 2) if growth_rates else 0
        })
        
        insights['anomalies'].extend(anomalies)
        insights['key_shifts'].extend(shifts)
    
    # Overall assessment
    if insights['series_analysis']:
        insights['overall_trends'] = summarize_trends(insights['series_analysis'])
    
    return insights

def calculate_trend(arr: np.ndarray) -> str:
    """Calculate overall trend direction"""
    if len(arr) < 2:
        return "insufficient_data"
    
    # Linear regression slope
    x = np.arange(len(arr))
    slope = np.polyfit(x, arr, 1)[0]
    
    # Percentage change
    pct_change = ((arr[-1] - arr[0]) / arr[0] * 100) if arr[0] != 0 else 0
    
    if abs(pct_change) < 2:
        return "stable"
    elif slope > 0:
        if pct_change > 20:
            return "strong_upward"
        else:
            return "moderate_upward"
    else:
        if pct_change < -20:
            return "strong_downward"
        else:
            return "moderate_downward"

def calculate_volatility(arr: np.ndarray) -> str:
    """Calculate volatility level"""
    if len(arr) < 2:
        return "unknown"
    
    # Coefficient of variation
    cv = (np.std(arr) / np.mean(arr) * 100) if np.mean(arr) != 0 else 0
    
    if cv < 5:
        return "low"
    elif cv < 15:
        return "moderate"
    else:
        return "high"

def calculate_growth_rates(arr: np.ndarray) -> List[float]:
    """Calculate period-over-period growth rates"""
    if len(arr) < 2:
        return []
    
    rates = []
    for i in range(1, len(arr)):
        if arr[i-1] != 0:
            rate = ((arr[i] - arr[i-1]) / arr[i-1] * 100)
            rates.append(rate)
    
    return rates

def detect_anomalies(arr: np.ndarray, dates: List, series_name: str) -> List[Dict]:
    """Detect statistical outliers"""
    if len(arr) < 5:
        return []
    
    mean = np.mean(arr)
    std = np.std(arr)
    anomalies = []
    
    for i, val in enumerate(arr):
        z_score = abs((val - mean) / std) if std > 0 else 0
        if z_score > 2.5:  # Beyond 2.5 standard deviations
            anomalies.append({
                'series': series_name,
                'index': i,
                'date': dates[i] if i < len(dates) else i,
                'value': round(val, 2),
                'z_score': round(z_score, 2),
                'deviation': round(((val - mean) / mean * 100) if mean != 0 else 0, 2)
            })
    
    return anomalies

def detect_shifts(arr: np.ndarray, dates: List, series_name: str) -> List[Dict]:
    """Detect significant trend changes"""
    if len(arr) < 10:
        return []
    
    shifts = []
    window = min(5, len(arr) // 3)
    
    for i in range(window, len(arr) - window):
        # Compare slopes before and after
        before = arr[i-window:i]
        after = arr[i:i+window]
        
        slope_before = np.polyfit(range(len(before)), before, 1)[0]
        slope_after = np.polyfit(range(len(after)), after, 1)[0]
        
        # Detect significant slope change
        if abs(slope_after - slope_before) > np.std(arr) * 0.5:
            shifts.append({
                'series': series_name,
                'index': i,
                'date': dates[i] if i < len(dates) else i,
                'value': round(arr[i], 2),
                'slope_change': round(slope_after - slope_before, 2),
                'type': 'acceleration' if slope_after > slope_before else 'deceleration'
            })
    
    # Limit to top 3 most significant shifts
    shifts.sort(key=lambda x: abs(x['slope_change']), reverse=True)
    return shifts[:3]

def summarize_trends(series_analysis: List[Dict]) -> List[str]:
    """Generate high-level trend summary"""
    trends = []
    
    # Overall direction
    upward = sum(1 for s in series_analysis if 'upward' in s['trend'])
    downward = sum(1 for s in series_analysis if 'downward' in s['trend'])
    
    if upward > downward:
        trends.append(f"Predominantly upward trends across {upward}/{len(series_analysis)} series")
    elif downward > upward:
        trends.append(f"Predominantly downward trends across {downward}/{len(series_analysis)} series")
    else:
        trends.append("Mixed directional trends across series")
    
    # Volatility
    high_vol = sum(1 for s in series_analysis if s['volatility'] == 'high')
    if high_vol > 0:
        trends.append(f"High volatility detected in {high_vol} series")
    
    return trends
