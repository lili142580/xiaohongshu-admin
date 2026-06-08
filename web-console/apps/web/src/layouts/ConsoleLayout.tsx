import { LogoutOutlined, ReloadOutlined, SettingOutlined, UserOutlined } from '@ant-design/icons';
import { Avatar, Button, Dropdown, Layout, Menu, Space, Typography } from 'antd';
import type { MenuProps } from 'antd';
import { useMemo } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { menuItems, navItems } from '../config/navigation';

const { Header, Sider, Content } = Layout;

export function ConsoleLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, refresh, logout } = useAuth();

  const selectedKey = useMemo(() => {
    const matched = navItems.find((item) => location.pathname.startsWith(item.path));
    return matched?.key ?? 'overview';
  }, [location.pathname]);

  const title = useMemo(() => {
    const matched = navItems.find((item) => item.key === selectedKey);
    return matched?.label ?? '概览';
  }, [selectedKey]);

  const userMenu: MenuProps['items'] = [
    {
      key: 'refresh',
      icon: <ReloadOutlined />,
      label: '刷新会话',
      onClick: () => void refresh(),
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: () => void logout(),
    },
  ];

  return (
    <Layout className="console-shell">
      <Sider width={256} theme="dark">
        <div style={{ padding: 24 }}>
          <Typography.Title level={4} style={{ color: '#fff', marginBottom: 4 }}>
            小红书管理台
          </Typography.Title>
          <Typography.Text style={{ color: 'rgba(255,255,255,0.65)' }}>
            本地自动化控制台
          </Typography.Text>
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={({ key }) => navigate(`/${key}`)}
        />
        <div style={{ padding: 24, marginTop: 'auto', color: 'rgba(255,255,255,0.72)' }}>
          <Typography.Text style={{ color: 'rgba(255,255,255,0.72)' }}>当前用户</Typography.Text>
          <Space style={{ marginTop: 12 }}>
            <Avatar icon={<UserOutlined />} />
            <div>
              <div style={{ color: '#fff', fontWeight: 600 }}>{user?.username}</div>
              <div style={{ fontSize: 12 }}>在线</div>
            </div>
          </Space>
        </div>
      </Sider>

      <Layout>
        <Header
          className="console-header"
          style={{ background: '#fff', borderBottom: '1px solid #e5e7eb', height: 'auto', padding: '16px 24px' }}
        >
          <div className="console-brand">
            <span className="console-brand__title">{title}</span>
            <span className="console-brand__desc">本地浏览器桥接与 API 流程控制</span>
          </div>
          <Dropdown menu={{ items: userMenu }} trigger={['click']}>
            <Button icon={<SettingOutlined />}>账号</Button>
          </Dropdown>
        </Header>

        <Content style={{ padding: 24 }}>
          <div className="page-container">
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  );
}
