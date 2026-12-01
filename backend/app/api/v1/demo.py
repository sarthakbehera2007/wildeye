from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import delete
from app.db.session import get_db
from app.db.seed_data import seed_database
from app.models.entities import (
    Device,
    TelemetryRecord,
    WildlifeDetection,
    Incident,
    IncidentEvidence,
    Mission,
    MissionEvent,
    VeterinaryCase,
    AuditLog
)
from app.websocket.manager import ws_manager

router = APIRouter(prefix="/demo", tags=["Demo Mode Management"])

@router.post("/reset")
async def reset_demo_data(db: AsyncSession = Depends(get_db)):
    """
    Clears current tables and re-seeds deterministic initial demo dataset.
    """
    await db.execute(delete(MissionEvent))
    await db.execute(delete(Mission))
    await db.execute(delete(IncidentEvidence))
    await db.execute(delete(VeterinaryCase))
    await db.execute(delete(Incident))
    await db.execute(delete(WildlifeDetection))
    await db.execute(delete(TelemetryRecord))
    await db.execute(delete(Device))
    await db.execute(delete(AuditLog))
    await db.commit()

    # Re-seed
    await seed_database(db)

    # Broadcast reset
    await ws_manager.broadcast("demo.reset", {
        "message": "Demo data successfully restored to factory baseline",
        "is_simulated": True
    })

    return {"status": "success", "message": "Demo dataset re-initialized successfully"}
