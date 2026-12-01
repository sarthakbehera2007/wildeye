from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import get_db
from app.schemas.entities import AnalyticsOverviewOut
from app.services.analytics_service import analytics_service

router = APIRouter(prefix="/analytics", tags=["Analytics"])

@router.get("/overview", response_model=AnalyticsOverviewOut)
async def get_analytics_overview(db: AsyncSession = Depends(get_db)):
    return await analytics_service.get_overview(db)
