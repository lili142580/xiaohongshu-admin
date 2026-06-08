from pydantic import BaseModel


class LoginRequest(BaseModel):
    username: str
    password: str


class SearchRequest(BaseModel):
    keyword: str
    sort_by: str | None = None
    note_type: str | None = None


class FeedRequest(BaseModel):
    feed_id: str
    xsec_token: str


class CommentRequest(FeedRequest):
    content: str
