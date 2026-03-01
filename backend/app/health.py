def compute_health(record: dict) -> dict:
    """
    Compute health score using weighted subsystem scoring model.
    Returns:
        {
            "health_score": float,
            "health_status": str
        }
    """

    # Extract values
    temp = record.get("engine_temp", 88)
    oil = record.get("oil_pressure", 45)
    brakes = record.get("brake_wear", 30)
    battery = record.get("battery_voltage", 12.8)
    vib = record.get("vibration_index", 2)
    mileage = record.get("mileage", 50000)

    # -----------------------------
    # Subsystem Normalization (0–100)
    # -----------------------------

    # Engine Temperature Score
    if temp <= 95:
        engine_score = 100
    elif temp <= 120:
        engine_score = max(0, 100 - (temp - 95) * 4)
    else:
        engine_score = 0

    # Brake Score
    brake_score = max(0, 100 - brakes)

    # Battery Score
    if 12.5 <= battery <= 13.5:
        battery_score = 100
    elif 11.5 <= battery < 12.5:
        battery_score = 60
    else:
        battery_score = 20

    # Oil Pressure Score
    if 20 <= oil <= 60:
        oil_score = 100
    else:
        oil_score = 40

    # Vibration Score
    if vib <= 4:
        vibration_score = 100
    elif vib <= 10:
        vibration_score = max(0, 100 - (vib - 4) * 15)
    else:
        vibration_score = 0

    # Mileage Factor
    mileage_score = 100
    mileage_penalty = 10 if mileage > 100000 else 0

    # -----------------------------
    # Weighted Aggregation
    # -----------------------------
    health = (
        0.25 * engine_score +
        0.20 * brake_score +
        0.15 * battery_score +
        0.15 * oil_score +
        0.15 * vibration_score +
        0.10 * mileage_score
    )

    health -= mileage_penalty

    health = max(0, min(100, health))

    # -----------------------------
    # Classification
    # -----------------------------
    if health >= 80:
        status = "Healthy"
    elif health >= 60:
        status = "Needs Attention"
    elif health >= 40:
        status = "At Risk"
    else:
        status = "Critical"

    return {
        "health_score": round(health, 2),
        "health_status": status
    }