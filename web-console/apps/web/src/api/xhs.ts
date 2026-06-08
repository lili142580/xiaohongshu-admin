import { request } from './client';
import type { ApiResult, HealthInfo, SessionInfo } from '../types/api';

export interface LoginPayload {
  username: string;
  password: string;
}

export interface SearchPayload {
  keyword: string;
  sortBy?: string;
  noteType?: string;
}

export interface FeedPayload {
  feedId: string;
  xsecToken: string;
}

export interface CommentPayload extends FeedPayload {
  content: string;
}

export interface PublishPayload {
  title: string;
  content: string;
  images: File[];
}

export async function getHealth() {
  return request<HealthInfo>('/api/health');
}

export async function getSession() {
  return request<SessionInfo>('/api/me');
}

export async function login(payload: LoginPayload) {
  return request<SessionInfo>('/api/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function logout() {
  return request<{ ok: boolean }>('/api/logout', {
    method: 'POST',
  });
}

export async function checkLogin() {
  return request<ApiResult>('/api/xhs/check-login', { method: 'POST' });
}

export async function openLogin() {
  return request<ApiResult>('/api/xhs/login', { method: 'POST' });
}

export async function searchFeeds(payload: SearchPayload) {
  return request<ApiResult>('/api/xhs/search', {
    method: 'POST',
    body: JSON.stringify({
      keyword: payload.keyword,
      sort_by: payload.sortBy || null,
      note_type: payload.noteType || null,
    }),
  });
}

export async function getFeedDetail(payload: FeedPayload) {
  return request<ApiResult>('/api/xhs/detail', {
    method: 'POST',
    body: JSON.stringify({
      feed_id: payload.feedId,
      xsec_token: payload.xsecToken,
    }),
  });
}

export async function likeFeed(payload: FeedPayload) {
  return request<ApiResult>('/api/xhs/like', {
    method: 'POST',
    body: JSON.stringify({
      feed_id: payload.feedId,
      xsec_token: payload.xsecToken,
    }),
  });
}

export async function favoriteFeed(payload: FeedPayload) {
  return request<ApiResult>('/api/xhs/favorite', {
    method: 'POST',
    body: JSON.stringify({
      feed_id: payload.feedId,
      xsec_token: payload.xsecToken,
    }),
  });
}

export async function commentFeed(payload: CommentPayload) {
  return request<ApiResult>('/api/xhs/comment', {
    method: 'POST',
    body: JSON.stringify({
      feed_id: payload.feedId,
      xsec_token: payload.xsecToken,
      content: payload.content,
    }),
  });
}

export async function fillPublish(payload: PublishPayload) {
  const form = new FormData();
  form.append('title', payload.title);
  form.append('content', payload.content);
  payload.images.forEach((file) => form.append('images', file));

  return request<ApiResult>('/api/xhs/fill-publish', {
    method: 'POST',
    body: form,
  });
}

export async function clickPublish() {
  return request<ApiResult>('/api/xhs/click-publish', {
    method: 'POST',
  });
}

