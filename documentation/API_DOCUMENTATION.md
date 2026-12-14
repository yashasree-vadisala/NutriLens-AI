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
