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

def test_ai_and_send_need_owner_and_approval(monkeypatch):
    c = TestClient(app)
    c.post("/api/v1/auth/register", json={"email": "o@x.com", "password": "password123", "name": "n", "company": "c"})
    body = {"agent": "Research", "objective": "grow my agency"}
    assert c.post("/api/v1/ai/run", json=body).status_code == 403
    monkeypatch.setenv("OWNER_EMAIL", "o@x.com")
    monkeypatch.setattr("app.connect.ask", lambda *_: "line")
    assert c.post("/api/v1/ai/run", json=body).json() == {"text": "line"}
    assert c.post("/api/v1/slack/send", json={"text": "hi"}).status_code == 422

def test_agent_chat(monkeypatch):
    c = TestClient(app)
    c.post("/api/v1/auth/register", json={"email": "chat@x.com", "password": "password123", "name": "n", "company": "c"})
    monkeypatch.setenv("OWNER_EMAIL", "chat@x.com")
    monkeypatch.setattr("app.connect.ask", lambda *_: "hello")
    assert c.post("/api/v1/ai/chat", json={"agent": "Sales", "message": "hi"}).json() == {"text": "hello"}
