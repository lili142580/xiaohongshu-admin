from typing import Any

from fastapi import APIRouter, Cookie, Response

from core.config import SESSION_COOKIE
from core.response import success
from schemas.requests import LoginRequest
from services import auth_service


router = APIRouter(prefix="/api")


@router.post("/login")
def login(body: LoginRequest, response: Response) -> dict[str, Any]:
    data = auth_service.login(body.username, body.password, response)
    return success(data=data, msg="登录成功")


@router.post("/logout")
def logout(response: Response, xhs_console_session: str | None = Cookie(default=None)) -> dict[str, Any]:
    auth_service.logout(xhs_console_session, response)
    return success(data=None, msg="退出成功")


@router.get("/me")
def me(xhs_console_session: str | None = Cookie(default=None)) -> dict[str, Any]:
    return success(data=auth_service.current_user(xhs_console_session), msg="获取当前用户成功")
