import time
from datetime import datetime
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from app.core.config import settings
from app.db.session import get_db
from app.websocket.manager import ws_manager
from app.schemas.entities import SystemHealthOut

router = APIRouter(tags=["Health"])

START_TIME = time.time()

@router.get("/health", response_model=SystemHealthOut)
async def get_system_health(db: AsyncSession = Depends(get_db)):
    db_connected = False
    try:
        await db.execute(text("SELECT 1"))
        db_connected = True
    except Exception:
        db_connected = False

    return SystemHealthOut(
        status="operational" if db_connected else "degraded",
        version=settings.VERSION,
        demo_mode=settings.DEMO_MODE,
        database_connected=db_connected,
        websocket_active_clients=len(ws_manager.active_connections),
        uptime_seconds=round(time.time() - START_TIME, 1),
        timestamp=datetime.utcnow()
    )
