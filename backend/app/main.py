import hashlib, hmac, json, os, re, secrets, time
from typing import Any
from fastapi import Cookie, Depends, FastAPI, HTTPException, Response
from pydantic import BaseModel, Field
from sqlalchemy import Column, Float, Integer, MetaData, String, Table, Text, create_engine, delete, insert, select
from sqlalchemy.exc import IntegrityError

engine = create_engine(os.getenv("DATABASE_URL", "sqlite:///founderos.db"))
meta = MetaData()
users = Table("users", meta, Column("id", Integer, primary_key=True), Column("email", String(200), unique=True), Column("name", String(80)), Column("company", String(80)), Column("password", String(200)))
sessions = Table("sessions", meta, Column("token", String(64), primary_key=True), Column("user_id", Integer), Column("expires", Float))
records = Table("records", meta, Column("user_id", Integer, primary_key=True), Column("key", String(100), primary_key=True), Column("value", Text))
meta.create_all(engine)
app = FastAPI(title="FounderOS API")
attempts: dict[str, list[float]] = {}
WEEK = 7 * 86400

class Login(BaseModel):
    email: str = Field(pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$", max_length=200)
    password: str = Field(min_length=8, max_length=128)

class Register(Login):
    name: str = Field(min_length=1, max_length=80)
    company: str = Field(min_length=1, max_length=80)

class Value(BaseModel):
    value: Any

sha = lambda s: hashlib.sha256(s.encode()).hexdigest()
def hashed(password: str, salt: str) -> str:
    return salt + "$" + hashlib.scrypt(password.encode(), salt=bytes.fromhex(salt), n=2**14, r=8, p=1).hex()

def start(response: Response, user_id: int):
    token = secrets.token_urlsafe(32)
    with engine.begin() as db:
        db.execute(insert(sessions).values(token=sha(token), user_id=user_id, expires=time.time() + WEEK))
    response.set_cookie("session", token, max_age=WEEK, httponly=True, samesite="lax", secure=os.getenv("COOKIE_SECURE") == "1")

def current(session: str | None = Cookie(None)):
    with engine.connect() as db:
        row = db.execute(select(users).join(sessions, sessions.c.user_id == users.c.id).where(sessions.c.token == sha(session or ""), sessions.c.expires > time.time())).first()
    if not row:
        raise HTTPException(401, "Not signed in")
    return row

@app.post("/api/v1/auth/register", status_code=201)
def register(body: Register, response: Response):
    try:
        with engine.begin() as db:
            uid = db.execute(insert(users).values(email=body.email.lower(), name=body.name, company=body.company, password=hashed(body.password, secrets.token_hex(16)))).inserted_primary_key[0]
    except IntegrityError:
        raise HTTPException(409, "That email is already registered")
    start(response, uid)
    return {"ok": True}

@app.post("/api/v1/auth/login")
def login(body: Login, response: Response):
    email = body.email.lower()
    recent = [t for t in attempts.get(email, []) if t > time.time() - 300]
    if len(recent) >= 5:
        raise HTTPException(429, "Too many attempts. Wait 5 minutes.")
    with engine.connect() as db:
        user = db.execute(select(users).where(users.c.email == email)).first()
    if not user or not hmac.compare_digest(user.password, hashed(body.password, user.password.split("$")[0])):
        attempts[email] = recent + [time.time()]
        raise HTTPException(401, "Wrong email or password")
    start(response, user.id)
    return {"ok": True}

@app.post("/api/v1/auth/logout")
def logout(response: Response, session: str | None = Cookie(None)):
    with engine.begin() as db:
        db.execute(delete(sessions).where(sessions.c.token == sha(session or "")))
    response.delete_cookie("session")
    return {"ok": True}

@app.get("/api/v1/auth/me")
def me(user=Depends(current)):
    return {"name": user.name, "company": user.company, "email": user.email}

@app.get("/api/v1/data")
def read_all(user=Depends(current)):
    with engine.connect() as db:
        return {r.key: r.value for r in db.execute(select(records).where(records.c.user_id == user.id))}

@app.put("/api/v1/data/{key}")
def write(key: str, body: Value, user=Depends(current)):
    text = body.value if isinstance(body.value, str) else json.dumps(body.value)
    if not re.fullmatch(r"founderos\.[\w.-]{1,80}", key) or len(text) > 500_000:
        raise HTTPException(422, "Invalid data")
    with engine.begin() as db:
        db.execute(delete(records).where(records.c.user_id == user.id, records.c.key == key))
        db.execute(insert(records).values(user_id=user.id, key=key, value=text))
    return {"ok": True}

from app.connect import build
app.include_router(build(current))
