import { CopyOutlined, HeartOutlined, MessageOutlined, ShareAltOutlined, StarOutlined } from '@ant-design/icons';
import { Button, Empty, Image, Tag, Tooltip, Typography, message } from 'antd';
import { useState } from 'react';
import { ResultViewer } from './ResultViewer';

interface SearchFeed {
  id?: string;
  xsecToken?: string;
  displayTitle?: string;
  type?: string;
  cover?: string;
  user?: {
    userId?: string;
    nickname?: string;
  };
  interactInfo?: {
    likedCount?: string | number;
    collectedCount?: string | number;
    commentCount?: string | number;
    sharedCount?: string | number;
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isSearchFeed(value: unknown): value is SearchFeed {
  return isRecord(value) && ('displayTitle' in value || 'cover' in value || 'xsecToken' in value);
}

function getFeeds(data: unknown): SearchFeed[] | null {
  if (Array.isArray(data) && data.every(isSearchFeed)) {
    return data;
  }
  if (isRecord(data) && Array.isArray(data.feeds) && data.feeds.every(isSearchFeed)) {
    return data.feeds;
  }
  return null;
}

function formatCount(value: string | number | undefined) {
  const text = value === undefined || value === null || value === '' ? '0' : String(value);
  const numeric = Number(text);
  if (Number.isNaN(numeric) || numeric < 10000) return text;
  return `${(numeric / 10000).toFixed(numeric >= 100000 ? 0 : 1)}万`;
}

function normalizeCoverUrl(url?: string) {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  const absolute = trimmed.startsWith('//') ? `https:${trimmed}` : trimmed;
  try {
    return `/api/xhs/image?url=${encodeURIComponent(absolute)}`;
  } catch {
    return null;
  }
}

async function copyText(label: string, value?: string) {
  if (!value) {
    message.warning(`${label} 为空`);
    return;
  }
  await navigator.clipboard.writeText(value);
  message.success(`${label} 已复制`);
}

function SearchCover({ src, alt }: { src?: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  const proxyUrl = failed ? null : normalizeCoverUrl(src);

  if (!proxyUrl) {
    return <div className="search-result-card__cover-empty">暂无封面</div>;
  }

  return (
    <Image
      src={proxyUrl}
      alt={alt}
      preview={false}
      fallback=""
      onError={() => {
        setFailed(true);
        return false;
      }}
    />
  );
}

export function SearchResultGrid({ data }: { data: unknown }) {
  const feeds = getFeeds(data);
  if (!feeds) {
    return <ResultViewer data={data} />;
  }

  if (feeds.length === 0) {
    return (
      <div className="result-empty">
        <Empty description="暂无搜索结果" />
      </div>
    );
  }

  return (
    <div className="search-results">
      <div className="search-results__summary">
        <div>
          <Typography.Title level={5} style={{ margin: 0 }}>
            共找到 {feeds.length} 条笔记
          </Typography.Title>
          <Typography.Text type="secondary">点击复制 ID 或 xsecToken，可用于互动操作页查询详情。</Typography.Text>
        </div>
      </div>

      <div className="search-results__grid">
        {feeds.map((feed, index) => {
          const title = feed.displayTitle || '未命名笔记';
          const author = feed.user?.nickname || '未知作者';
          const info = feed.interactInfo ?? {};

          return (
            <article className="search-result-card" key={`${feed.id ?? 'feed'}-${index}`}>
              <div className="search-result-card__cover">
                <SearchCover src={feed.cover} alt={title} />
              </div>

              <div className="search-result-card__body">
                <div className="search-result-card__meta">
                  <Tag color={feed.type === 'video' ? 'blue' : 'red'}>{feed.type === 'video' ? '视频' : '图文'}</Tag>
                  <span>#{index + 1}</span>
                </div>

                <Tooltip title={title}>
                  <h3 className="search-result-card__title">{title}</h3>
                </Tooltip>
                <div className="search-result-card__author">{author}</div>

                <div className="search-result-card__stats">
                  <span>
                    <HeartOutlined /> {formatCount(info.likedCount)}
                  </span>
                  <span>
                    <StarOutlined /> {formatCount(info.collectedCount)}
                  </span>
                  <span>
                    <MessageOutlined /> {formatCount(info.commentCount)}
                  </span>
                  <span>
                    <ShareAltOutlined /> {formatCount(info.sharedCount)}
                  </span>
                </div>

                <div className="search-result-card__actions">
                  <Button size="small" icon={<CopyOutlined />} onClick={() => void copyText('feed_id', feed.id)}>
                    复制 ID
                  </Button>
                  <Button size="small" onClick={() => void copyText('xsecToken', feed.xsecToken)}>
                    复制 token
                  </Button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
