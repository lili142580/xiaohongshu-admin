from pathlib import Path
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.parse import urlparse
from urllib.request import Request, urlopen

from fastapi import APIRouter, Cookie, File, Form, HTTPException, Query, UploadFile
from fastapi.responses import Response

from core.config import UPLOAD_DIR
from core.response import success
from schemas.requests import CommentRequest, FeedRequest, SearchRequest
from services.auth_service import require_session
from services.skill_service import run_cli, write_text_file


router = APIRouter(prefix="/api/xhs")

_ALLOWED_IMAGE_HOSTS = {"xiaohongshu.com", "xhscdn.com", "xhscdn.net"}
_ALLOWED_IMAGE_HOST_SUFFIXES = (
    ".xiaohongshu.com",
    ".xhscdn.com",
    ".xhscdn.net",
)
_IMAGE_REQUEST_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/137.0.0.0 Safari/537.36"
    ),
    "Accept": "image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8",
    "Referer": "https://www.xiaohongshu.com/",
}


def _normalize_image_url(url: str) -> str:
    trimmed = url.strip()
    if not trimmed:
        raise HTTPException(status_code=400, detail="Missing image URL")
    if trimmed.startswith("//"):
        trimmed = f"https:{trimmed}"

    parsed = urlparse(trimmed)
    if parsed.scheme not in {"http", "https"} or not parsed.netloc:
        raise HTTPException(status_code=400, detail="Invalid image URL")

    hostname = (parsed.hostname or "").lower()
    if not hostname:
        raise HTTPException(status_code=400, detail="Invalid image URL")
    if hostname not in _ALLOWED_IMAGE_HOSTS and not any(
        hostname.endswith(suffix) for suffix in _ALLOWED_IMAGE_HOST_SUFFIXES
    ):
        raise HTTPException(status_code=400, detail="Unsupported image host")

    return trimmed


@router.post("/check-login")
def xhs_check_login(xhs_console_session: str | None = Cookie(default=None)) -> dict[str, Any]:
    require_session(xhs_console_session)
    return success(data=run_cli(["check-login"], timeout=60), msg="检查小红书登录状态成功")


@router.post("/login")
def xhs_login(xhs_console_session: str | None = Cookie(default=None)) -> dict[str, Any]:
    require_session(xhs_console_session)
    return success(data=run_cli(["login"], timeout=180), msg="已打开小红书登录流程")


@router.post("/search")
def xhs_search(body: SearchRequest, xhs_console_session: str | None = Cookie(default=None)) -> dict[str, Any]:
    require_session(xhs_console_session)
    args = ["search-feeds", "--keyword", body.keyword]
    if body.sort_by:
        args.extend(["--sort-by", body.sort_by])
    if body.note_type:
        args.extend(["--note-type", body.note_type])
    return success(data=run_cli(args, timeout=120), msg="搜索完成")


@router.get("/image")
def xhs_image(
    url: str = Query(..., description="Remote image URL"),
    xhs_console_session: str | None = Cookie(default=None),
) -> Response:
    require_session(xhs_console_session)
    normalized_url = _normalize_image_url(url)
    request = Request(normalized_url, headers=_IMAGE_REQUEST_HEADERS)

    try:
        with urlopen(request, timeout=20) as upstream:
            content = upstream.read()
            content_type = upstream.headers.get_content_type() or "image/jpeg"
            cache_control = upstream.headers.get("Cache-Control", "public, max-age=300")
            return Response(
                content=content,
                media_type=content_type,
                headers={"Cache-Control": cache_control},
            )
    except HTTPError as error:
        raise HTTPException(status_code=error.code, detail="Upstream image request failed") from error
    except URLError as error:
        raise HTTPException(status_code=502, detail="Unable to reach upstream image host") from error


@router.post("/detail")
def xhs_detail(body: FeedRequest, xhs_console_session: str | None = Cookie(default=None)) -> dict[str, Any]:
    require_session(xhs_console_session)
    data = run_cli(["get-feed-detail", "--feed-id", body.feed_id, "--xsec-token", body.xsec_token], timeout=120)
    return success(data=data, msg="获取笔记详情成功")


@router.post("/like")
def xhs_like(body: FeedRequest, xhs_console_session: str | None = Cookie(default=None)) -> dict[str, Any]:
    require_session(xhs_console_session)
    data = run_cli(["like-feed", "--feed-id", body.feed_id, "--xsec-token", body.xsec_token], timeout=90)
    return success(data=data, msg="点赞操作已发送")


@router.post("/favorite")
def xhs_favorite(body: FeedRequest, xhs_console_session: str | None = Cookie(default=None)) -> dict[str, Any]:
    require_session(xhs_console_session)
    data = run_cli(["favorite-feed", "--feed-id", body.feed_id, "--xsec-token", body.xsec_token], timeout=90)
    return success(data=data, msg="收藏操作已发送")


@router.post("/comment")
def xhs_comment(body: CommentRequest, xhs_console_session: str | None = Cookie(default=None)) -> dict[str, Any]:
    require_session(xhs_console_session)
    data = run_cli(
        ["post-comment", "--feed-id", body.feed_id, "--xsec-token", body.xsec_token, "--content", body.content],
        timeout=90,
    )
    return success(data=data, msg="评论操作已发送")


@router.post("/fill-publish")
async def xhs_fill_publish(
    title: str = Form(...),
    content: str = Form(...),
    images: list[UploadFile] = File(...),
    xhs_console_session: str | None = Cookie(default=None),
) -> dict[str, Any]:
    require_session(xhs_console_session)
    image_paths: list[str] = []
    for image in images:
        safe_name = Path(image.filename or "image").name
        target = UPLOAD_DIR / safe_name
        if target.exists():
            target = UPLOAD_DIR / f"{target.stem}-{len(image_paths)}{target.suffix}"
        target.write_bytes(await image.read())
        image_paths.append(str(target))

    title_file = write_text_file("title", title)
    content_file = write_text_file("content", content)
    data = run_cli(
        [
            "fill-publish",
            "--title-file",
            str(title_file),
            "--content-file",
            str(content_file),
            "--images",
            *image_paths,
        ],
        timeout=180,
    )
    return success(data=data, msg="发布表单已填充")


@router.post("/click-publish")
def xhs_click_publish(xhs_console_session: str | None = Cookie(default=None)) -> dict[str, Any]:
    require_session(xhs_console_session)
    return success(data=run_cli(["click-publish"], timeout=120), msg="发布指令已发送")
