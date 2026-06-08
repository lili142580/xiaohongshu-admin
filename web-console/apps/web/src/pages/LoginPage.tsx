import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { Alert, Button, Card, Form, Input, Spin, Space, Typography, message } from 'antd';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

interface LoginForm {
  username: string;
  password: string;
}

export function LoginPage() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const [form] = Form.useForm<LoginForm>();
  const from = '/overview';

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (user) {
    return <Navigate to={from} replace />;
  }

  const onFinish = async (values: LoginForm) => {
    try {
      await login(values.username, values.password);
      message.success('登录成功');
      navigate(from, { replace: true });
    } catch (error) {
      message.error(error instanceof Error ? error.message : '登录失败');
    }
  };

  return (
    <div className="auth-shell">
      <Card className="auth-card" bordered={false}>
        <div className="auth-grid">
          <div className="auth-hero">
            <Typography.Text style={{ color: 'rgba(255,255,255,0.72)', letterSpacing: 2 }}>
              小红书本地控制台
            </Typography.Text>
            <h1>小红书本地管理台</h1>
            <p>
              通过本地浏览器登录态和 CLI 桥接能力，把搜索、发布、互动和运行状态管理拆分到独立页面。
            </p>
            <Space direction="vertical" size={8}>
              <Alert
                type="info"
                showIcon
                message="基于会话的管理台登录"
                description="管理账号用于保护后端入口，小红书相关操作仍会在本地浏览器环境中执行。"
              />
              <Alert
                type="warning"
                showIcon
                message="发布和互动前请手动确认"
                description="这样可以降低误发内容或误触批量操作的风险。"
              />
            </Space>
          </div>

          <div className="auth-form">
            <Typography.Title level={3} style={{ marginTop: 0 }}>
              登录
            </Typography.Title>
            <Typography.Paragraph type="secondary">
              使用本地管理账号进入工作台。
            </Typography.Paragraph>

            <Form form={form} layout="vertical" onFinish={onFinish} requiredMark={false}>
              <Form.Item
                name="username"
                label="用户名"
                initialValue="admin"
                rules={[{ required: true, message: '请输入用户名' }]}
              >
                <Input prefix={<UserOutlined />} placeholder="admin" size="large" />
              </Form.Item>
              <Form.Item
                name="password"
                label="密码"
                rules={[{ required: true, message: '请输入密码' }]}
              >
                <Input.Password prefix={<LockOutlined />} placeholder="请输入密码" size="large" />
              </Form.Item>
              <Form.Item style={{ marginBottom: 0 }}>
                <Button type="primary" htmlType="submit" size="large" block>
                  登录
                </Button>
              </Form.Item>
            </Form>
          </div>
        </div>
      </Card>
    </div>
  );
}
