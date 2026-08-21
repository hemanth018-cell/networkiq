import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database.database import Base, engine, SessionLocal
from app.api.endpoints import router as api_router, seed_db_from_active as seed_db_from_csv

app = FastAPI(
    title="NetworkIQ - AI-Powered Multi-Agent Inventory Optimization Platform",
    description="Enterprise Supply Chain Control Tower for Modern Indian Retail Networks",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_event():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_db_from_csv(db)
    finally:
        db.close()

app.include_router(api_router, prefix="/api")

@app.get("/")
def root():
    return {
        "platform": "NetworkIQ",
        "status": "ONLINE",
        "docs": "/docs",
        "health": "/api/health"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
