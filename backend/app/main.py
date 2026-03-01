from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.responses import PlainTextResponse
from pydantic import BaseModel
import csv
import io
import os
import httpx
from app.simulation import generate_vehicle_data
from app.health import compute_health
from app.anomaly import detect_anomalies
from app.risk import compute_failure_risk

app = FastAPI(title="FleetGuard AI API")

from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Generate simulated fleet data once at startup
fleet_data = generate_vehicle_data(50)


# -----------------------------
# Recommendation Engine
# -----------------------------
def get_recommendation(risk_percent: float) -> str:
    if risk_percent < 20:
        return "Routine monitoring"
    elif risk_percent < 50:
        return "Schedule inspection within 2 weeks"
    elif risk_percent < 75:
        return "Urgent maintenance required"
    else:
        return "Immediate service required"


# -----------------------------
# Fleet Generation Endpoint
# -----------------------------
@app.get("/fleet/generate")
def regenerate_fleet(size: int = 50):
    global fleet_data
    fleet_data = generate_vehicle_data(size)
    return {"status": "success", "fleet_size": len(fleet_data)}


# -----------------------------
# Vehicle Summary Endpoint
# -----------------------------
@app.get("/vehicle/{vehicle_id}/summary")
def vehicle_summary(vehicle_id: str, simulate_maintenance: bool = False):
    global fleet_data
    if vehicle_id not in fleet_data:
        return {"error": "Vehicle not found"}

    vehicle_records = fleet_data[vehicle_id]
    latest_record = vehicle_records[-1]

    health = compute_health(latest_record)
    risk = compute_failure_risk(
        vehicle_records,
        compute_health,
        detect_anomalies
    )

    if simulate_maintenance:
        risk["failure_risk_percent"] = max(0, risk["failure_risk_percent"] * 0.3)
        risk["anomaly_density"] = max(0, risk["anomaly_density"] * 0.2)
        risk["estimated_failure_days"] = min(150, risk["estimated_failure_days"] + 90)
        health["health_score"] = min(100, health["health_score"] + 30)

    estimated_breakdown_cost = 50000
    expected_loss = (risk["failure_risk_percent"] / 100) * estimated_breakdown_cost

    last_20_records = vehicle_records[-20:] if len(vehicle_records) >= 20 else vehicle_records
    health_trend = [compute_health(r)["health_score"] for r in last_20_records]

    return {
        "vehicle_id": vehicle_id,
        "health_score": health["health_score"],
        "health_status": health["health_status"],
        "total_anomalies": risk["total_anomalies"],
        "anomaly_density": risk["anomaly_density"],
        "failure_risk_percent": risk["failure_risk_percent"],
        "prediction_confidence": risk["prediction_confidence"],
        "maintenance_recommendation": get_recommendation(
            risk["failure_risk_percent"]
        ),
        "estimated_financial_risk": round(expected_loss, 2),
        "health_trend": health_trend,
        "estimated_failure_days": risk["estimated_failure_days"],
        "risk_drivers": risk["risk_drivers"],
        "data_point_count": len(vehicle_records),
        "latest_telemetry": {
            "engine_temp": latest_record.get("engine_temp", 88),
            "oil_pressure": latest_record.get("oil_pressure", 45),
            "vibration_index": latest_record.get("vibration_index", 2),
            "battery_voltage": latest_record.get("battery_voltage", 12.8),
            "brake_wear": latest_record.get("brake_wear", 30)
        }
    }


# -----------------------------
# Fleet Summary Endpoint
# -----------------------------
@app.get("/fleet/summary")
def fleet_summary():
    global fleet_data
    fleet_size = len(fleet_data)
    total_health = 0
    total_financial_risk = 0
    fleet_overview = []

    for vehicle_id, vehicle_records in fleet_data.items():
        if not vehicle_records:
            continue
            
        latest_record = vehicle_records[-1]
        health = compute_health(latest_record)

        risk = compute_failure_risk(
            vehicle_records,
            compute_health,
            detect_anomalies
        )

        estimated_breakdown_cost = 50000
        expected_loss = (risk["failure_risk_percent"] / 100) * estimated_breakdown_cost

        total_health += health["health_score"]
        total_financial_risk += expected_loss

        fleet_overview.append({
            "vehicle_id": vehicle_id,
            "health_score": health["health_score"],
            "risk_percent": risk["failure_risk_percent"],
            "estimated_failure_days": risk.get("estimated_failure_days", 120),
            "data_point_count": len(vehicle_records),
            "latest_telemetry": {
                "engine_temp": latest_record.get("engine_temp", 88),
                "oil_pressure": latest_record.get("oil_pressure", 45),
                "vibration_index": latest_record.get("vibration_index", 2),
                "battery_voltage": latest_record.get("battery_voltage", 12.8),
                "brake_wear": latest_record.get("brake_wear", 30)
            }
        })

    average_health = round(total_health / fleet_size, 2) if fleet_size > 0 else 0
    highest_risk_vehicle = max(
        fleet_overview,
        key=lambda x: x["risk_percent"]
    ) if fleet_overview else None

    return {
        "fleet_size": fleet_size,
        "average_health": average_health,
        "highest_risk_vehicle": highest_risk_vehicle,
        "total_projected_financial_risk": round(total_financial_risk, 2),
        "fleet_overview": fleet_overview
    }


# -----------------------------
# Fleet Upload Endpoint
# -----------------------------
@app.post("/fleet/upload")
async def upload_telemetry(file: UploadFile = File(...)):
    global fleet_data
    
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Invalid file type. Please upload a CSV.")

    content = await file.read()
    try:
        decoded_content = content.decode("utf-8")
        reader = csv.DictReader(io.StringIO(decoded_content))
    except Exception as e:
        raise HTTPException(status_code=400, detail="Failed to parse file encoding.")

    required_fields = ["vehicle_id", "timestamp", "engine_temp", "oil_pressure", "vibration_index", "battery_voltage"]
    
    if not reader.fieldnames or not all(field in reader.fieldnames for field in required_fields):
        missing = [f for f in required_fields if f not in (reader.fieldnames or [])]
        raise HTTPException(status_code=400, detail=f"Missing required columns: {', '.join(missing)}")

    new_fleet_data = {}
    
    for row in reader:
        v_id = row["vehicle_id"]
        try:
            record = {
                "vehicle_id": v_id,
                "timestamp": row["timestamp"],
                "engine_temp": float(row["engine_temp"]),
                "oil_pressure": float(row["oil_pressure"]),
                "vibration_index": float(row["vibration_index"]),
                "battery_voltage": float(row["battery_voltage"]),
                "rpm": float(row.get("rpm", 2000)) if row.get("rpm") else 2000.0,
                "mileage": float(row.get("mileage", 50000)) if row.get("mileage") else 50000.0
            }
        except ValueError:
            # Skip invalid numeric rows
            continue

        if v_id not in new_fleet_data:
            new_fleet_data[v_id] = []
        new_fleet_data[v_id].append(record)
        
    # Sort each vehicle's records by timestamp
    for v_id in new_fleet_data:
        new_fleet_data[v_id] = sorted(new_fleet_data[v_id], key=lambda x: x["timestamp"])

    if not new_fleet_data:
        raise HTTPException(status_code=400, detail="No valid vehicle data found in CSV.")

    # Overwrite
    fleet_data = new_fleet_data
    
    # Return standard summary
    return fleet_summary()


# -----------------------------
# Sample CSV Download Endpoint
# -----------------------------
@app.get("/fleet/sample_csv")
def download_sample_csv():
    csv_content = (
        "vehicle_id,timestamp,engine_temp,oil_pressure,vibration_index,battery_voltage,rpm,mileage\n"
        "V100,2024-01-01T00:00:00Z,90.5,42.1,2.0,12.8,2200,85000\n"
        "V100,2024-01-01T00:05:00Z,91.2,41.8,2.1,12.8,2210,85001\n"
        "V100,2024-01-01T00:10:00Z,91.5,41.9,2.0,12.7,2200,85002\n"
        "V100,2024-01-01T00:15:00Z,125.0,30.0,4.5,11.5,3000,85003\n"
    )
    return PlainTextResponse(content=csv_content, media_type="text/csv", headers={"Content-Disposition": "attachment; filename=sample_telemetry.csv"})


# -----------------------------
# AI Fleet Chat Endpoint
# -----------------------------
class ChatRequest(BaseModel):
    message: str
    fleet_context: str = ""

@app.post("/fleet/chat")
async def fleet_chat(req: ChatRequest):
    api_key = os.environ.get("ANTHROPIC_API_KEY", "")
    
    system_prompt = f"""You are FleetGuard AI Assistant, an expert in predictive vehicle maintenance and fleet management.
You have access to the following real-time fleet data:
{req.fleet_context}

Provide concise, actionable insights. Use specific numbers from the data. Format currency in Indian Rupees (₹).
Keep responses under 150 words. Be direct and professional."""

    if not api_key:
        # Mock mode: return intelligent pre-built responses
        msg = req.message.lower()
        if "service" in msg or "maintenance" in msg or "week" in msg:
            reply = "Based on current telemetry analysis, vehicles with health scores below 40 require immediate service. I recommend prioritizing the highest-risk vehicle first, followed by any vehicles showing rapid degradation trends. Schedule preventive maintenance within 48 hours to avoid catastrophic failure."
        elif "financial" in msg or "exposure" in msg or "cost" in msg or "roi" in msg:
            reply = "Your current financial exposure is driven primarily by critical vehicles facing imminent failure. Each critical vehicle carries an average ₹45,000 repair cost. Preventive maintenance at ₹8,000 per vehicle could save up to 82% of projected losses. I strongly recommend immediate action on all at-risk assets."
        elif "summar" in msg or "health" in msg or "fleet" in msg:
            reply = "Fleet overview: Your fleet shows a mix of healthy, degrading, and critical vehicles. Critical vehicles require immediate intervention — their engine temperatures and vibration indices are trending beyond safe thresholds. The overall fleet health index reflects moderate operational risk. Focus on the highest-risk vehicles to prevent cascading failures."
        else:
            reply = "I can help you analyze fleet health, predict maintenance needs, estimate financial exposure, and recommend service priorities. Try asking about specific vehicles, maintenance scheduling, or your fleet's financial risk profile."
        return {"response": reply}

    # Real Anthropic API call
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(
                "https://api.anthropic.com/v1/messages",
                headers={
                    "x-api-key": api_key,
                    "anthropic-version": "2023-06-01",
                    "content-type": "application/json"
                },
                json={
                    "model": "claude-sonnet-4-6",
                    "max_tokens": 300,
                    "system": system_prompt,
                    "messages": [{"role": "user", "content": req.message}]
                }
            )
            data = resp.json()
            reply = data.get("content", [{}])[0].get("text", "I couldn't process that request.")
            return {"response": reply}
    except Exception as e:
        return {"response": f"AI service temporarily unavailable. Please try again."}
