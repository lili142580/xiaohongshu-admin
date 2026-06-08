import {
  DashboardOutlined,
  EditOutlined,
  ExperimentOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import type { MenuProps } from 'antd';
import type { ReactNode } from 'react';

export interface NavItem {
  key: string;
  path: string;
  label: string;
  icon: ReactNode;
}

export const navItems: NavItem[] = [
  { key: 'overview', path: '/overview', label: '概览', icon: <DashboardOutlined /> },
  { key: 'search', path: '/search', label: '搜索', icon: <SearchOutlined /> },
  { key: 'publish', path: '/publish', label: '发布', icon: <EditOutlined /> },
  { key: 'operations', path: '/operations', label: '互动操作', icon: <ExperimentOutlined /> },
];

export const menuItems: MenuProps['items'] = navItems.map((item) => ({
  key: item.key,
  icon: item.icon,
  label: item.label,
}));
