"""
Workday ATS scraper — uses Playwright for JS-rendered job listings.
Workday doesn't have a public API, so we scrape the careers page.
"""
from __future__ import annotations

import logging
import re
from playwright.async_api import async_playwright, Page

from .base import BaseScraper, RawJob, normalize_remote, parse_salary

logger = logging.getLogger(__name__)

# Keywords that indicate a relevant Industry 4.0 job
RELEVANCE_KEYWORDS = re.compile(
    r"\b(iiot|iot|scada|mes|plc|opc.ua|mqtt|modbus|digital.twin|"
    r"robotics|firmware|embedded|edge.computing|predictive.maintenance|"
    r"smart.factory|manufacturing|industrial|ot.engineer|ot.security)\b",
    re.IGNORECASE,
)


class WorkdayScraper(BaseScraper):
    async def fetch_jobs(self, company_config: dict) -> list[RawJob]:
        ats_url = company_config.get("ats_url")
        if not ats_url:
            logger.warning(
                "No ats_url for Workday company %s", company_config["name"]
            )
            return []

        jobs: list[RawJob] = []

        async with async_playwright() as p:
            browser = await p.chromium.launch(headless=True)
            context = await browser.new_context(
                user_agent=(
                    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
                    "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
                )
            )
            page = await context.new_page()

            try:
                jobs = await self._scrape_workday(
                    page, ats_url, company_config
                )
            except Exception as exc:
                logger.error(
                    "Workday scrape failed for %s: %s",
                    company_config["name"],
                    exc,
                )
            finally:
                await browser.close()

        return jobs

    async def _scrape_workday(
        self, page: Page, base_url: str, company_config: dict
    ) -> list[RawJob]:
        await page.goto(base_url, wait_until="networkidle", timeout=30_000)

        # Wait for job listings to load
        await page.wait_for_selector("[data-automation-id='jobTitle']", timeout=15_000)

        job_links: list[str] = []
        while True:
            titles = await page.query_selector_all("[data-automation-id='jobTitle']")
            for title_el in titles:
                link = await title_el.query_selector("a")
                if link:
                    href = await link.get_attribute("href")
                    if href:
                        job_links.append(
                            href if href.startswith("http") else f"https:{href}"
                        )

            # Pagination
            next_btn = await page.query_selector(
                "[data-automation-id='next']"
            )
            if not next_btn:
                break
            is_disabled = await next_btn.get_attribute("aria-disabled")
            if is_disabled == "true":
                break
            await next_btn.click()
            await page.wait_for_load_state("networkidle")

        logger.info(
            "Workday: %s — %d job links found",
            company_config["name"],
            len(job_links),
        )

        jobs: list[RawJob] = []
        for url in job_links[:50]:  # Cap at 50 to avoid rate limiting
            try:
                job = await self._scrape_job_detail(page, url, company_config)
                if job:
                    jobs.append(job)
            except Exception as exc:
                logger.debug("Failed to scrape %s: %s", url, exc)

        return jobs

    async def _scrape_job_detail(
        self, page: Page, url: str, company_config: dict
    ) -> RawJob | None:
        await page.goto(url, wait_until="networkidle", timeout=20_000)

        title_el = await page.query_selector(
            "[data-automation-id='jobPostingHeader']"
        )
        title = (await title_el.inner_text()).strip() if title_el else ""

        if not title:
            return None

        location_el = await page.query_selector(
            "[data-automation-id='locations']"
        )
        location = (await location_el.inner_text()).strip() if location_el else ""

        desc_el = await page.query_selector(
            "[data-automation-id='jobPostingDescription']"
        )
        description = (await desc_el.inner_text()).strip() if desc_el else ""

        # Only keep Industry 4.0 relevant roles
        if not RELEVANCE_KEYWORDS.search(title + " " + description[:1000]):
            return None

        salary_lo, salary_hi = parse_salary(description)

        return RawJob(
            title=title,
            description=description,
            location=location,
            apply_url=url,
            company_name=company_config["name"],
            is_remote=normalize_remote(location, description),
            salary_min=salary_lo,
            salary_max=salary_hi,
            source="workday",
        )
