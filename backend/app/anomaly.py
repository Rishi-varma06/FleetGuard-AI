import numpy as np


def detect_anomalies(vehicle_records: list) -> list:

    if not vehicle_records:
        return []

    anomalies = []
    sensors = [
        "engine_temp",
        "oil_pressure",
        "vibration_index",
        "battery_voltage"
    ]

    vehicle_id = vehicle_records[0].get("vehicle_id", "UNKNOWN")
    seen = set()

    for sensor in sensors:
        values = np.array([
            r[sensor] for r in vehicle_records
            if sensor in r and r[sensor] is not None
        ])

        if len(values) == 0:
            continue

        mean = np.mean(values)
        std = np.std(values)

        for record in vehicle_records:
            val = record.get(sensor)
            if val is None:
                continue

            timestamp = record.get("timestamp")
            key = (timestamp, sensor)

            # Statistical anomaly
            if std > 0:
                z = (val - mean) / std
                if abs(z) > 2.5 and key not in seen:
                    anomalies.append({
                        "vehicle_id": vehicle_id,
                        "timestamp": timestamp,
                        "sensor": sensor,
                        "value": val,
                        "z_score": round(float(z), 2),
                        "type": "statistical"
                    })
                    seen.add(key)

            # Threshold anomaly
            threshold_violation = False

            if sensor == "engine_temp" and val >= 120:
                threshold_violation = True
            if sensor == "vibration_index" and val >= 10:
                threshold_violation = True
            if sensor == "oil_pressure" and val <= 15:
                threshold_violation = True
            if sensor == "battery_voltage" and val <= 11.0:
                threshold_violation = True

            if threshold_violation and key not in seen:
                anomalies.append({
                    "vehicle_id": vehicle_id,
                    "timestamp": timestamp,
                    "sensor": sensor,
                    "value": val,
                    "z_score": "threshold",
                    "type": "safety"
                })
                seen.add(key)

    return anomalies