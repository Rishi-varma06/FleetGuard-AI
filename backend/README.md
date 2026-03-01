# FleetGuard Backend

FleetGuard is a predictive maintenance and fleet management platform. The backend provides APIs and core logic for vehicle health monitoring, risk assessment, and anomaly detection.

## Project Structure

- `app/main.py`: Main application entry point (FastAPI).
- `app/models.py`: Data models and database schemas.
- `app/routes.py`: API route endpoints.
- `app/health.py`: Vehicle health monitoring and scoring logic.
- `app/risk.py`: Risk assessment models.
- `app/anamoly.py`: Anomaly detection algorithms for telemetry data.
- `app/simulation.py`: Telemetry data simulation for testing.

## Setup Instructions

1. **Create a virtual environment:**
   ```bash
   python -m venv venv
   ```

2. **Activate the virtual environment:**
   - **Windows:**
     ```bash
     venv\Scripts\activate
     ```
   - **Linux/Mac:**
     ```bash
     source venv/bin/activate
     ```

3. **Install the dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Run the development server:**
   ```bash
   uvicorn app.main:app --reload
   ```

The API documentation will be accessible at `http://127.0.0.1:8000/docs` once the server is running.
