def test_health_and_root(client):
    assert client.get("/health").json() == {"status": "ok"}

    root = client.get("/")
    assert root.status_code == 200
    assert root.json()["name"] == "AppMonitor"


def test_login_success_and_failure(client):
    success = client.post(
        "/auth/login",
        data={"username": "admin", "password": "admin"},
    )
    assert success.status_code == 200
    assert success.json()["username"] == "admin"
    assert success.json()["access_token"]

    failure = client.post(
        "/auth/login",
        data={"username": "admin", "password": "wrong"},
    )
    assert failure.status_code == 401


def test_monitors_require_authentication(client):
    response = client.get("/monitors/")
    assert response.status_code == 401


def test_monitor_crud(client, auth_headers):
    create = client.post(
        "/monitors/",
        headers=auth_headers,
        json={
            "name": "Example",
            "url": "https://example.com",
            "method": "GET",
            "expected_status": 200,
            "check_interval_seconds": 30,
        },
    )
    assert create.status_code == 201
    monitor = create.json()
    assert monitor["name"] == "Example"

    monitor_id = monitor["id"]

    update = client.put(
        f"/monitors/{monitor_id}",
        headers=auth_headers,
        json={"name": "Updated", "is_enabled": False},
    )
    assert update.status_code == 200
    assert update.json()["name"] == "Updated"
    assert update.json()["is_enabled"] is False

    listing = client.get("/monitors/", headers=auth_headers)
    assert listing.status_code == 200
    assert len(listing.json()) == 1

    delete = client.delete(
        f"/monitors/{monitor_id}",
        headers=auth_headers,
    )
    assert delete.status_code == 204
    assert client.get(
        f"/monitors/{monitor_id}",
        headers=auth_headers,
    ).status_code == 404


def test_change_password(client, auth_headers):
    response = client.post(
        "/auth/change-password",
        headers=auth_headers,
        json={
            "old_password": "admin",
            "new_password": "new-password",
        },
    )
    assert response.status_code == 200

    login = client.post(
        "/auth/login",
        data={"username": "admin", "password": "new-password"},
    )
    assert login.status_code == 200
