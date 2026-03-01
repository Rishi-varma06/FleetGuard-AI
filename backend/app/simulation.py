from datetime import datetime, timedelta
import random

def generate_vehicle_data(fleet_size=3, risk_distribution=(0.34, 0.33, 0.33)):
    num_records = 100
    base_time = datetime.utcnow()

    def generate_timestamps():
        return [
            (base_time - timedelta(minutes=(num_records - i) * 5)).isoformat() + "Z"
            for i in range(num_records)
        ]

    # =========================
    # 1️⃣ HEALTHY VEHICLE
    # =========================
    def healthy_vehicle(vid):
        timestamps = generate_timestamps()
        records = []
        mileage = 50000 + random.randint(1000, 10000)

        for i in range(num_records):
            records.append({
                "vehicle_id": vid,
                "timestamp": timestamps[i],
                "engine_temp": 88 + random.uniform(-1, 1),
                "rpm": 2200 + random.randint(-10, 10),
                "oil_pressure": 45,
                "brake_wear": 30,
                "battery_voltage": 12.8,
                "vibration_index": 2 + random.uniform(-0.1, 0.1),
                "mileage": mileage + i * 2
            })
        return records

    # =========================
    # 2️⃣ DEGRADING VEHICLE
    # =========================
    def degrading_vehicle(vid):
        timestamps = generate_timestamps()
        records = []
        mileage = 80000 + random.randint(1000, 10000)

        for i in range(num_records):
            if i in [20, 40, 60, 80, 95]:
                engine_temp = 120 
            else:
                engine_temp = 88 + (i * 0.2) + random.uniform(-1, 1)

            records.append({
                "vehicle_id": vid,
                "timestamp": timestamps[i],
                "engine_temp": engine_temp,
                "rpm": 2200 + (i * 5),
                "oil_pressure": 45 - (i * 0.15),
                "brake_wear": 40 + (i * 0.4),
                "battery_voltage": 12.8 - (i * 0.01),
                "vibration_index": 2 + (i * 0.05),
                "mileage": mileage + i * 3
            })
        return records

    # =========================
    # 3️⃣ CRITICAL VEHICLE
    # =========================
    def critical_vehicle(vid):
        timestamps = generate_timestamps()
        records = []
        mileage = 120000 + random.randint(1000, 10000)

        for i in range(num_records):
            if i % 5 == 0:
                engine_temp = 135
            else:
                engine_temp = 112 + random.uniform(-2, 2)

            records.append({
                "vehicle_id": vid,
                "timestamp": timestamps[i],
                "engine_temp": engine_temp,
                "rpm": 3000 + random.randint(-50, 50),
                "oil_pressure": 18,
                "brake_wear": 85,
                "battery_voltage": 11.2,
                "vibration_index": 7 + random.uniform(0, 1),
                "mileage": mileage + i * 5
            })
        return records

    fleet = {}
    
    # Calculate counts
    h_count = int(fleet_size * risk_distribution[0])
    d_count = int(fleet_size * risk_distribution[1])
    c_count = fleet_size - h_count - d_count
    
    v_idx = 1
    
    for _ in range(h_count):
        vid = f"V{v_idx:03d}"
        fleet[vid] = healthy_vehicle(vid)
        v_idx += 1
        
    for _ in range(d_count):
        vid = f"V{v_idx:03d}"
        fleet[vid] = degrading_vehicle(vid)
        v_idx += 1
        
    for _ in range(c_count):
        vid = f"V{v_idx:03d}"
        fleet[vid] = critical_vehicle(vid)
        v_idx += 1

    return fleet

if __name__ == "__main__":
    data = generate_vehicle_data(10)
    print("Generated vehicles:", list(data.keys()))