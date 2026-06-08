import { Button, Form, Input, Space, message } from 'antd';
import { useState } from 'react';
import { commentFeed, favoriteFeed, getFeedDetail, likeFeed } from '../api/xhs';
import type { ApiResult } from '../types/api';
import { PageCard } from '../components/PageCard';
import { ResultViewer } from '../components/ResultViewer';

interface OperationsForm {
  feedId: string;
  xsecToken: string;
  comment?: string;
}

export function OperationsPage() {
  const [form] = Form.useForm<OperationsForm>();
  const [result, setResult] = useState<ApiResult | null>(null);
  const [loading, setLoading] = useState(false);

  const values = () => form.getFieldsValue(true);

  const run = async (action: 'detail' | 'like' | 'favorite' | 'comment') => {
    const current = values();
    setLoading(true);
    try {
      let data: ApiResult;
      if (action === 'detail') {
        data = await getFeedDetail(current);
      } else if (action === 'like') {
        data = await likeFeed(current);
      } else if (action === 'favorite') {
        data = await favoriteFeed(current);
      } else {
        data = await commentFeed({
          ...current,
          content: current.comment || '',
        });
      }
      setResult(data);
      message.success('操作完成');
    } catch (error) {
      message.error(error instanceof Error ? error.message : '操作失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div>
        <h2 className="page-title">互动操作</h2>
        <div className="page-subtitle">查看笔记详情，并执行点赞、收藏和评论操作。</div>
      </div>

      <PageCard title="笔记标识">
        <Form form={form} layout="vertical" initialValues={{ feedId: '', xsecToken: '', comment: '' }}>
          <Space direction="vertical" style={{ width: '100%' }} size={0}>
            <Form.Item name="feedId" label="笔记 ID（feed_id）" rules={[{ required: true, message: '请输入 feed_id' }]}>
              <Input placeholder="feed_id" />
            </Form.Item>
            <Form.Item
              name="xsecToken"
              label="安全令牌（xsec_token）"
              rules={[{ required: true, message: '请输入 xsec_token' }]}
            >
              <Input placeholder="xsec_token" />
            </Form.Item>
            <Form.Item name="comment" label="评论内容">
              <Input.TextArea rows={4} placeholder="请输入评论内容" />
            </Form.Item>
            <Space wrap>
              <Button loading={loading} onClick={() => void run('detail')}>
                查看详情
              </Button>
              <Button type="primary" loading={loading} onClick={() => void run('like')}>
                点赞
              </Button>
              <Button loading={loading} onClick={() => void run('favorite')}>
                收藏
              </Button>
              <Button loading={loading} onClick={() => void run('comment')}>
                评论
              </Button>
            </Space>
          </Space>
        </Form>
      </PageCard>

      <PageCard title="执行结果">
        <ResultViewer data={result?.data} />
      </PageCard>
    </div>
  );
}
