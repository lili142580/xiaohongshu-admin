from typing import Any

from fastapi import APIRouter

from core.response import success
from services.auth_service import load_auth
from services.skill_service import skill_health


router = APIRouter(prefix="/api")


@router.get("/health")
def health() -> dict[str, Any]:
    username, _ = load_auth()
    return success(data=skill_health(username), msg="获取运行状态成功")
