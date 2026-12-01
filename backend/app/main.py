import logging
import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.db.session import engine, Base, AsyncSessionLocal
from app.db.seed_data import seed_database
from app.websocket.manager import ws_manager

# Import API routers
from app.api.v1.health import router as health_router
from app.api.v1.integrations import router as integrations_router
from app.api.v1.devices import router as devices_router
from app.api.v1.detections import router as detections_router
from app.api.v1.incidents import router as incidents_router
from app.api.v1.missions import router as missions_router
from app.api.v1.veterinary import router as veterinary_router
from app.api.v1.analytics import router as analytics_router
from app.api.v1.demo import router as demo_router
from app.api.v1.auth import router as auth_router
from app.api.v1.contact import router as contact_router
from app.api.v1.wildlife import router as wildlife_router
from app.api.v1.sensors import router as sensors_router
from app.services.ultrasonic_service import ultrasonic_service

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("wildeye.main")

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Initializing WildEye Backend Database...")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    logger.info("Database schema verified.")

    # Run seed script
    async with AsyncSessionLocal() as session:
        await seed_database(session)
    logger.info("Database seed initialized.")

    # Start hardware background services
    loop = asyncio.get_running_loop()
    ultrasonic_service.start(loop)

    yield
    logger.info("Shutting down WildEye...")
    ultrasonic_service.stop()
    await engine.dispose()

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Intelligent Wildlife Monitoring & Protection System — Command Center API",
    version=settings.VERSION,
    lifespan=lifespan
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include v1 API routes
app.include_router(health_router, prefix=settings.API_V1_STR)
app.include_router(integrations_router, prefix=settings.API_V1_STR)
app.include_router(devices_router, prefix=settings.API_V1_STR)
app.include_router(detections_router, prefix=settings.API_V1_STR)
app.include_router(incidents_router, prefix=settings.API_V1_STR)
app.include_router(missions_router, prefix=settings.API_V1_STR)
app.include_router(veterinary_router, prefix=settings.API_V1_STR)
app.include_router(analytics_router, prefix=settings.API_V1_STR)
app.include_router(demo_router, prefix=settings.API_V1_STR)
app.include_router(auth_router, prefix=settings.API_V1_STR)
app.include_router(contact_router, prefix=settings.API_V1_STR)
app.include_router(wildlife_router, prefix=settings.API_V1_STR)
app.include_router(wildlife_router, prefix="/api")
app.include_router(sensors_router, prefix=settings.API_V1_STR)
app.include_router(sensors_router, prefix="/api")

# Dedicated Ultrasonic Sensor WebSocket
@app.websocket("/ws/live-mission/sensor")
async def websocket_ultrasonic_sensor_endpoint(websocket: WebSocket):
    await ultrasonic_service.connect_client(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            if data == "ping":
                await websocket.send_json({"event": "pong", "status": "ok"})
    except WebSocketDisconnect:
        ultrasonic_service.disconnect_client(websocket)
    except Exception as e:
        logger.warning(f"Ultrasonic WS client error: {e}")
        ultrasonic_service.disconnect_client(websocket)

# WebSocket Endpoint
@app.websocket("/ws/dashboard")
async def websocket_dashboard_endpoint(websocket: WebSocket):
    await ws_manager.connect(websocket)
    try:
        while True:
            # Receive client ping or telemetry subscription messages
            data = await websocket.receive_text()
            if data == "ping":
                await websocket.send_json({"event": "pong", "status": "ok"})
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket)
    except Exception as e:
        logger.warning(f"WebSocket client error: {e}")
        ws_manager.disconnect(websocket)

@app.get("/")
async def root():
    return {
        "system": settings.PROJECT_NAME,
        "tagline": settings.TAGLINE,
        "version": settings.VERSION,
        "status": "Online",
        "mode": "DEMO / SIMULATED",
        "docs_url": "/docs",
        "api_v1": settings.API_V1_STR
    }
