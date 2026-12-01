import json
from datetime import datetime
from typing import Optional, List
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.entities import Mission, MissionEvent, Device, AuditLog
from app.websocket.manager import ws_manager

class MissionService:
    async def get_all_missions(self, db: AsyncSession) -> List[Mission]:
        result = await db.execute(select(Mission).order_by(Mission.id.desc()))
        return list(result.scalars().all())

    async def get_mission(self, db: AsyncSession, mission_id: int) -> Optional[Mission]:
        result = await db.execute(select(Mission).where(Mission.id == mission_id))
        return result.scalars().first()

    async def start_mission(self, db: AsyncSession, mission_id: int, operator: str = "Command Operator") -> Mission:
        mission = await self.get_mission(db, mission_id)
        if not mission:
            raise ValueError(f"Mission {mission_id} not found")

        mission.status = "Active"
        mission.started_at = datetime.utcnow()
        mission.progress_pct = max(mission.progress_pct, 5.0)

        # Update drone status
        drone = await db.get(Device, mission.drone_id)
        if drone:
            drone.status = "active"
            drone.speed_mps = 12.0
            drone.altitude_m = mission.current_alt_m

        # Add event
        event = MissionEvent(
            mission_id=mission.id,
            event_type="TAKEOFF",
            description=f"Mission started and drone dispatched by {operator} (Simulated)"
        )
        db.add(event)

        # Audit
        audit = AuditLog(
            entity_type="Mission",
            entity_id=str(mission.id),
            action="START_MISSION",
            operator=operator,
            details_json=json.dumps({"mission_code": mission.mission_code, "status": "Active"})
        )
        db.add(audit)
        await db.commit()
        await db.refresh(mission)

        # Broadcast
        await ws_manager.broadcast("mission.updated", {
            "mission_id": mission.id,
            "status": mission.status,
            "progress_pct": mission.progress_pct,
            "current_lat": mission.current_lat,
            "current_lon": mission.current_lon,
            "message": f"Mission {mission.mission_code} is now ACTIVE"
        })

        return mission

    async def pause_mission(self, db: AsyncSession, mission_id: int, operator: str = "Command Operator") -> Mission:
        mission = await self.get_mission(db, mission_id)
        if not mission:
            raise ValueError(f"Mission {mission_id} not found")

        mission.status = "Paused"
        drone = await db.get(Device, mission.drone_id)
        if drone:
            drone.status = "standby"
            drone.speed_mps = 0.0

        event = MissionEvent(
            mission_id=mission.id,
            event_type="PAUSED",
            description=f"Mission loiter/hover pause commanded by {operator} (Simulated)"
        )
        db.add(event)

        audit = AuditLog(
            entity_type="Mission",
            entity_id=str(mission.id),
            action="PAUSE_MISSION",
            operator=operator,
            details_json=json.dumps({"mission_code": mission.mission_code, "status": "Paused"})
        )
        db.add(audit)
        await db.commit()
        await db.refresh(mission)

        await ws_manager.broadcast("mission.updated", {
            "mission_id": mission.id,
            "status": mission.status,
            "message": f"Mission {mission.mission_code} PAUSED — Loitering at altitude"
        })
        return mission

    async def resume_mission(self, db: AsyncSession, mission_id: int, operator: str = "Command Operator") -> Mission:
        mission = await self.get_mission(db, mission_id)
        if not mission:
            raise ValueError(f"Mission {mission_id} not found")

        mission.status = "Active"
        drone = await db.get(Device, mission.drone_id)
        if drone:
            drone.status = "active"
            drone.speed_mps = 12.0

        event = MissionEvent(
            mission_id=mission.id,
            event_type="RESUMED",
            description=f"Mission route resumed by {operator} (Simulated)"
        )
        db.add(event)

        audit = AuditLog(
            entity_type="Mission",
            entity_id=str(mission.id),
            action="RESUME_MISSION",
            operator=operator,
            details_json=json.dumps({"mission_code": mission.mission_code, "status": "Active"})
        )
        db.add(audit)
        await db.commit()
        await db.refresh(mission)

        await ws_manager.broadcast("mission.updated", {
            "mission_id": mission.id,
            "status": mission.status,
            "message": f"Mission {mission.mission_code} RESUMED"
        })
        return mission

    async def return_to_home(self, db: AsyncSession, mission_id: int, operator: str = "Command Operator") -> Mission:
        mission = await self.get_mission(db, mission_id)
        if not mission:
            raise ValueError(f"Mission {mission_id} not found")

        mission.status = "Returning"
        drone = await db.get(Device, mission.drone_id)
        if drone:
            drone.status = "returning"
            drone.speed_mps = 15.0

        event = MissionEvent(
            mission_id=mission.id,
            event_type="RTH_INITIATED",
            description=f"Automated Return-To-Home initiated by {operator} (Simulated)"
        )
        db.add(event)

        audit = AuditLog(
            entity_type="Mission",
            entity_id=str(mission.id),
            action="RTH_MISSION",
            operator=operator,
            details_json=json.dumps({"mission_code": mission.mission_code, "status": "Returning"})
        )
        db.add(audit)
        await db.commit()
        await db.refresh(mission)

        await ws_manager.broadcast("mission.updated", {
            "mission_id": mission.id,
            "status": mission.status,
            "message": f"Mission {mission.mission_code} returning to home waypoint"
        })
        return mission

    async def manual_control_nudge(
        self,
        db: AsyncSession,
        mission_id: int,
        direction: Optional[str] = None,
        altitude_delta: Optional[float] = None,
        heading_delta: Optional[float] = None,
        operator: str = "Command Operator"
    ) -> Mission:
        mission = await self.get_mission(db, mission_id)
        if not mission:
            raise ValueError(f"Mission {mission_id} not found")

        # Nudge coordinates slightly
        step = 0.0006
        if direction == "forward":
            mission.current_lat += step
        elif direction == "backward":
            mission.current_lat -= step
        elif direction == "left":
            mission.current_lon -= step
        elif direction == "right":
            mission.current_lon += step

        if altitude_delta:
            mission.current_alt_m = max(5.0, min(120.0, mission.current_alt_m + altitude_delta))

        if heading_delta:
            mission.current_heading = (mission.current_heading + heading_delta) % 360.0

        mission.progress_pct = min(100.0, mission.progress_pct + 1.5)

        # Sync drone coordinates
        drone = await db.get(Device, mission.drone_id)
        if drone:
            drone.lat = mission.current_lat
            drone.lon = mission.current_lon
            drone.altitude_m = mission.current_alt_m
            drone.heading_deg = mission.current_heading
            drone.battery_pct = max(10.0, drone.battery_pct - 0.2)

        await db.commit()
        await db.refresh(mission)

        await ws_manager.broadcast("mission.updated", {
            "mission_id": mission.id,
            "status": mission.status,
            "progress_pct": mission.progress_pct,
            "current_lat": mission.current_lat,
            "current_lon": mission.current_lon,
            "current_alt_m": mission.current_alt_m,
            "current_heading": mission.current_heading,
            "nudge": direction or "adjustment"
        })
        return mission

mission_service = MissionService()
