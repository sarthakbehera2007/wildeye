from datetime import datetime
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import get_db
from app.models.entities import ContactSubmission, AuditLog
from app.schemas.entities import ContactCreate, ContactOut
from app.core.deps import get_current_user
from app.models.entities import User

router = APIRouter(prefix="/contact", tags=["Contact Inquiries"])

@router.post("", response_model=ContactOut, status_code=status.HTTP_201_CREATED)
async def submit_contact_form(payload: ContactCreate, db: AsyncSession = Depends(get_db)):
    # Server-side validation
    name_clean = payload.name.strip()
    email_clean = payload.email.strip().lower()
    msg_clean = payload.message.strip()

    if not name_clean:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Name is required.")
    if "@" not in email_clean or "." not in email_clean:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Please enter a valid email address.")
    if len(msg_clean) < 10:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Message must be at least 10 characters long.")

    submission = ContactSubmission(
        name=name_clean,
        email=email_clean,
        organization=payload.organization.strip() if payload.organization else None,
        inquiry_type=payload.inquiry_type.strip(),
        message=msg_clean,
        consent=payload.consent,
        status="New",
        created_at=datetime.utcnow()
    )
    db.add(submission)
    await db.commit()
    await db.refresh(submission)

    return ContactOut.model_validate(submission)

@router.get("", response_model=List[ContactOut])
async def list_contact_submissions(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(ContactSubmission).order_by(ContactSubmission.id.desc())
    res = await db.execute(stmt)
    return [ContactOut.model_validate(c) for c in res.scalars().all()]
