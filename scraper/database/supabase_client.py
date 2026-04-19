"""
Supabase client wrapper for the scraper pipeline.
Uses the service role key for write access (bypasses RLS).
"""
from __future__ import annotations

import logging
from datetime import datetime, timezone
from typing import Optional

from supabase import create_client, Client

from scrapers.base import RawJob
from processors.ai_classifier import ClassificationResult

logger = logging.getLogger(__name__)


class SupabaseClient:
    def __init__(self, url: str, service_key: str):
        self.client: Client = create_client(url, service_key)
        self._company_cache: dict[str, str] = {}  # name -> id

    async def upsert_company(self, config: dict) -> Optional[str]:
        """
        Upsert company from config dict. Returns company UUID.
        """
        name = config["name"]
        if name in self._company_cache:
            return self._company_cache[name]

        payload = {
            "name": name,
            "website": config.get("website", ""),
            "industry_type": config.get("industry_type", []),
            "funding_stage": config.get("funding_stage"),
            "headquarters": config.get("headquarters"),
        }

        result = (
            self.client.table("companies")
            .upsert(payload, on_conflict="name")
            .execute()
        )

        if result.data:
            company_id = result.data[0]["id"]
            self._company_cache[name] = company_id
            return company_id

        # Try to retrieve existing
        existing = (
            self.client.table("companies")
            .select("id")
            .eq("name", name)
            .single()
            .execute()
        )
        if existing.data:
            company_id = existing.data["id"]
            self._company_cache[name] = company_id
            return company_id

        logger.error("Failed to upsert company: %s", name)
        return None

    def upsert_job(
        self,
        job: RawJob,
        classification: ClassificationResult,
        company_id: str,
    ) -> bool:
        """
        Insert or update a job record. Uses apply_url as the unique key
        to avoid duplicates across runs.
        """
        salary_min = classification.salary_min or job.salary_min
        salary_max = classification.salary_max or job.salary_max

        payload = {
            "company_id": company_id,
            "title": job.title,
            "description": job.description,
            "category_tags": classification.category_tags,
            "location": job.location,
            "is_remote": job.is_remote,
            "apply_url": job.apply_url,
            "salary_min": salary_min,
            "salary_max": salary_max,
            "salary_currency": "USD",
            "employment_type": job.employment_type,
            "experience_level": classification.experience_level,
            "tech_stack": classification.tech_stack,
            "is_active": True,
            "source": job.source,
            "posted_at": datetime.now(timezone.utc).isoformat(),
        }

        try:
            self.client.table("jobs").upsert(
                payload, on_conflict="apply_url"
            ).execute()
            return True
        except Exception as exc:
            logger.error("Failed to upsert job '%s': %s", job.title, exc)
            return False

    def deactivate_stale_jobs(
        self, company_id: str, active_apply_urls: list[str]
    ) -> int:
        """
        Mark jobs as inactive if they are no longer listed by the ATS.
        Returns the count of deactivated jobs.
        """
        if not active_apply_urls:
            return 0

        result = (
            self.client.table("jobs")
            .update({"is_active": False})
            .eq("company_id", company_id)
            .not_.in_("apply_url", active_apply_urls)
            .execute()
        )
        count = len(result.data) if result.data else 0
        if count:
            logger.info(
                "Deactivated %d stale jobs for company_id=%s", count, company_id
            )
        return count

    def get_stats(self) -> dict:
        total = self.client.table("jobs").select("*", count="exact", head=True).execute()
        active = (
            self.client.table("jobs")
            .select("*", count="exact", head=True)
            .eq("is_active", True)
            .execute()
        )
        return {
            "total_jobs": total.count or 0,
            "active_jobs": active.count or 0,
        }
