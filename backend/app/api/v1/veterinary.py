from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import get_db
from app.schemas.entities import VeterinaryCaseOut, VeterinaryCaseCreate, VeterinaryCaseUpdate
from app.services.veterinary_service import veterinary_service

router = APIRouter(prefix="/veterinary", tags=["Veterinary Response"])

@router.get("/cases", response_model=List[VeterinaryCaseOut])
async def list_cases(db: AsyncSession = Depends(get_db)):
    return await veterinary_service.get_all_cases(db)

@router.post("/cases", response_model=VeterinaryCaseOut, status_code=status.HTTP_201_CREATED)
async def create_case(payload: VeterinaryCaseCreate, db: AsyncSession = Depends(get_db)):
    return await veterinary_service.create_case(db, data=payload)

@router.get("/cases/{case_id}", response_model=VeterinaryCaseOut)
async def get_case(case_id: int, db: AsyncSession = Depends(get_db)):
    case = await veterinary_service.get_case(db, case_id)
    if not case:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Veterinary case {case_id} not found")
    return case

@router.patch("/cases/{case_id}", response_model=VeterinaryCaseOut)
async def update_case(case_id: int, payload: VeterinaryCaseUpdate, db: AsyncSession = Depends(get_db)):
    try:
        return await veterinary_service.update_case(db, case_id=case_id, data=payload)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
