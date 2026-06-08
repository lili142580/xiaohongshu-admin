import { Button, Form, Input, Space, message } from 'antd';
import { useState } from 'react';
import { searchFeeds } from '../api/xhs';
import type { ApiResult } from '../types/api';
import { PageCard } from '../components/PageCard';
import { SearchResultGrid } from '../components/SearchResultGrid';

interface SearchForm {
  keyword: string;
  sortBy?: string;
  noteType?: string;
}

export function SearchPage() {
  const [form] = Form.useForm<SearchForm>();
  const [result, setResult] = useState<ApiResult | null>(null);
  const [loading, setLoading] = useState(false);

  const onFinish = async (values: SearchForm) => {
    setLoading(true);
    try {
      const data = await searchFeeds(values);
      setResult(data);
      message.success('搜索完成');
    } catch (error) {
      message.error(error instanceof Error ? error.message : '搜索失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div>
        <h2 className="page-title">搜索</h2>
        <div className="page-subtitle">按关键词和筛选条件搜索小红书笔记。</div>
      </div>

      <PageCard title="搜索条件">
        <Form form={form} layout="vertical" onFinish={onFinish} initialValues={{ keyword: '' }}>
          <Space direction="vertical" style={{ width: '100%' }} size={0}>
            <Form.Item name="keyword" label="关键词" rules={[{ required: true, message: '请输入关键词' }]}>
              <Input placeholder="露营" />
            </Form.Item>
            <Form.Item name="sortBy" label="排序方式">
              <Input placeholder="最多点赞" />
            </Form.Item>
            <Form.Item name="noteType" label="笔记类型">
              <Input placeholder="图文" />
            </Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                搜索
              </Button>
              <Button
                onClick={() => {
                  form.resetFields();
                  setResult(null);
                }}
              >
                重置
              </Button>
            </Space>
          </Space>
        </Form>
      </PageCard>

      <PageCard title="搜索结果">
        <SearchResultGrid data={result?.data} />
      </PageCard>
    </div>
  );
}
