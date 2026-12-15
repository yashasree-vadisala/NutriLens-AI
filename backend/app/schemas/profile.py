"""Request and response shapes for the dietary profile."""
import re
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field, field_validator, model_validator

Gender = Literal["male", "female", "other", "prefer_not_to_say"]
DietType = Literal["vegetarian", "vegan", "eggetarian", "non_vegetarian"]
ActivityLevel = Literal["sedentary", "lightly_active", "moderately_active", "very_active"]
Goal = Literal["maintenance", "weight_loss", "weight_gain", "muscle_building", "general_healthy_eating"]
Preference = Literal["higher_protein", "higher_fiber"]

# Goals allowed for users under 18 (no weight-loss, weight-gain or muscle-building targets).
MINOR_ALLOWED_GOALS = {"maintenance", "general_healthy_eating"}
MIN_AGE = 13


def normalise_tag(value: str) -> str:
    """'Tree Nuts ' -> 'tree_nuts'. Keeps restrictions/allergies machine-readable."""
    return re.sub(r"[^a-z0-9]+", "_", value.strip().lower()).strip("_")


def _clean_tags(values: list[str]) -> list[str]:
    seen: list[str] = []
    for v in values:
        tag = normalise_tag(v)
        if tag and len(tag) <= 40 and tag not in seen:
            seen.append(tag)
    if len(seen) > 20:
        raise ValueError("Please select at most 20 items")
    return seen


class ProfileInput(BaseModel):
    name: str = Field(min_length=1, max_length=60)
    age: int = Field(ge=MIN_AGE, le=100)
    gender: Gender | None = None
    height_cm: float = Field(ge=100, le=250)
    weight_kg: float = Field(ge=25, le=300)
    diet_type: DietType
    activity_level: ActivityLevel
    restrictions: list[str] = []
    allergies: list[str] = []
    goal: Goal
    preferences: list[Preference] = []

    @field_validator("name")
    @classmethod
    def clean_name(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("Name is required")
        return v

    @field_validator("height_cm", "weight_kg")
    @classmethod
    def round_one_decimal(cls, v: float) -> float:
        return round(v, 1)

    @field_validator("restrictions", "allergies")
    @classmethod
    def clean_lists(cls, v: list[str]) -> list[str]:
        return _clean_tags(v)

    @field_validator("preferences")
    @classmethod
    def dedupe_preferences(cls, v: list[str]) -> list[str]:
        return list(dict.fromkeys(v))

    @model_validator(mode="after")
    def check_minor_goal(self):
        if self.age < 18 and self.goal not in MINOR_ALLOWED_GOALS:
            raise ValueError(
                "For users under 18, only 'maintenance' and 'general healthy eating' goals are available. "
                "Please talk to a doctor or dietitian about weight changes."
            )
        return self


class ProfileUpdate(BaseModel):
    """Partial update: send only the fields you want to change."""
    name: str | None = None
    age: int | None = None
    gender: Gender | None = None
    height_cm: float | None = None
    weight_kg: float | None = None
    diet_type: DietType | None = None
    activity_level: ActivityLevel | None = None
    restrictions: list[str] | None = None
    allergies: list[str] | None = None
    goal: Goal | None = None
    preferences: list[Preference] | None = None


class Advisory(BaseModel):
    level: Literal["info", "warn"]
    code: str
    message: str


class Computed(BaseModel):
    bmi: float
    bmi_category: str | None  # None for under-18s
    bmi_scale: str
    bmr: int
    tdee: int
    kcal_adjustment_pct: float  # e.g. -15.0 for a 15% deficit
    kcal: int
    protein_g: int
    carb_g: int
    fat_g: int
    fiber_g: int
    advisories: list[Advisory]
    method_version: int = 1


class WeightEntry(BaseModel):
    date: datetime
    weight_kg: float


class ProfileResponse(ProfileInput):
    computed: Computed
    weight_history: list[WeightEntry]
    created_at: datetime
    updated_at: datetime
