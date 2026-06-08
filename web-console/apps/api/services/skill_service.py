import json
import subprocess
import uuid
from pathlib import Path
from typing import Any

from core.config import PYTHON_CMD, TEXT_DIR, discover_skill_dir
from core.response import ApiError


def cli_path() -> Path:
    skill_dir = discover_skill_dir()
    path = skill_dir / "scripts" / "cli.py"
    if not path.exists():
        raise ApiError(f"未在 {path} 找到技能 CLI，请将 XHS_SKILL_DIR 指向 xiaohongshu-skills 目录。", code=503, status_code=503)
    return path


def skill_health(admin_username: str) -> dict[str, Any]:
    skill_dir = discover_skill_dir()
    cli = skill_dir / "scripts" / "cli.py"
    return {
        "ok": True,
        "admin_username": admin_username,
        "skill_dir": str(skill_dir),
        "cli_exists": cli.exists(),
    }


def run_cli(args: list[str], timeout: int = 120) -> dict[str, Any]:
    skill_dir = discover_skill_dir()
    command = [*PYTHON_CMD, str(cli_path()), *args]
    completed = subprocess.run(
        command,
        cwd=str(skill_dir),
        capture_output=True,
        text=True,
        timeout=timeout,
        encoding="utf-8",
        errors="replace",
    )
    stdout = completed.stdout.strip()
    stderr = completed.stderr.strip()
    payload: Any
    try:
        payload = json.loads(stdout) if stdout else {}
    except json.JSONDecodeError:
        payload = {"raw": stdout}
    return {
        "ok": completed.returncode == 0,
        "code": completed.returncode,
        "command": " ".join(command),
        "data": payload,
        "stderr": stderr,
    }


def write_text_file(prefix: str, content: str) -> Path:
    path = TEXT_DIR / f"{prefix}-{uuid.uuid4().hex}.txt"
    path.write_text(content, encoding="utf-8")
    return path
