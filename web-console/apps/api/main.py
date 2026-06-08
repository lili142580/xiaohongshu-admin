from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware

from core.config import CORS_ORIGIN
from core.response import ApiError, api_error_handler, unexpected_error_handler, validation_error_handler
from routes import auth, health, xhs


def create_app() -> FastAPI:
    app = FastAPI(title="小红书本地管理台 API")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[CORS_ORIGIN],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    app.add_exception_handler(ApiError, api_error_handler)
    app.add_exception_handler(RequestValidationError, validation_error_handler)
    app.add_exception_handler(Exception, unexpected_error_handler)
    app.include_router(health.router)
    app.include_router(auth.router)
    app.include_router(xhs.router)
    return app


app = create_app()
