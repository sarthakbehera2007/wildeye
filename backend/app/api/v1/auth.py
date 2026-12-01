import json
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import get_db
from app.models.entities import User, AuditLog
from app.schemas.entities import UserCreate, UserLogin, UserOut, TokenResponse
from app.core.security import hash_password, verify_password, create_access_token
from app.core.deps import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(payload: UserCreate, db: AsyncSession = Depends(get_db)):
    normalized_email = payload.email.strip().lower()

    if len(payload.password) < 6:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password must be at least 6 characters long."
        )

    # Check existing user
    stmt = select(User).where(User.email == normalized_email)
    res = await db.execute(stmt)
    if res.scalars().first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists."
        )

    # Security check: Do not allow public self-registration as Administrator
    role = "Operator"
    if payload.role and payload.role.strip() in ["Viewer", "Operator"]:
        role = payload.role.strip()

    user = User(
        full_name=payload.full_name.strip(),
        email=normalized_email,
        password_hash=hash_password(payload.password),
        role=role,
        is_active=True,
        created_at=datetime.utcnow(),
        last_login=datetime.utcnow()
    )
    db.add(user)
    await db.flush()

    audit = AuditLog(
        entity_type="User",
        entity_id=str(user.id),
        action="USER_REGISTER",
        operator=user.email,
        details_json=json.dumps({"email": user.email, "role": user.role})
    )
    db.add(audit)
    await db.commit()
    await db.refresh(user)

    token = create_access_token({"sub": str(user.id), "email": user.email, "role": user.role})

    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user=UserOut.model_validate(user)
    )

@router.post("/login", response_model=TokenResponse)
async def login(payload: UserLogin, db: AsyncSession = Depends(get_db)):
    normalized_email = payload.email.strip().lower()

    stmt = select(User).where(User.email == normalized_email)
    res = await db.execute(stmt)
    user = res.scalars().first()

    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password."
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is currently inactive. Contact system administrator."
        )

    user.last_login = datetime.utcnow()
    audit = AuditLog(
        entity_type="User",
        entity_id=str(user.id),
        action="USER_LOGIN",
        operator=user.email,
        details_json=json.dumps({"email": user.email, "status": "Success"})
    )
    db.add(audit)
    await db.commit()
    await db.refresh(user)

    token = create_access_token({"sub": str(user.id), "email": user.email, "role": user.role})

    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user=UserOut.model_validate(user)
    )

@router.post("/logout")
async def logout(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    audit = AuditLog(
        entity_type="User",
        entity_id=str(current_user.id),
        action="USER_LOGOUT",
        operator=current_user.email,
        details_json=json.dumps({"email": current_user.email})
    )
    db.add(audit)
    await db.commit()
    return {"status": "success", "message": "Successfully logged out of session"}

@router.get("/me", response_model=UserOut)
async def get_my_profile(current_user: User = Depends(get_current_user)):
    return UserOut.model_validate(current_user)
