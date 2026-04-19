"""
Greenhouse ATS scraper — uses the public JSON API (no auth required).
API docs: https://developers.greenhouse.io/job-board.html
"""
from __future__ import annotations

import logging
from bs4 import BeautifulSoup
import httpx
from tenacity import retry, stop_after_attempt, wait_exponential

from .base import BaseScraper, RawJob, normalize_remote, parse_salary

logger = logging.getLogger(__name__)

GREENHOUSE_BASE = "https://boards-api.greenhouse.io/v1/boards/{board_token}/jobs"


class GreenhouseScraper(BaseScraper):
    def __init__(self, client: httpx.AsyncClient):
        self.client = client

    @retry(stop=stop_after_attempt(3), wait=wait_exponential(min=1, max=8))
    async def _get_json(self, url: str) -> dict:
        resp = await self.client.get(url, timeout=30)
        resp.raise_for_status()
        return resp.json()

    async def fetch_jobs(self, company_config: dict) -> list[RawJob]:
        board_token = company_config.get("ats_id")
        if not board_token:
            logger.warning("No ats_id for %s, skipping", company_config["name"])
            return []

        url = GREENHOUSE_BASE.format(board_token=board_token)
        try:
            data = await self._get_json(url + "?content=true")
        except Exception as exc:
            logger.error("Greenhouse fetch failed for %s: %s", company_config["name"], exc)
            return []

        jobs: list[RawJob] = []
        for job in data.get("jobs", []):
            location = job.get("location", {}).get("name", "")
            content_html = job.get("content", "")

            # Strip HTML from description
            soup = BeautifulSoup(content_html, "lxml")
            description = soup.get_text(separator="\n").strip()

            salary_lo, salary_hi = parse_salary(description)

            raw = RawJob(
                title=job.get("title", ""),
                description=description,
                location=location,
                apply_url=job.get("absolute_url", ""),
                company_name=company_config["name"],
                is_remote=normalize_remote(location, description),
                salary_text=f"{salary_lo}-{salary_hi}" if salary_lo else "",
                salary_min=salary_lo,
                salary_max=salary_hi,
                department=job.get("departments", [{}])[0].get("name", ""),
                source="greenhouse",
            )
            jobs.append(raw)

        logger.info(
            "Greenhouse: %s — %d jobs fetched", company_config["name"], len(jobs)
        )
        return jobs
