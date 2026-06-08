import os
import shlex
from pathlib import Path

from dotenv import load_dotenv


BASE_DIR = Path(__file__).resolve().parents[1]
ENV_FILE = BASE_DIR / ".env"
RUNTIME_DIR = BASE_DIR / "runtime"
UPLOAD_DIR = RUNTIME_DIR / "uploads"
TEXT_DIR = RUNTIME_DIR / "texts"
AUTH_FILE = BASE_DIR / "auth.json"
SESSION_COOKIE = "xhs_console_session"

for directory in (UPLOAD_DIR, TEXT_DIR):
    directory.mkdir(parents=True, exist_ok=True)


def reload_env() -> None:
    load_dotenv(ENV_FILE, override=True)


def env(name: str, default: str) -> str:
    return os.environ.get(name, default)


def resolve_config_path(value: str) -> Path:
    path = Path(value)
    if path.is_absolute():
        return path.resolve()
    return (BASE_DIR / path).resolve()


def configured_skill_dir() -> Path:
    reload_env()
    return resolve_config_path(env("XHS_SKILL_DIR", "../../xiaohongshu-skills"))


def discover_skill_dir() -> Path:
    configured = configured_skill_dir()
    candidates = [
        configured,
        BASE_DIR.parent / "xiaohongshu-skills",
        BASE_DIR.parent.parent / "xiaohongshu-skills",
        BASE_DIR.parent.parent.parent / "xiaohongshu-skills",
    ]
    for candidate in candidates:
        if (candidate / "scripts" / "cli.py").exists():
            return candidate.resolve()
    return configured


reload_env()

ADMIN_USERNAME = env("XHS_ADMIN_USERNAME", "admin")
ADMIN_PASSWORD = env("XHS_ADMIN_PASSWORD", "change-me-now")
PYTHON_BIN = env("XHS_PYTHON", "python")
PYTHON_CMD = shlex.split(PYTHON_BIN, posix=os.name != "nt")
CORS_ORIGIN = env("XHS_CORS_ORIGIN", "http://localhost:5173")
