"""Choices shown in the onboarding / profile forms.
The frontend loads these from GET /api/profile/options, so the lists live in ONE place."""

OPTIONS = {
    "genders": [
        {"value": "male", "label": "Male"},
        {"value": "female", "label": "Female"},
        {"value": "other", "label": "Other"},
        {"value": "prefer_not_to_say", "label": "Prefer not to say"},
    ],
    "diet_types": [
        {"value": "vegetarian", "label": "Vegetarian", "description": "No meat, fish or eggs"},
        {"value": "vegan", "label": "Vegan", "description": "No animal products"},
        {"value": "eggetarian", "label": "Eggetarian", "description": "Vegetarian plus eggs"},
        {"value": "non_vegetarian", "label": "Non-vegetarian", "description": "Includes meat and fish"},
    ],
    "activity_levels": [
        {"value": "sedentary", "label": "Sedentary", "description": "Little or no exercise, desk job"},
        {"value": "lightly_active", "label": "Lightly active", "description": "Light exercise 1-3 days a week"},
        {"value": "moderately_active", "label": "Moderately active", "description": "Exercise 3-5 days a week"},
        {"value": "very_active", "label": "Very active", "description": "Hard exercise 6-7 days a week"},
    ],
    "goals": [
        {"value": "general_healthy_eating", "label": "General healthy eating", "description": "Eat a balanced diet", "minor_allowed": True},
        {"value": "maintenance", "label": "Maintain weight", "description": "Stay at your current weight", "minor_allowed": True},
        {"value": "weight_loss", "label": "Lose weight", "description": "A gentle, moderate calorie reduction", "minor_allowed": False},
        {"value": "weight_gain", "label": "Gain weight", "description": "A modest calorie surplus", "minor_allowed": False},
        {"value": "muscle_building", "label": "Build muscle", "description": "Higher protein with a modest surplus", "minor_allowed": False},
    ],
    # `medical: True` items trigger an advisory and disable risky adjustments.
    "restrictions": [
        {"value": "diabetes", "label": "Diabetes", "medical": True},
        {"value": "hypertension", "label": "High blood pressure", "medical": True},
        {"value": "high_cholesterol", "label": "High cholesterol", "medical": True},
        {"value": "heart_disease", "label": "Heart disease", "medical": True},
        {"value": "kidney_disease", "label": "Kidney disease", "medical": True},
        {"value": "thyroid_disorder", "label": "Thyroid disorder", "medical": True},
        {"value": "pregnant", "label": "Pregnant", "medical": True},
        {"value": "breastfeeding", "label": "Breastfeeding", "medical": True},
        {"value": "history_of_eating_disorder", "label": "History of an eating disorder", "medical": True},
        {"value": "gluten_free", "label": "Gluten-free", "medical": False},
        {"value": "lactose_intolerant", "label": "Lactose intolerant", "medical": False},
        {"value": "jain", "label": "Jain (no root vegetables)", "medical": False},
        {"value": "no_onion_garlic", "label": "No onion or garlic", "medical": False},
        {"value": "halal", "label": "Halal", "medical": False},
        {"value": "no_beef", "label": "No beef", "medical": False},
        {"value": "no_pork", "label": "No pork", "medical": False},
        {"value": "low_sodium", "label": "Low sodium", "medical": False},
        {"value": "low_sugar", "label": "Low sugar", "medical": False},
    ],
    "allergies": [
        {"value": "peanuts", "label": "Peanuts"},
        {"value": "tree_nuts", "label": "Tree nuts"},
        {"value": "milk", "label": "Milk"},
        {"value": "eggs", "label": "Eggs"},
        {"value": "wheat", "label": "Wheat / gluten"},
        {"value": "soy", "label": "Soy"},
        {"value": "fish", "label": "Fish"},
        {"value": "shellfish", "label": "Shellfish"},
        {"value": "sesame", "label": "Sesame"},
        {"value": "mustard", "label": "Mustard"},
    ],
    "preferences": [
        {"value": "higher_protein", "label": "Higher protein"},
        {"value": "higher_fiber", "label": "Higher fiber"},
    ],
}

MEDICAL_CONDITIONS = {o["value"] for o in OPTIONS["restrictions"] if o["medical"]}
