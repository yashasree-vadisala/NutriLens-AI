"""BMI and daily nutrition-target engine.   Pure functions: no database, easy to test.

FORMULAS (all documented so you can explain them in your viva)
--------------------------------------------------------------
BMI        = weight(kg) / height(m)^2
             Categories use the WHO Asia-Pacific cut-offs, which are more suitable for Indian
             populations:  <18.5 underweight | 18.5-22.9 healthy | 23-24.9 overweight | >=25 obese.
             BMI is a screening number, NOT a diagnosis. It is not shown as a category for under-18s
             (that needs BMI-for-age growth charts).
BMR        = Mifflin-St Jeor:  10*kg + 6.25*cm - 5*age + s
             s = +5 (male), -161 (female), -78 (not stated: midpoint of the two)
TDEE       = BMR x activity multiplier (1.2 / 1.375 / 1.55 / 1.725)
Calories   = TDEE adjusted by goal: weight loss -15%, gain / muscle +10%, otherwise 0%.
             Weight-loss calories never go below a floor (1200 F / 1500 M / 1350 other) and never
             above TDEE.
Protein    = g per kg of body weight by goal (0.9 / 1.2 / 1.0 / 1.6), +0.2 for "higher protein",
             capped at 35% of calories.
Fat        = 27% of calories (within the usual 20-35% range).
Fiber      = 14 g per 1000 kcal (+15% for "higher fiber").
Carbs      = remaining calories.

LIMITATIONS: These are population-level estimates. Individual needs differ, and Mifflin-St Jeor was
validated on adults. Treat the output as a starting point, not a prescription.
"""
from app.schemas.profile import Advisory, Computed, ProfileInput
from app.services.profile_options import MEDICAL_CONDITIONS

ACTIVITY_MULTIPLIER = {
    "sedentary": 1.2,
    "lightly_active": 1.375,
    "moderately_active": 1.55,
    "very_active": 1.725,
}
SEX_CONSTANT = {"male": 5, "female": -161}
SEX_CONSTANT_UNSPECIFIED = -78
CALORIE_FLOOR = {"male": 1500, "female": 1200}
CALORIE_FLOOR_UNSPECIFIED = 1350

DEFICIT = -0.15
SURPLUS = 0.10
PROTEIN_G_PER_KG = {
    "maintenance": 0.9,
    "general_healthy_eating": 0.9,
    "weight_loss": 1.2,
    "weight_gain": 1.0,
    "muscle_building": 1.6,
}
PROTEIN_MINOR_G_PER_KG = 0.95
PROTEIN_KIDNEY_G_PER_KG = 0.8
PROTEIN_BOOST = 0.2
PROTEIN_MAX_G_PER_KG = 2.0
PROTEIN_MAX_KCAL_SHARE = 0.35
FAT_KCAL_SHARE = 0.27
FIBER_G_PER_1000_KCAL = 14
FIBER_BOOST = 1.15

BMI_SCALE = "WHO Asia-Pacific"


def bmi_category(bmi: float) -> str:
    if bmi < 18.5:
        return "underweight"
    if bmi < 23:
        return "healthy"
    if bmi < 25:
        return "overweight"
    return "obese"


def _pretty(tag: str) -> str:
    return tag.replace("_", " ")


def compute_targets(p: ProfileInput) -> Computed:
    advisories: list[Advisory] = []

    def advise(level: str, code: str, message: str) -> None:
        advisories.append(Advisory(level=level, code=code, message=message))

    minor = p.age < 18
    conditions = set(p.restrictions) & MEDICAL_CONDITIONS

    # ---- BMI ----
    bmi = round(p.weight_kg / (p.height_cm / 100) ** 2, 1)
    category = None if minor else bmi_category(bmi)

    # ---- Energy ----
    sex_const = SEX_CONSTANT.get(p.gender, SEX_CONSTANT_UNSPECIFIED)
    bmr = 10 * p.weight_kg + 6.25 * p.height_cm - 5 * p.age + sex_const
    tdee = bmr * ACTIVITY_MULTIPLIER[p.activity_level]

    # ---- Calorie adjustment, with safeguards ----
    adjust = 0.0
    pregnancy = conditions & {"pregnant", "breastfeeding"}
    if pregnancy:
        advise("warn", "pregnancy",
               "These targets do not include the extra needs of pregnancy or breastfeeding, and no weight "
               "goal is applied. Please follow your doctor's or dietitian's advice.")
    elif p.goal == "weight_loss":
        if "history_of_eating_disorder" in conditions:
            advise("warn", "no_deficit_ed",
                   "No calorie reduction is applied because of your history. If food or weight feels "
                   "stressful, please talk to a doctor or counsellor.")
        elif category == "underweight":
            advise("warn", "no_deficit_underweight",
                   "Your BMI is below the healthy range, so no calorie reduction is applied.")
        else:
            adjust = DEFICIT
    elif p.goal in ("weight_gain", "muscle_building"):
        if p.goal == "weight_gain" and category == "obese":
            advise("info", "no_surplus_high_bmi",
                   "Your BMI is above the healthy range, so no calorie surplus is applied. A doctor or "
                   "dietitian can help decide what is right for you.")
        else:
            adjust = SURPLUS

    kcal_raw = tdee * (1 + adjust)
    if adjust < 0:
        floor = CALORIE_FLOOR.get(p.gender, CALORIE_FLOOR_UNSPECIFIED)
        kcal_value = min(tdee, max(kcal_raw, floor))
        if kcal_value > kcal_raw:
            advise("info", "calorie_floor",
                   f"A minimum of about {floor} kcal/day is applied for safety, so your reduction is smaller.")
    else:
        kcal_value = kcal_raw
    kcal = round(kcal_value)
    effective_adjust = round((kcal / tdee - 1) * 100, 1) if tdee else 0.0

    # ---- Protein ----
    if minor:
        per_kg = PROTEIN_MINOR_G_PER_KG
    elif "kidney_disease" in conditions:
        per_kg = PROTEIN_KIDNEY_G_PER_KG
        advise("warn", "kidney_protein",
               "Because you selected kidney disease, no high-protein target is applied. Ask your doctor how much protein is right for you.")
    else:
        per_kg = PROTEIN_G_PER_KG[p.goal]
        if "higher_protein" in p.preferences:
            per_kg = min(per_kg + PROTEIN_BOOST, PROTEIN_MAX_G_PER_KG)
    protein_g = round(min(per_kg * p.weight_kg, PROTEIN_MAX_KCAL_SHARE * kcal / 4))

    # ---- Fat, fiber, carbs ----
    fat_g = round(FAT_KCAL_SHARE * kcal / 9)
    fiber = FIBER_G_PER_1000_KCAL * kcal / 1000
    if "higher_fiber" in p.preferences:
        fiber *= FIBER_BOOST
    fiber_g = round(fiber)
    carb_g = max(0, round((kcal - 4 * protein_g - 9 * fat_g) / 4))

    # ---- Other advisories ----
    if minor:
        advise("warn", "minor",
               "You are under 18, and your needs change quickly while you grow. These numbers are rough "
               "estimates and no BMI category is shown. Please talk to a doctor or dietitian about your needs.")
    elif category == "underweight":
        advise("info", "bmi_low",
               "Your BMI is below the healthy range on this scale. Consider speaking with a doctor or dietitian.")
    elif category == "obese":
        advise("info", "bmi_high",
               "BMI does not measure body composition, so it can over- or under-state health risk. "
               "A doctor can give you a fuller picture.")

    other_conditions = sorted(conditions - {"pregnant", "breastfeeding"})
    if other_conditions:
        names = ", ".join(_pretty(c) for c in other_conditions)
        advise("warn", "medical",
               f"You selected: {names}. These targets are general estimates and are not tailored to your "
               "condition. Please follow your doctor's or dietitian's advice.")

    return Computed(
        bmi=bmi,
        bmi_category=category,
        bmi_scale=BMI_SCALE,
        bmr=round(bmr),
        tdee=round(tdee),
        kcal_adjustment_pct=effective_adjust,
        kcal=kcal,
        protein_g=protein_g,
        carb_g=carb_g,
        fat_g=fat_g,
        fiber_g=fiber_g,
        advisories=advisories,
    )
