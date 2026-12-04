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


def test_hint_channel_guesser_asks_setter_replies() -> None:
    api = client()
    created = api.post("/rooms", json={"player_name": "Maya"}).json()
    code = created["room"]["code"]
    host_id = created["player_id"]
    guest_id = api.post(f"/rooms/{code}/join", json={"player_name": "Leo"}).json()[
        "player_id"
    ]

    api.post(
        f"/rooms/{code}/word",
        headers={"X-Player-Id": host_id},
        json={"word": "orchard"},
    )

    asked = api.post(
        f"/rooms/{code}/hint-request",
        headers={"X-Player-Id": guest_id},
    )
    assert asked.status_code == 200
    assert asked.json()["current_round"]["hint_requested"] is True
    assert asked.json()["current_round"]["hint_text"] is None

    typing = api.post(
        f"/rooms/{code}/hint-typing",
        headers={"X-Player-Id": host_id},
        json={"typing": True},
    )
    assert typing.status_code == 200
    assert typing.json()["current_round"]["hint_typing"] is True

    sent = api.post(
        f"/rooms/{code}/hint",
        headers={"X-Player-Id": host_id},
        json={"text": "It’s a kind of fruit"},
    )
    assert sent.status_code == 200
    body = sent.json()["current_round"]
    assert body["hint_text"] == "It’s a kind of fruit"
    assert body["hint_requested"] is False
    assert body["hint_typing"] is False

    # Wrong role rejected
    bad = api.post(
        f"/rooms/{code}/hint",
        headers={"X-Player-Id": guest_id},
        json={"text": "nope"},
    )
    assert bad.status_code == 400


def test_set_word_allows_spaces_rejects_punctuation() -> None:
    api = client()
    created = api.post("/rooms", json={"player_name": "Maya"}).json()
    code = created["room"]["code"]
    host_id = created["player_id"]
    api.post(f"/rooms/{code}/join", json={"player_name": "Leo"})

    phrase = api.post(
        f"/rooms/{code}/word",
        headers={"X-Player-Id": host_id},
        json={"word": "  ice   cream "},
    )
    assert phrase.status_code == 200
    assert phrase.json()["current_round"]["masked_word"] == "___ _____"

    # Fresh room for rejection cases
    created2 = api.post("/rooms", json={"player_name": "Maya"}).json()
    code2 = created2["room"]["code"]
    host2 = created2["player_id"]
    api.post(f"/rooms/{code2}/join", json={"player_name": "Leo"})

    punct = api.post(
        f"/rooms/{code2}/word",
        headers={"X-Player-Id": host2},
        json={"word": "ice-cream"},
    )
    assert punct.status_code == 422
