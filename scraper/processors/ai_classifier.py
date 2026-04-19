"""
AI classifier — uses the OpenAI API to:
1. Determine if a job is relevant to Industry 4.0 / IT/OT intersection
2. Assign category tags (IIoT, Digital Twin, MES, etc.)
3. Extract tech stack and experience level
"""
from __future__ import annotations

import json
import logging
from typing import Optional

from openai import AsyncOpenAI
from pydantic import BaseModel, field_validator
from tenacity import retry, stop_after_attempt, wait_exponential

from scrapers.base import RawJob

logger = logging.getLogger(__name__)

VALID_CATEGORIES = [
    "IIoT",
    "Digital Twin",
    "MES",
    "SCADA to Cloud",
    "Predictive Maintenance AI",
    "IT/OT Integration",
    "Smart Factory",
    "Robotics",
    "Edge Computing",
    "Computer Vision",
    "Firmware",
    "PLCs & Embedded",
    "Supply Chain Tech",
    "EV / Battery Tech",
]

VALID_EXPERIENCE_LEVELS = [
    "Entry Level",
    "Mid Level",
    "Senior",
    "Staff / Principal",
    "Lead / Manager",
    "Director+",
]

SYSTEM_PROMPT = """You are a precise job classifier for a niche Industry 4.0 job board.

Your task is to analyze a software engineering job posting and return structured JSON.

Rules:
1. `is_relevant` = true ONLY if the role directly involves building software for:
   - Industrial IoT / IIoT
   - Digital twin / simulation
   - MES (Manufacturing Execution Systems)
   - SCADA / DCS / historian systems
   - Predictive maintenance / condition monitoring
   - IT/OT network integration
   - Smart factory / robotics automation
   - Edge computing for industrial environments
   - Computer vision for manufacturing QA
   - Industrial firmware / embedded systems
   - PLCs / industrial control systems
   - Supply chain / logistics tech
   - EV / battery management systems
   A generic web/mobile SaaS role that mentions "manufacturing" in the company description is NOT relevant.

2. `category_tags` — select 1-4 from the exact list provided. Empty array if not relevant.

3. `tech_stack` — extract mentioned technologies/protocols/tools as short strings.
   Examples: "OPC UA", "MQTT", "ROS2", "PyTorch", "Kafka", "TimescaleDB", "Modbus"

4. `experience_level` — infer from language ("senior", "5+ years", "lead", etc.)

5. `salary_min` / `salary_max` — extract annual USD if visible in description, else null.

Return ONLY valid JSON matching the schema. No markdown, no explanation."""

CLASSIFICATION_SCHEMA = """{
  "is_relevant": boolean,
  "category_tags": string[],   // subset of VALID_CATEGORIES
  "tech_stack": string[],
  "experience_level": string | null,
  "salary_min": integer | null,
  "salary_max": integer | null
}"""


class ClassificationResult(BaseModel):
    is_relevant: bool
    category_tags: list[str]
    tech_stack: list[str]
    experience_level: Optional[str] = None
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None

    @field_validator("category_tags")
    @classmethod
    def validate_categories(cls, v: list[str]) -> list[str]:
        return [tag for tag in v if tag in VALID_CATEGORIES]

    @field_validator("experience_level")
    @classmethod
    def validate_experience(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and v not in VALID_EXPERIENCE_LEVELS:
            return None
        return v


class AIClassifier:
    def __init__(self, api_key: str, model: str = "gpt-4o-mini"):
        self.client = AsyncOpenAI(api_key=api_key)
        self.model = model

    @retry(stop=stop_after_attempt(3), wait=wait_exponential(min=2, max=10))
    async def classify(self, job: RawJob) -> ClassificationResult:
        """Classify a job posting. Returns ClassificationResult."""
        user_content = (
            f"Job Title: {job.title}\n"
            f"Company: {job.company_name}\n"
            f"Location: {job.location}\n"
            f"Department: {job.department or 'N/A'}\n\n"
            f"Description (first 3000 chars):\n{job.description[:3000]}\n\n"
            f"Valid category tags: {json.dumps(VALID_CATEGORIES)}\n\n"
            f"Return JSON matching: {CLASSIFICATION_SCHEMA}"
        )

        response = await self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_content},
            ],
            temperature=0,
            response_format={"type": "json_object"},
            max_tokens=512,
        )

        raw_json = response.choices[0].message.content or "{}"
        data = json.loads(raw_json)
        return ClassificationResult(**data)

    async def classify_batch(
        self, jobs: list[RawJob], concurrency: int = 5
    ) -> list[tuple[RawJob, ClassificationResult | None]]:
        """Classify a batch of jobs with controlled concurrency."""
        import asyncio

        sem = asyncio.Semaphore(concurrency)
        results: list[tuple[RawJob, ClassificationResult | None]] = []

        async def classify_one(
            job: RawJob,
        ) -> tuple[RawJob, ClassificationResult | None]:
            async with sem:
                try:
                    result = await self.classify(job)
                    return job, result
                except Exception as exc:
                    logger.error("Classification failed for '%s': %s", job.title, exc)
                    return job, None

        tasks = [classify_one(j) for j in jobs]
        results = await asyncio.gather(*tasks)
        return list(results)
