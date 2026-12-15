from tests.test_auth import register

# Hand check: BMR = 600+1000-125-161 = 1314 ; TDEE = 1314*1.2 = 1576.8 ; weight loss 85% = 1340
PROFILE = {
    "name": "Asha", "age": 25, "gender": "female", "height_cm": 160, "weight_kg": 60,
    "diet_type": "vegetarian", "activity_level": "sedentary",
    "restrictions": ["Gluten Free"], "allergies": ["peanuts", "Peanuts "],
    "goal": "weight_loss", "preferences": ["higher_fiber"],
}


def auth(client, email="a@nutrilens.app"):
    token = register(client, email=email).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_profile_endpoints_require_login(client):
    assert client.get("/api/profile").status_code == 401
    assert client.post("/api/profile", json=PROFILE).status_code == 401


def test_options_are_public_and_complete(client):
    body = client.get("/api/profile/options").json()
    assert {"genders", "diet_types", "activity_levels", "goals", "restrictions", "allergies"} <= body.keys()


def test_no_profile_yet_is_404(client):
    assert client.get("/api/profile", headers=auth(client)).status_code == 404


def test_create_profile_computes_targets_and_completes_onboarding(client):
    h = auth(client)
    r = client.post("/api/profile", json=PROFILE, headers=h)
    assert r.status_code == 201
    body = r.json()
    assert body["computed"]["kcal"] == 1340
    assert body["restrictions"] == ["gluten_free"]      # normalised
    assert body["allergies"] == ["peanuts"]             # de-duplicated
    assert len(body["weight_history"]) == 1
    assert client.get("/api/auth/me", headers=h).json()["onboarding_complete"] is True


def test_second_create_is_409(client):
    h = auth(client)
    client.post("/api/profile", json=PROFILE, headers=h)
    assert client.post("/api/profile", json=PROFILE, headers=h).status_code == 409


def test_minor_cannot_choose_weight_loss(client):
    r = client.post("/api/profile", json={**PROFILE, "age": 16}, headers=auth(client))
    assert r.status_code == 422


def test_under_13_and_bad_ranges_are_rejected(client):
    h = auth(client)
    for bad in ({"age": 9}, {"height_cm": 20}, {"weight_kg": 900}, {"name": "  "}, {"diet_type": "carnivore"}):
        assert client.post("/api/profile", json={**PROFILE, **bad}, headers=h).status_code == 422


def test_patch_weight_recalculates_and_records_history(client):
    h = auth(client)
    client.post("/api/profile", json=PROFILE, headers=h)
    r = client.patch("/api/profile", json={"weight_kg": 58}, headers=h)
    assert r.status_code == 200
    body = r.json()
    assert body["weight_kg"] == 58
    assert len(body["weight_history"]) == 2
    assert body["computed"]["kcal"] != 1340


def test_patch_without_weight_change_adds_no_history(client):
    h = auth(client)
    client.post("/api/profile", json=PROFILE, headers=h)
    body = client.patch("/api/profile", json={"goal": "maintenance"}, headers=h).json()
    assert len(body["weight_history"]) == 1 and body["goal"] == "maintenance"


def test_patch_cannot_make_a_minor_lose_weight(client):
    h = auth(client)
    client.post("/api/profile", json={**PROFILE, "age": 16, "goal": "maintenance"}, headers=h)
    assert client.patch("/api/profile", json={"goal": "weight_loss"}, headers=h).status_code == 422


def test_calculate_previews_without_saving(client):
    h = auth(client)
    r = client.post("/api/profile/calculate", json=PROFILE, headers=h)
    assert r.status_code == 200 and r.json()["kcal"] == 1340
    assert client.get("/api/profile", headers=h).status_code == 404


def test_users_only_see_their_own_profile(client):
    h1, h2 = auth(client, "one@nutrilens.app"), auth(client, "two@nutrilens.app")
    client.post("/api/profile", json={**PROFILE, "name": "One"}, headers=h1)
    client.post("/api/profile", json={**PROFILE, "name": "Two"}, headers=h2)
    assert client.get("/api/profile", headers=h1).json()["name"] == "One"
    assert client.get("/api/profile", headers=h2).json()["name"] == "Two"
