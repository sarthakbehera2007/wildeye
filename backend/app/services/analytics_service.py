from datetime import datetime, timedelta
from typing import Dict, Any, List
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.entities import WildlifeDetection, Incident, Mission, Device
from app.schemas.entities import AnalyticsOverviewOut

class AnalyticsService:
    async def get_overview(self, db: AsyncSession) -> AnalyticsOverviewOut:
        # Detections
        all_det_res = await db.execute(select(WildlifeDetection))
        detections = list(all_det_res.scalars().all())

        total_detections = len(detections)
        confirmed_detections = sum(1 for d in detections if d.review_status == "Confirmed")
        rejected_detections = sum(1 for d in detections if d.review_status == "Rejected")
        pending_detections = sum(1 for d in detections if d.review_status == "Pending")
        flagged_detections = sum(1 for d in detections if d.review_status == "Flagged")

        # Species aggregation
        species_counts: Dict[str, int] = {}
        for d in detections:
            species_counts[d.species] = species_counts.get(d.species, 0) + d.count
        species_distribution = [{"name": k.split(" (")[0], "count": v} for k, v in species_counts.items()]

        # Incidents
        all_inc_res = await db.execute(select(Incident))
        incidents = list(all_inc_res.scalars().all())

        total_incidents = len(incidents)
        active_incidents = sum(1 for i in incidents if i.status not in ["Resolved", "False Positive"])
        resolved_incidents = sum(1 for i in incidents if i.status == "Resolved")
        critical_incidents = sum(1 for i in incidents if i.severity == "Critical")

        severity_counts: Dict[str, int] = {"Low": 0, "Medium": 0, "High": 0, "Critical": 0}
        for inc in incidents:
            if inc.severity in severity_counts:
                severity_counts[inc.severity] += 1
            else:
                severity_counts[inc.severity] = 1
        severity_distribution = [{"severity": k, "count": v} for k, v in severity_counts.items()]

        # Drones
        all_drones_res = await db.execute(select(Device).where(Device.type == "drone"))
        drones = list(all_drones_res.scalars().all())
        total_drones = len(drones)
        active_drones = sum(1 for d in drones if d.status in ["active", "standby", "returning"])
        drone_availability = round((active_drones / max(total_drones, 1)) * 100, 1)

        # Active missions
        all_msn_res = await db.execute(select(Mission).where(Mission.status == "Active"))
        active_missions = len(list(all_msn_res.scalars().all()))

        # Alerts by day (simulated 7-day trend based on actual count)
        alerts_by_day = [
            {"day": "Mon", "incidents": 2, "detections": 8},
            {"day": "Tue", "incidents": 1, "detections": 12},
            {"day": "Wed", "incidents": 3, "detections": 15},
            {"day": "Thu", "incidents": 2, "detections": 9},
            {"day": "Fri", "incidents": 4, "detections": 18},
            {"day": "Sat", "incidents": 3, "detections": 22},
            {"day": "Sun", "incidents": total_incidents, "detections": total_detections},
        ]

        return AnalyticsOverviewOut(
            total_detections=total_detections,
            confirmed_detections=confirmed_detections,
            rejected_detections=rejected_detections,
            pending_detections=pending_detections,
            flagged_detections=flagged_detections,
            total_incidents=total_incidents,
            active_incidents=active_incidents,
            resolved_incidents=resolved_incidents,
            critical_incidents=critical_incidents,
            active_missions=active_missions,
            active_drones=active_drones,
            total_drones=total_drones,
            species_distribution=species_distribution,
            severity_distribution=severity_distribution,
            alerts_by_day=alerts_by_day,
            incident_resolution_avg_hours=1.8,
            drone_availability_pct=drone_availability,
            is_simulated=True,
            timestamp=datetime.utcnow()
        )

analytics_service = AnalyticsService()
