"""HTTP-level checks so create/join failures are caught before Pages/phone."""

from fastapi.testclient import TestClient

from app.main import create_app


def client() -> TestClient:
    return TestClient(create_app())


def test_health() -> None:
    res = client().get("/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok"}


def test_create_room_returns_session() -> None:
    res = client().post("/rooms", json={"player_name": "Maya"})
    assert res.status_code == 201
    body = res.json()
    assert body["player_id"]
    assert body["room"]["code"]
    assert body["room"]["game_id"] == "wilting-flower"
    assert body["room"]["status"] == "waiting"
    assert body["room"]["you_are"] == "host"


def test_create_rejects_blank_name() -> None:
    res = client().post("/rooms", json={"player_name": "   "})
    assert res.status_code == 422


def test_join_and_play_round() -> None:
    api = client()
    created = api.post("/rooms", json={"player_name": "Maya"}).json()
    code = created["room"]["code"]
    host_id = created["player_id"]

    joined = api.post(f"/rooms/{code}/join", json={"player_name": "Leo"})
    assert joined.status_code == 201
    guest_id = joined.json()["player_id"]

    word = api.post(
        f"/rooms/{code}/word",
        headers={"X-Player-Id": host_id},
        json={"word": "bee"},
    )
    assert word.status_code == 200
    assert word.json()["current_round"]["phase"] == "guessing"

    guess = api.post(
        f"/rooms/{code}/guesses",
        headers={"X-Player-Id": guest_id},
        json={"letter": "b"},
    )
    assert guess.status_code == 200
    assert guess.json()["current_round"]["masked_word"].startswith("B")


def test_join_unknown_room_404() -> None:
    res = client().post("/rooms/ZZZZ/join", json={"player_name": "Leo"})
    assert res.status_code == 404


def test_third_player_rejected() -> None:
    api = client()
    code = api.post("/rooms", json={"player_name": "Maya"}).json()["room"]["code"]
    assert api.post(f"/rooms/{code}/join", json={"player_name": "Leo"}).status_code == 201
    full = api.post(f"/rooms/{code}/join", json={"player_name": "Sam"})
    assert full.status_code == 400
    assert "full" in full.json()["detail"]
