import os
import json
from typing import List
from dotenv import load_dotenv

# Load environment variables from .env file if present
load_dotenv()

class Settings:
    PROJECT_NAME: str = os.getenv("PROJECT_NAME", "WildEye — Intelligent Wildlife Monitoring & Protection System")
    TAGLINE: str = os.getenv("TAGLINE", "Detect. Protect. Coexist.")
    VERSION: str = "1.0.0-stage2"
    API_V1_STR: str = os.getenv("API_V1_PREFIX", "/api/v1")
    
    # Host & Port
    HOST: str = os.getenv("HOST", "0.0.0.0")
    PORT: int = int(os.getenv("PORT", "8000"))
    
    # Demo Mode
    DEMO_MODE: bool = os.getenv("DEMO_MODE", "true").lower() in ("true", "1", "yes")
    
    # Security / JWT
    SECRET_KEY: str = os.getenv("SECRET_KEY", "wildeye-secure-jwt-secret-key-stage2-2026-prod")
    ALGORITHM: str = os.getenv("ALGORITHM", "HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "10080"))  # Default 7 days
    
    # Database
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite+aiosqlite:///./wildeye.db")
    SYNC_DATABASE_URL: str = os.getenv("SYNC_DATABASE_URL", "sqlite:///./wildeye.db")
    
    # CORS
    @property
    def CORS_ORIGINS(self) -> List[str]:
        raw = os.getenv("CORS_ORIGINS")
        if raw:
            try:
                parsed = json.loads(raw)
                if isinstance(parsed, list):
                    return parsed
            except Exception:
                return [origin.strip() for origin in raw.split(",") if origin.strip()]
        return [
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "http://localhost:3000",
            "http://127.0.0.1:3000",
            "http://localhost:8000",
            "http://127.0.0.1:8000"
        ]
    
    # Operators & Ground Station Defaults
    DEFAULT_OPERATOR_NAME: str = os.getenv("DEFAULT_OPERATOR_NAME", "Capt. Sarah Vance")
    DEFAULT_OPERATOR_ROLE: str = os.getenv("DEFAULT_OPERATOR_ROLE", "Chief Wildlife Ranger")
    DEFAULT_STATION: str = os.getenv("DEFAULT_STATION", "Sector 4 Command Post (Kaziranga Buffer Zone)")

    # Wildlife AI Model Settings
    WILDLIFE_MODEL_PATH: str = os.getenv("WILDLIFE_MODEL_PATH", "backend/models/wildlife_best.pt")
    WILDLIFE_CONFIDENCE_THRESHOLD: float = float(os.getenv("WILDLIFE_CONFIDENCE_THRESHOLD", "0.35"))

    # ESP32 Ultrasonic Sensor Settings
    ULTRASONIC_SERIAL_PORT: str = os.getenv("ULTRASONIC_SERIAL_PORT", "AUTO")
    ULTRASONIC_BAUD_RATE: int = int(os.getenv("ULTRASONIC_BAUD_RATE", "115200"))
    ULTRASONIC_TIMEOUT_SECONDS: float = float(os.getenv("ULTRASONIC_TIMEOUT_SECONDS", "3.0"))

settings = Settings()
