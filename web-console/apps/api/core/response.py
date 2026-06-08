from typing import Any

from fastapi import Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse


def success(data: Any = None, msg: str = "操作成功", code: int = 200) -> dict[str, Any]:
    return {"code": code, "msg": msg, "data": data}


class ApiError(Exception):
    def __init__(self, msg: str, code: int = 500, status_code: int = 200, data: Any = None) -> None:
        self.msg = msg
        self.code = code
        self.status_code = status_code
        self.data = data


async def api_error_handler(_: Request, exc: ApiError) -> JSONResponse:
    return JSONResponse(
        status_code=exc.status_code,
        content=success(data=exc.data, msg=exc.msg, code=exc.code),
    )


async def validation_error_handler(_: Request, exc: RequestValidationError) -> JSONResponse:
    return JSONResponse(
        status_code=422,
        content=success(data=exc.errors(), msg="参数校验失败", code=422),
    )


async def unexpected_error_handler(_: Request, exc: Exception) -> JSONResponse:
    return JSONResponse(
        status_code=500,
        content=success(data=None, msg=str(exc) or "服务器内部错误", code=500),
    )
