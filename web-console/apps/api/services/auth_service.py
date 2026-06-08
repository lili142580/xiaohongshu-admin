import json
import secrets
from datetime import datetime, timedelta, timezone

from fastapi import Response

from core.config import ADMIN_PASSWORD, ADMIN_USERNAME, AUTH_FILE, SESSION_COOKIE, env
from core.response import ApiError


sessions: dict[str, datetime] = {}


def load_auth() -> tuple[str, str]:
    if AUTH_FILE.exists():
        data = json.loads(AUTH_FILE.read_text(encoding="utf-8"))
        return str(data.get("username", "admin")), str(data.get("password", "change-me-now"))
    return env("XHS_ADMIN_USERNAME", ADMIN_USERNAME), env("XHS_ADMIN_PASSWORD", ADMIN_PASSWORD)


def require_session(token: str | None) -> None:
    if not token or token not in sessions:
        raise ApiError("请先登录管理台", code=401, status_code=401)
    if sessions[token] < datetime.now(timezone.utc):
        sessions.pop(token, None)
        raise ApiError("登录会话已过期，请重新登录", code=401, status_code=401)
    sessions[token] = datetime.now(timezone.utc) + timedelta(hours=12)


def login(username: str, password: str, response: Response) -> dict[str, str | bool]:
    admin_username, admin_password = load_auth()
    user_ok = secrets.compare_digest(username, admin_username)
    pass_ok = secrets.compare_digest(password, admin_password)
    if not (user_ok and pass_ok):
        raise ApiError("用户名或密码错误", code=401, status_code=401)

    token = secrets.token_urlsafe(32)
    sessions[token] = datetime.now(timezone.utc) + timedelta(hours=12)
    response.set_cookie(
        SESSION_COOKIE,
        token,
        httponly=True,
        samesite="lax",
        max_age=60 * 60 * 12,
    )
    return {"ok": True, "username": admin_username}


def logout(token: str | None, response: Response) -> None:
    if token:
        sessions.pop(token, None)
    response.delete_cookie(SESSION_COOKIE)


def current_user(token: str | None) -> dict[str, str | bool]:
    require_session(token)
    username, _ = load_auth()
    return {"ok": True, "username": username}
