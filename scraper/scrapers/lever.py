"""
Lever ATS scraper — uses the public postings API (no auth required).
API docs: https://hire.lever.co/developer/postings
"""
from __future__ import annotations

import logging
from bs4 import BeautifulSoup
import httpx
from tenacity import retry, stop_after_attempt, wait_exponential

from .base import BaseScraper, RawJob, normalize_remote, parse_salary

logger = logging.getLogger(__name__)

LEVER_BASE = "https://api.lever.co/v0/postings/{company}?mode=json"


class LeverScraper(BaseScraper):
    def __init__(self, client: httpx.AsyncClient):
        self.client = client

    @retry(stop=stop_after_attempt(3), wait=wait_exponential(min=1, max=8))
    async def _get_json(self, url: str) -> list:
        resp = await self.client.get(url, timeout=30)
        resp.raise_for_status()
        return resp.json()

    async def fetch_jobs(self, company_config: dict) -> list[RawJob]:
        company_id = company_config.get("ats_id")
        if not company_id:
            logger.warning("No ats_id for %s, skipping", company_config["name"])
            return []

        url = LEVER_BASE.format(company=company_id)
        try:
            postings = await self._get_json(url)
        except Exception as exc:
            logger.error("Lever fetch failed for %s: %s", company_config["name"], exc)
            return []

        jobs: list[RawJob] = []
        for posting in postings:
            location = posting.get("categories", {}).get("location", "")
            commitment = posting.get("categories", {}).get("commitment", "Full-time")

            # Description is nested HTML lists
            description_parts = []
            for section in posting.get("lists", []):
                title = section.get("text", "")
                body_html = section.get("content", "")
                soup = BeautifulSoup(body_html, "lxml")
                body_text = soup.get_text(separator="\n").strip()
                if title:
                    description_parts.append(f"{title}\n{body_text}")
                else:
                    description_parts.append(body_text)

            description = "\n\n".join(description_parts)

            # Additional description text
            additional_html = posting.get("additional", "")
            if additional_html:
                soup = BeautifulSoup(additional_html, "lxml")
                description += "\n\n" + soup.get_text(separator="\n").strip()

            salary_lo, salary_hi = parse_salary(description)

            raw = RawJob(
                title=posting.get("text", ""),
                description=description.strip(),
                location=location,
                apply_url=posting.get("hostedUrl", ""),
                company_name=company_config["name"],
                is_remote=normalize_remote(location, description),
                employment_type=self._normalize_commitment(commitment),
                salary_min=salary_lo,
                salary_max=salary_hi,
                department=posting.get("categories", {}).get("department", ""),
                source="lever",
            )
            jobs.append(raw)

        logger.info(
            "Lever: %s — %d jobs fetched", company_config["name"], len(jobs)
        )
        return jobs

    @staticmethod
    def _normalize_commitment(commitment: str) -> str:
        mapping = {
            "full-time": "Full-time",
            "part-time": "Part-time",
            "contract": "Contract",
            "internship": "Internship",
            "intern": "Internship",
        }
        return mapping.get(commitment.lower(), "Full-time")
