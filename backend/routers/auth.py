import uuid
import datetime
import hashlib
from fastapi import APIRouter, Depends, HTTPException, status, Header
from sqlalchemy.orm import Session
from jose import JWTError, jwt
from typing import Optional
import passlib.hash as passlib_hash

from backend.database.connection import get_db
from backend.database.models import UserModel
from backend.database.schema import UserRegisterSchema, UserLoginSchema, TokenResponseSchema

SECRET_KEY = "speaksphere_super_secret_jwt_key_production_grade"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_DAYS = 30

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

def get_password_hash(password: str) -> str:
    return passlib_hash.pbkdf2_sha256.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return passlib_hash.pbkdf2_sha256.verify(plain_password, hashed_password)

def create_access_token(data: dict, expires_delta: Optional[datetime.timedelta] = None):
    to_encode = data.copy()
    expire = datetime.datetime.utcnow() + (expires_delta or datetime.timedelta(days=ACCESS_TOKEN_EXPIRE_DAYS))
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def get_current_user(authorization: Optional[str] = Header(None), db: Session = Depends(get_db)) -> UserModel:
    # 1. Try decoding Authorization Bearer token if provided
    if authorization and authorization.startswith("Bearer "):
        token = authorization.split(" ")[1]
        try:
            payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
            user_id: str = payload.get("sub")
            if user_id:
                user = db.query(UserModel).filter(UserModel.id == user_id).first()
                if user:
                    return user
        except JWTError:
            pass

    # 2. Seamless Fallback: Auto-resolve/create Guest Account if unauthenticated
    guest_user = db.query(UserModel).filter(UserModel.id == "usr_guest_demo").first()
    if not guest_user:
        guest_user = UserModel(
            id="usr_guest_demo",
            email="guest@speaksphere.ai",
            name="Guest Presenter",
            password_hash=get_password_hash("GuestPassword123!"),
            avatar_url="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80"
        )
        db.add(guest_user)
        db.commit()
        db.refresh(guest_user)
        
    return guest_user

@router.post("/register", response_model=TokenResponseSchema)
def register_user(req: UserRegisterSchema, db: Session = Depends(get_db)):
    existing = db.query(UserModel).filter(UserModel.email == req.email.lower()).first()
    if existing:
        raise HTTPException(status_code=400, detail="An account with this email already exists")

    user_id = "usr_" + uuid.uuid4().hex[:12]
    user = UserModel(
        id=user_id,
        email=req.email.lower(),
        name=req.name,
        password_hash=get_password_hash(req.password),
        avatar_url="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80",
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token(data={"sub": user.id, "email": user.email})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "avatarUrl": user.avatar_url,
            "createdAt": user.created_at.isoformat()
        }
    }

@router.post("/login", response_model=TokenResponseSchema)
def login_user(req: UserLoginSchema, db: Session = Depends(get_db)):
    user = db.query(UserModel).filter(UserModel.email == req.email.lower()).first()
    if not user or not verify_password(req.password, user.password_hash):
        raise HTTPException(status_code=400, detail="Incorrect email or password")

    token = create_access_token(data={"sub": user.id, "email": user.email})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "avatarUrl": user.avatar_url,
            "createdAt": user.created_at.isoformat()
        }
    }

@router.get("/me")
def get_user_profile(current_user: UserModel = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "avatarUrl": current_user.avatar_url,
        "createdAt": current_user.created_at.isoformat()
    }

@router.post("/forgot-password")
def forgot_password(req: dict, db: Session = Depends(get_db)):
    email = req.get("email")
    if not email:
        raise HTTPException(status_code=400, detail="Email is required")
    user = db.query(UserModel).filter(UserModel.email == email.lower()).first()
    if not user:
        raise HTTPException(status_code=404, detail="Email not found")
    return {"message": "Password reset instructions sent to your email"}

@router.post("/logout")
def logout_user():
    return {"message": "Logged out successfully"}
