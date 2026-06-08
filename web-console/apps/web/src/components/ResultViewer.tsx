import { Descriptions, Empty, Table, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { ReactNode } from 'react';

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function renderValue(value: unknown): ReactNode {
  if (value === null || value === undefined) return '-';
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  return <Typography.Text code>{JSON.stringify(value)}</Typography.Text>;
}

export function ResultViewer({ data }: { data: unknown }) {
  if (data === null || data === undefined) {
    return (
      <div className="result-empty">
        <Empty description="暂无结果" />
      </div>
    );
  }

  if (Array.isArray(data)) {
    if (data.length === 0) {
      return (
        <div className="result-empty">
          <Empty description="列表为空" />
        </div>
      );
    }

    if (data.every(isPlainObject)) {
      const keys = Array.from(
        new Set(data.flatMap((item) => Object.keys(item as Record<string, unknown>))),
      );
      const columns: ColumnsType<Record<string, unknown>> = keys.map((key) => ({
        title: key,
        dataIndex: key,
        key,
        render: (value) => renderValue(value),
      }));

      return (
        <Table
          size="middle"
          rowKey={(_, index) => String(index)}
          columns={columns}
          dataSource={data as Record<string, unknown>[]}
          pagination={{ pageSize: 8 }}
          scroll={{ x: true }}
        />
      );
    }
  }

  if (isPlainObject(data)) {
    return (
      <Descriptions bordered column={1} size="small">
        {Object.entries(data).map(([key, value]) => (
          <Descriptions.Item key={key} label={key}>
            {renderValue(value)}
          </Descriptions.Item>
        ))}
      </Descriptions>
    );
  }

  return <pre className="result-pre">{typeof data === 'string' ? data : JSON.stringify(data, null, 2)}</pre>;
}

