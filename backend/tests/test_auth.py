EMAIL = "student@nutrilens.app"
PASSWORD = "GoodPass123"


def register(client, email=EMAIL, password=PASSWORD):
    return client.post("/api/auth/register", json={"email": email, "password": password})


def test_register_returns_token_and_user_without_hash(client):
    r = register(client)
    assert r.status_code == 201
    body = r.json()
    assert body["token_type"] == "bearer" and body["access_token"]
    assert body["user"]["email"] == EMAIL
    assert body["user"]["onboarding_complete"] is False
    assert "password" not in r.text and "hash" not in r.text


def test_password_is_stored_hashed(client, fake_db):
    register(client)
    stored = fake_db["users"].docs[0]["password_hash"]
    assert stored != PASSWORD and stored.startswith("$2")


def test_duplicate_email_is_rejected_case_insensitively(client):
    register(client)
    r = register(client, email=EMAIL.upper())
    assert r.status_code == 409


def test_weak_passwords_are_rejected(client):
    for bad in ["short1", "onlyletters", "12345678"]:
        assert register(client, password=bad).status_code == 422


def test_password_longer_than_72_bytes_is_rejected(client):
    assert register(client, password="a1" * 40).status_code == 422


def test_invalid_email_is_rejected(client):
    assert register(client, email="not-an-email").status_code == 422


def test_login_success(client):
    register(client)
    r = client.post("/api/auth/login", json={"email": EMAIL, "password": PASSWORD})
    assert r.status_code == 200 and r.json()["access_token"]


def test_login_wrong_password_and_unknown_email_give_same_error(client):
    register(client)
    wrong = client.post("/api/auth/login", json={"email": EMAIL, "password": "WrongPass999"})
    unknown = client.post("/api/auth/login", json={"email": "nobody@nutrilens.app", "password": PASSWORD})
    assert wrong.status_code == unknown.status_code == 401
    assert wrong.json() == unknown.json()


def test_me_with_valid_token(client):
    token = register(client).json()["access_token"]
    r = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200 and r.json()["email"] == EMAIL


def test_me_without_token_is_401(client):
    assert client.get("/api/auth/me").status_code == 401


def test_me_with_tampered_token_is_401(client):
    token = register(client).json()["access_token"]
    r = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}x"})
    assert r.status_code == 401


def test_swagger_form_login(client):
    register(client)
    r = client.post("/api/auth/token", data={"username": EMAIL, "password": PASSWORD})
    assert r.status_code == 200


def test_health(client):
    assert client.get("/api/health").json() == {"status": "ok", "database": "ok"}


def test_cors_allows_frontend_and_blocks_others(client):
    ok = client.options("/api/auth/login", headers={
        "Origin": "http://localhost:5173", "Access-Control-Request-Method": "POST"})
    assert ok.headers.get("access-control-allow-origin") == "http://localhost:5173"
    bad = client.options("/api/auth/login", headers={
        "Origin": "http://evil.example", "Access-Control-Request-Method": "POST"})
    assert "access-control-allow-origin" not in bad.headers
