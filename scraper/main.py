#!/usr/bin/env python3
"""
SmartFound Scraper — main entry point.

Usage:
    uv run main.py                    # Full run (all companies)
    uv run main.py --company Augury   # Single company
    uv run main.py --test-run         # First 2 companies, no DB writes
    uv run main.py --dry-run          # Classify but don't write to DB
    uv run main.py --stats            # Print DB stats and exit
"""
from __future__ import annotations

import asyncio
import json
import logging
import os
import sys
from pathlib import Path

import click
import httpx
from dotenv import load_dotenv
from rich.console import Console
from rich.progress import Progress, SpinnerColumn, TextColumn, BarColumn
from rich.table import Table

load_dotenv()

# Make local packages importable
sys.path.insert(0, str(Path(__file__).parent))

from scrapers import GreenhouseScraper, LeverScraper, WorkdayScraper
from scrapers.base import RawJob
from processors import AIClassifier
from database import SupabaseClient

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s — %(message)s",
    datefmt="%H:%M:%S",
)
logger = logging.getLogger("smartfound")
console = Console()

CONFIG_PATH = Path(__file__).parent / "config" / "target_companies.json"


def load_companies() -> list[dict]:
    with open(CONFIG_PATH) as f:
        return json.load(f)


async def run_pipeline(
    companies: list[dict],
    dry_run: bool = False,
    test_run: bool = False,
) -> dict:
    """Execute the full scrape → classify → persist pipeline."""

    supabase_url = os.environ.get("SUPABASE_URL")
    supabase_key = os.environ.get("SUPABASE_SERVICE_KEY")
    openai_key = os.environ.get("OPENAI_API_KEY")

    if not all([supabase_url, supabase_key, openai_key]):
        missing = [
            k for k, v in {
                "SUPABASE_URL": supabase_url,
                "SUPABASE_SERVICE_KEY": supabase_key,
                "OPENAI_API_KEY": openai_key,
            }.items() if not v
        ]
        raise EnvironmentError(f"Missing env vars: {', '.join(missing)}")

    db = SupabaseClient(supabase_url, supabase_key)
    classifier = AIClassifier(api_key=openai_key)

    stats = {
        "companies_processed": 0,
        "jobs_scraped": 0,
        "jobs_relevant": 0,
        "jobs_saved": 0,
        "jobs_skipped": 0,
        "errors": 0,
    }

    async with httpx.AsyncClient(
        headers={"User-Agent": "SmartFound-Bot/1.0 (jobs@smartfound.io)"},
        follow_redirects=True,
    ) as http_client:

        greenhouse = GreenhouseScraper(http_client)
        lever = LeverScraper(http_client)
        workday = WorkdayScraper()

        ATS_MAP = {
            "greenhouse": greenhouse,
            "lever": lever,
            "workday": workday,
        }

        with Progress(
            SpinnerColumn(),
            TextColumn("[progress.description]{task.description}"),
            BarColumn(),
            TextColumn("{task.completed}/{task.total}"),
            console=console,
        ) as progress:
            company_task = progress.add_task(
                "[cyan]Processing companies…", total=len(companies)
            )

            for company in companies:
                name = company["name"]
                ats = company.get("ats", "greenhouse")
                scraper = ATS_MAP.get(ats)

                if not scraper:
                    logger.warning("Unknown ATS '%s' for %s", ats, name)
                    progress.advance(company_task)
                    continue

                progress.update(company_task, description=f"[cyan]Scraping {name}…")

                try:
                    raw_jobs: list[RawJob] = await scraper.fetch_jobs(company)
                except Exception as exc:
                    logger.error("Scraping failed for %s: %s", name, exc)
                    stats["errors"] += 1
                    progress.advance(company_task)
                    continue

                stats["jobs_scraped"] += len(raw_jobs)

                if not raw_jobs:
                    progress.advance(company_task)
                    continue

                # AI classification
                progress.update(
                    company_task,
                    description=f"[yellow]Classifying {len(raw_jobs)} jobs for {name}…",
                )
                classified = await classifier.classify_batch(raw_jobs)

                # Upsert company
                company_id: str | None = None
                if not dry_run:
                    company_id = await db.upsert_company(company)

                active_urls: list[str] = []

                for job, classification in classified:
                    if classification is None:
                        stats["errors"] += 1
                        continue

                    if not classification.is_relevant:
                        stats["jobs_skipped"] += 1
                        continue

                    stats["jobs_relevant"] += 1
                    active_urls.append(job.apply_url)

                    if dry_run:
                        console.print(
                            f"  [green]✓[/] {job.title} → {classification.category_tags}"
                        )
                        continue

                    if company_id:
                        saved = db.upsert_job(job, classification, company_id)
                        if saved:
                            stats["jobs_saved"] += 1
                        else:
                            stats["errors"] += 1

                # Deactivate stale jobs
                if not dry_run and company_id and active_urls:
                    db.deactivate_stale_jobs(company_id, active_urls)

                stats["companies_processed"] += 1
                progress.advance(company_task)

    return stats


@click.command()
@click.option("--company", default=None, help="Run for a specific company only")
@click.option("--dry-run", is_flag=True, help="Classify but don't write to DB")
@click.option("--test-run", is_flag=True, help="First 2 companies, no DB writes")
@click.option("--stats", "show_stats", is_flag=True, help="Print DB stats and exit")
def main(
    company: str | None,
    dry_run: bool,
    test_run: bool,
    show_stats: bool,
):
    """SmartFound Industry 4.0 job scraper."""

    if show_stats:
        supabase_url = os.environ.get("SUPABASE_URL")
        supabase_key = os.environ.get("SUPABASE_SERVICE_KEY")
        if not supabase_url or not supabase_key:
            console.print("[red]SUPABASE_URL and SUPABASE_SERVICE_KEY required")
            sys.exit(1)
        db = SupabaseClient(supabase_url, supabase_key)
        s = db.get_stats()
        table = Table(title="SmartFound DB Stats")
        table.add_column("Metric")
        table.add_column("Value", style="cyan")
        for k, v in s.items():
            table.add_row(k.replace("_", " ").title(), str(v))
        console.print(table)
        return

    companies = load_companies()

    if company:
        companies = [c for c in companies if c["name"].lower() == company.lower()]
        if not companies:
            console.print(f"[red]Company '{company}' not found in config")
            sys.exit(1)

    if test_run:
        companies = companies[:2]
        dry_run = True
        console.print("[yellow]TEST RUN: using first 2 companies, no DB writes")

    console.print(
        f"\n[bold cyan]SmartFound Scraper[/] — {len(companies)} companies, "
        f"{'dry-run' if dry_run else 'live'} mode\n"
    )

    stats = asyncio.run(run_pipeline(companies, dry_run=dry_run, test_run=test_run))

    # Summary table
    table = Table(title="Run Summary")
    table.add_column("Metric")
    table.add_column("Count", style="bold")
    for k, v in stats.items():
        color = "red" if k == "errors" and v > 0 else "green"
        table.add_row(k.replace("_", " ").title(), f"[{color}]{v}[/{color}]")

    console.print()
    console.print(table)


if __name__ == "__main__":
    main()
