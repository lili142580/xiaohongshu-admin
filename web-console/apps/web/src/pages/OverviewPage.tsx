import { Alert, Button, Card, Col, Descriptions, Row, Space, Statistic, message } from 'antd';
import { useEffect, useState } from 'react';
import { checkLogin, getHealth, openLogin } from '../api/xhs';
import type { ApiResult, HealthInfo } from '../types/api';
import { PageCard } from '../components/PageCard';
import { ResultViewer } from '../components/ResultViewer';

export function OverviewPage() {
  const [health, setHealth] = useState<HealthInfo | null>(null);
  const [actionResult, setActionResult] = useState<ApiResult | null>(null);
  const [loading, setLoading] = useState(true);

  const loadHealth = async () => {
    setLoading(true);
    try {
      const data = await getHealth();
      setHealth(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadHealth();
  }, []);

  const runCheckLogin = async () => {
    try {
      const result = await checkLogin();
      setActionResult(result);
      message.success('已检查小红书登录状态');
    } catch (error) {
      message.error(error instanceof Error ? error.message : '检查失败');
    }
  };

  const runOpenLogin = async () => {
    try {
      const result = await openLogin();
      setActionResult(result);
      message.success('已打开登录流程');
    } catch (error) {
      message.error(error instanceof Error ? error.message : '打开失败');
    }
  };

  return (
    <div className="page-container">
      <div className="toolbar-row">
        <div>
          <h2 className="page-title">概览</h2>
          <div className="page-subtitle">查看管理台、本地浏览器桥接和技能目录的运行状态。</div>
        </div>
        <Space>
          <Button onClick={() => void loadHealth()}>刷新</Button>
          <Button type="primary" onClick={() => void runCheckLogin()}>
            检查登录
          </Button>
          <Button onClick={() => void runOpenLogin()}>打开登录</Button>
        </Space>
      </div>

      {health && !health.cli_exists && (
        <Alert
          type="warning"
          showIcon
          message="技能 CLI 未配置"
          description="xiaohongshu-skills 仓库还没有完成关联配置。"
        />
      )}

      <Row gutter={[16, 16]}>
        <Col xs={24} md={8}>
          <Card loading={loading}>
            <Statistic title="管理账号" value={health?.admin_username ?? '-'} />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card loading={loading}>
            <Statistic title="技能目录" value={health?.skill_dir ?? '-'} valueStyle={{ fontSize: 16 }} />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card loading={loading}>
            <Statistic title="CLI 状态" value={health?.cli_exists ? '已就绪' : '未找到'} />
          </Card>
        </Col>
      </Row>

      <PageCard title="运行信息">
        <Descriptions bordered column={1} size="small">
          <Descriptions.Item label="管理账号">{health?.admin_username ?? '-'}</Descriptions.Item>
          <Descriptions.Item label="技能路径">{health?.skill_dir ?? '-'}</Descriptions.Item>
          <Descriptions.Item label="CLI 可用">{health?.cli_exists ? '是' : '否'}</Descriptions.Item>
        </Descriptions>
      </PageCard>

      <PageCard title="最近操作结果">
        <ResultViewer data={actionResult} />
      </PageCard>
    </div>
  );
}
