import { Card } from 'antd';
import type { ReactNode } from 'react';

export function PageCard({ title, extra, children, className }: { title?: ReactNode; extra?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <Card className={className ?? 'section-card'} title={title} extra={extra}>
      {children}
    </Card>
  );
}
