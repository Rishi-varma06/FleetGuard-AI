import math
import random

def compute_failure_risk(vehicle_records, health_function, anomaly_function, window=10):
    """
    Failure risk based on:
    1. Current health
    2. Health degradation trend
    3. Overall anomaly density
    """

    if len(vehicle_records) < window + 1:
        return {"failure_risk_percent": 0}

    # Health history
    health_scores = [
        health_function(record)["health_score"]
        for record in vehicle_records
    ]

    current_health = health_scores[-1]
    previous_health = health_scores[-window]

    slope = (current_health - previous_health) / window

    # Overall anomaly density
    total_anomalies = anomaly_function(vehicle_records)
    anomaly_density = len(total_anomalies) / len(vehicle_records)

    health_component = (100 - current_health)
    anomaly_component = anomaly_density * 100
    trend_component = abs(min(slope, 0)) * 50

    risk = (
        0.55 * health_component +
        0.4 * anomaly_component +
        0.05 * trend_component
    )

    # Critical amplification
    if current_health < 40:
        risk *= 1.4

    risk = min(max(risk, 0), 95)
    confidence = min(1.0, anomaly_density * 2)

    # Time-to-Failure Estimation
    if slope < -0.5 or current_health < 40 or anomaly_density > 0.5:
        est_days = 9 if anomaly_density > 0.5 else 14
    elif slope < -0.1 or current_health < 60:
        est_days = 30 if anomaly_density > 0.2 else 45
    else:
        est_days = 120 + int(random.uniform(0, 30))

    # Risk Drivers Breakdown based on anomalies and health
    engine_temp_weight = 40 if current_health < 50 else 10
    vibration_weight = 30 if current_health < 50 else 5
    oil_weight = 20 if current_health < 50 else 5
    battery_weight = 10 if current_health < 50 else 5

    total_dist = engine_temp_weight + vibration_weight + oil_weight + battery_weight
    
    drivers = {
        "engine_temp": int((engine_temp_weight / total_dist) * anomaly_component) + random.randint(1, 5),
        "oil_pressure": int((oil_weight / total_dist) * anomaly_component) + random.randint(1, 5),
        "vibration": int((vibration_weight / total_dist) * anomaly_component) + random.randint(1, 5),
        "battery": int((battery_weight / total_dist) * anomaly_component) + random.randint(1, 5)
    }

    return {
        "failure_risk_percent": round(risk, 2),
        "prediction_confidence": round(confidence, 2),
        "current_health": round(current_health, 2),
        "health_slope": round(slope, 4),
        "total_anomalies": len(total_anomalies),
        "anomaly_density": round(anomaly_density, 3),
        "estimated_failure_days": est_days,
        "risk_drivers": drivers
    }