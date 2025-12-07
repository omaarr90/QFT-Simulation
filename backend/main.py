from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from quantum import simulate_period_finding

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class SimulationRequest(BaseModel):
    a: int
    N: int = 15
    n_qubits: int = None # Optional now, will be auto-calculated

@app.get("/")
def read_root():
    return {"Hello": "Quantum World"}

@app.post("/simulate")
def simulate(req: SimulationRequest):
    try:
        # Validate constraint
        if req.N > 64:
             return {"status": "error", "message": "N must be <= 64 for this web demo (scalability)."}
        
        counts = simulate_period_finding(req.a, req.N, req.n_qubits)
        return {"status": "success", "counts": counts}
    except Exception as e:
        return {"status": "error", "message": str(e)}
