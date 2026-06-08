import { ExclamationCircleOutlined, UploadOutlined } from '@ant-design/icons';
import { Button, Form, Input, Popconfirm, Space, Upload, message } from 'antd';
import type { UploadFile } from 'antd';
import { useState } from 'react';
import { clickPublish, fillPublish } from '../api/xhs';
import type { ApiResult } from '../types/api';
import { PageCard } from '../components/PageCard';
import { ResultViewer } from '../components/ResultViewer';

interface PublishForm {
  title: string;
  content: string;
}

type UploadOriginFile = NonNullable<UploadFile['originFileObj']>;

export function PublishPage() {
  const [form] = Form.useForm<PublishForm>();
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [result, setResult] = useState<ApiResult | null>(null);
  const [filling, setFilling] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [prepared, setPrepared] = useState(false);

  const images = files
    .map((file) => file.originFileObj)
    .filter((file): file is UploadOriginFile => Boolean(file));

  const handleFill = async () => {
    const values = await form.validateFields();
    if (images.length === 0) {
      message.warning('请至少选择一张图片');
      return;
    }

    setFilling(true);
    try {
      const data = await fillPublish({ ...values, images });
      setResult(data);
      setPrepared(true);
      message.success('发布表单已填充');
    } catch (error) {
      setPrepared(false);
      message.error(error instanceof Error ? error.message : '填充失败');
    } finally {
      setFilling(false);
    }
  };

  const handlePublish = async () => {
    setPublishing(true);
    try {
      const data = await clickPublish();
      setResult(data);
      setPrepared(false);
      message.success('发布指令已发送');
    } catch (error) {
      message.error(error instanceof Error ? error.message : '发布失败');
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="page-container">
      <div>
        <h2 className="page-title">发布</h2>
        <div className="page-subtitle">先填充发布表单，再手动确认发布。</div>
      </div>

      <PageCard title="发布内容">
        <Form form={form} layout="vertical" initialValues={{ title: '', content: '' }}>
          <Space direction="vertical" style={{ width: '100%' }} size={0}>
            <Form.Item name="title" label="标题" rules={[{ required: true, message: '请输入标题' }]}>
              <Input placeholder="请输入标题" />
            </Form.Item>
            <Form.Item name="content" label="正文" rules={[{ required: true, message: '请输入正文内容' }]}>
              <Input.TextArea rows={8} placeholder="请输入正文内容" />
            </Form.Item>
            <Form.Item label="图片">
              <Upload
                multiple
                listType="picture"
                beforeUpload={() => false}
                fileList={files}
                onChange={({ fileList }) => setFiles(fileList)}
              >
                <Button icon={<UploadOutlined />}>选择图片</Button>
              </Upload>
            </Form.Item>
            <Space wrap>
              <Button type="primary" onClick={() => void handleFill()} loading={filling}>
                填充发布表单
              </Button>
              <Popconfirm
                title="确认发布"
                description="发布前请确认表单内容正确。"
                icon={<ExclamationCircleOutlined />}
                disabled={!prepared}
                onConfirm={() => void handlePublish()}
              >
                <Button danger disabled={!prepared} loading={publishing}>
                  立即发布
                </Button>
              </Popconfirm>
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
