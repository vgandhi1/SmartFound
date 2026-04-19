"""
Base scraper interface and shared data models.
"""
from __future__ import annotations

import re
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Optional


@dataclass
class RawJob:
    """Normalized job data extracted from any ATS."""

    title: str
    description: str
    location: str
    apply_url: str
    company_name: str
    is_remote: bool = False
    employment_type: str = "Full-time"
    salary_text: str = ""
    department: str = ""
    source: str = ""

    # Populated by AI classifier later
    category_tags: list[str] = field(default_factory=list)
    tech_stack: list[str] = field(default_factory=list)
    experience_level: Optional[str] = None
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None


REMOTE_PATTERNS = re.compile(
    r"\b(remote|distributed|work from home|wfh|anywhere)\b", re.IGNORECASE
)

SALARY_PATTERNS = re.compile(
    r"\$\s*(\d{2,3}(?:,\d{3})?(?:\.\d+)?)\s*[Kk]?"
    r"(?:\s*[-–—to]+\s*\$?\s*(\d{2,3}(?:,\d{3})?(?:\.\d+)?)\s*[Kk]?)?",
    re.IGNORECASE,
)


def normalize_remote(location: str, description: str = "") -> bool:
    return bool(
        REMOTE_PATTERNS.search(location) or REMOTE_PATTERNS.search(description[:500])
    )


def parse_salary(text: str) -> tuple[Optional[int], Optional[int]]:
    """Parse salary range from raw text into (min, max) integers (annual USD)."""
    match = SALARY_PATTERNS.search(text)
    if not match:
        return None, None

    def to_int(s: str) -> int:
        val = float(s.replace(",", ""))
        # If < 1000 it's probably expressed in thousands
        if val < 1000:
            val *= 1000
        return int(val)

    lo = to_int(match.group(1)) if match.group(1) else None
    hi = to_int(match.group(2)) if match.group(2) else None

    # Annualize hourly rates (< $500 is likely hourly)
    if lo and lo < 500:
        lo = lo * 2080
    if hi and hi < 500:
        hi = hi * 2080

    return lo, hi


class BaseScraper(ABC):
    """Abstract base for ATS-specific scrapers."""

    @abstractmethod
    async def fetch_jobs(self, company_config: dict) -> list[RawJob]:
        """Fetch all active jobs for a company and return a list of RawJob objects."""
        ...
