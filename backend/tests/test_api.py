import os, tempfile
os.environ["DATABASE_URL"] = "sqlite:///" + tempfile.mktemp()
from fastapi.testclient import TestClient
from app.main import app

def test_auth_and_isolation():
    a, b = TestClient(app), TestClient(app)
    for c, mail in ((a, "a@x.com"), (b, "b@x.com")):
        assert c.post("/api/v1/auth/register", json={"email": mail, "password": "password123", "name": "n", "company": "c"}).status_code == 201
    assert a.put("/api/v1/data/founderos.tasks", json={"value": "[1]"}).status_code == 200
    assert a.get("/api/v1/data").json() == {"founderos.tasks": "[1]"}
    assert b.get("/api/v1/data").json() == {}
    a.post("/api/v1/auth/logout")
    assert a.get("/api/v1/data").status_code == 401
