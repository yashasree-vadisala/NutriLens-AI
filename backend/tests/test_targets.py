"""Hand-checked tests for the BMI / nutrition-target engine.
Each expected number was calculated by hand (the working is in the comments)."""
from app.schemas.profile import ProfileInput
from app.services.targets import compute_targets


def make(**overrides):
    base = dict(name="Test", age=25, gender="male", height_cm=175, weight_kg=70,
                diet_type="vegetarian", activity_level="moderately_active", goal="maintenance")
    base.update(overrides)
    return ProfileInput(**base)


def test_maintenance_male_hand_checked():
    # BMI = 70 / 1.75^2 = 22.857 -> 22.9 -> healthy (< 23)
    # BMR = 10*70 + 6.25*175 - 5*25 + 5 = 700 + 1093.75 - 125 + 5 = 1673.75
    # TDEE = 1673.75 * 1.55 = 2594.3 -> 2594
    # protein = 0.9 * 70 = 63 | fat = 0.27*2594/9 = 77.8 -> 78 | fiber = 14*2.594 = 36.3 -> 36
    # carbs = (2594 - 4*63 - 9*78) / 4 = (2594 - 252 - 702) / 4 = 410
    c = compute_targets(make())
    assert c.bmi == 22.9 and c.bmi_category == "healthy"
    assert (c.bmr, c.tdee, c.kcal) == (1674, 2594, 2594)
    assert (c.protein_g, c.fat_g, c.fiber_g, c.carb_g) == (63, 78, 36, 410)
    assert c.kcal_adjustment_pct == 0


def test_weight_loss_female_hand_checked():
    # BMI = 60 / 1.6^2 = 23.4 -> overweight (23 to 24.9)
    # BMR = 600 + 1000 - 150 - 161 = 1289 | TDEE = 1289 * 1.2 = 1546.8
    # kcal = 1546.8 * 0.85 = 1314.8 -> 1315 (above the 1200 floor)
    # protein = 1.2 * 60 = 72 | fat = 0.27*1315/9 = 39.5 -> 39 | fiber = 18.4 -> 18
    # carbs = (1315 - 288 - 351) / 4 = 169
    c = compute_targets(make(gender="female", age=30, height_cm=160, weight_kg=60,
                             activity_level="sedentary", goal="weight_loss"))
    assert c.bmi == 23.4 and c.bmi_category == "overweight"
    assert c.kcal == 1315 and c.kcal_adjustment_pct == -15.0
    assert (c.protein_g, c.fat_g, c.fiber_g, c.carb_g) == (72, 39, 18, 169)


def test_weight_loss_never_goes_below_calorie_floor():
    # TDEE = (450 + 937.5 - 110 - 161) * 1.2 = 1339.8 ; 85% = 1138.8 < 1200 floor
    c = compute_targets(make(gender="female", age=22, height_cm=150, weight_kg=45,
                             activity_level="sedentary", goal="weight_loss"))
    assert c.kcal == 1200
    assert any(a.code == "calorie_floor" for a in c.advisories)


def test_underweight_user_gets_no_deficit():
    c = compute_targets(make(height_cm=180, weight_kg=55, goal="weight_loss"))  # BMI 17.0
    assert c.bmi_category == "underweight"
    assert c.kcal == c.tdee
    assert any(a.code == "no_deficit_underweight" for a in c.advisories)


def test_eating_disorder_history_gets_no_deficit():
    c = compute_targets(make(goal="weight_loss", height_cm=165, weight_kg=75,
                             restrictions=["history_of_eating_disorder"]))
    assert c.kcal == c.tdee
    assert any(a.code == "no_deficit_ed" for a in c.advisories)


def test_pregnancy_gets_no_weight_goal_and_a_warning():
    c = compute_targets(make(gender="female", goal="weight_loss", restrictions=["pregnant"]))
    assert c.kcal == c.tdee
    assert any(a.code == "pregnancy" for a in c.advisories)


def test_muscle_building_surplus_and_protein():
    # kcal = 2594.3 * 1.10 = 2853.7 -> 2854 ; protein = 1.6 * 70 = 112
    c = compute_targets(make(goal="muscle_building"))
    assert c.kcal == 2854 and c.protein_g == 112


def test_higher_protein_preference_adds_0_2_g_per_kg():
    c = compute_targets(make(preferences=["higher_protein"]))  # (0.9 + 0.2) * 70 = 77
    assert c.protein_g == 77


def test_kidney_disease_removes_protein_boost():
    c = compute_targets(make(goal="muscle_building", preferences=["higher_protein"],
                             restrictions=["kidney_disease"]))
    assert c.protein_g == 56  # 0.8 * 70
    assert any(a.code == "kidney_protein" for a in c.advisories)


def test_medical_condition_adds_advisory():
    c = compute_targets(make(restrictions=["diabetes"]))
    assert any(a.code == "medical" and "diabetes" in a.message for a in c.advisories)


def test_minor_has_no_bmi_category_and_a_warning():
    c = compute_targets(make(age=16, goal="general_healthy_eating"))
    assert c.bmi_category is None
    assert any(a.code == "minor" for a in c.advisories)


def test_unspecified_gender_uses_midpoint_constant():
    # BMR = 700 + 1093.75 - 125 - 78 = 1590.75
    assert compute_targets(make(gender=None)).bmr == 1591


def test_carbs_are_the_remaining_calories():
    c = compute_targets(make())
    assert abs((4 * c.protein_g + 9 * c.fat_g + 4 * c.carb_g) - c.kcal) <= 6
