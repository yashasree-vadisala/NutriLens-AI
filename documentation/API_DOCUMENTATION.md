# NutriLens AI: API Documentation

Interactive docs are generated automatically at **http://localhost:8000/docs** (Swagger) once the backend runs.
All endpoints are prefixed with `/api`. Protected endpoints need the header `Authorization: Bearer <token>`.

## Health
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | No | `200 {"status":"ok","database":"ok"}`, or `503` if MongoDB is unreachable |

## Authentication
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | No | Create an account and return a token |
| POST | `/api/auth/login` | No | JSON login used by the React app |
| POST | `/api/auth/token` | No | Form login used only by the Swagger "Authorize" button (`username` = email) |
| GET | `/api/auth/me` | Yes | Current user |

**Register / login request**
```json
{ "email": "student@example.com", "password": "GoodPass123" }
```
Password rules: 8 to 72 characters, at least one letter and one number.

**Response (201 on register, 200 on login)**
```json
{
  "access_token": "<jwt>",
  "token_type": "bearer",
  "user": { "id": "...", "email": "student@example.com", "onboarding_complete": false, "created_at": "2026-12-14T12:00:00Z" }
}
```

**Errors**
| Status | When | `detail` |
|---|---|---|
| 401 | Wrong email or password (same message for both) | "Incorrect email or password." |
| 401 | Missing, invalid or expired token | "Your session is invalid or has expired. Please log in again." |
| 409 | Email already registered | "An account with this email already exists. Try logging in." |
| 422 | Validation failed (bad email, weak password) | list of field errors |

## Profile (all except `/options` need a token)
| Method | Path | Description |
|---|---|---|
| GET | `/api/profile/options` | Public. Choices for the forms (diets, goals, restrictions, ...) |
| POST | `/api/profile/calculate` | Preview BMI and targets for the given details. **Saves nothing.** |
| GET | `/api/profile` | Your profile with computed targets (404 if not set up yet) |
| POST | `/api/profile` | Create your profile (onboarding). Marks `onboarding_complete = true`. 409 if it exists |
| PATCH | `/api/profile` | Change any subset of fields, e.g. `{"weight_kg": 58}`. Targets are recalculated; a changed weight is added to `weight_history` |

**Profile fields:** `name`, `age` (13-100), `gender?`, `height_cm` (100-250), `weight_kg` (25-300), `diet_type`, `activity_level`,
`restrictions[]`, `allergies[]`, `goal`, `preferences[]`.
Restrictions and allergies are normalised to snake_case (`"Tree Nuts"` becomes `tree_nuts`) so later features can match them reliably.

**Computed block (returned with every profile):**
```json
{ "bmi": 22.9, "bmi_category": "healthy", "bmi_scale": "WHO Asia-Pacific",
  "bmr": 1674, "tdee": 2594, "kcal_adjustment_pct": 0.0,
  "kcal": 2594, "protein_g": 63, "carb_g": 410, "fat_g": 78, "fiber_g": 36,
  "advisories": [{ "level": "warn", "code": "medical", "message": "..." }] }
```
`bmi_category` is `null` for under-18s. Formulas and safeguards are documented at the top of `backend/app/services/targets.py`.

**Safeguards enforced by the server:** under-18s may only choose maintenance or general healthy eating (422 otherwise);
no calorie reduction for pregnancy, breastfeeding, a history of eating disorder, or an underweight BMI; weight-loss calories
never fall below a floor; kidney disease removes the high-protein target; any medical condition adds an advisory.
