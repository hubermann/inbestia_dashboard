import React from 'react';
import { Card, Statistic, Tooltip } from 'antd';
import {
  ArrowUpOutlined,
  ArrowDownOutlined,
  InfoCircleOutlined,
} from '@ant-design/icons';

const StatCard = ({
  title,
  value,
  prefix,
  suffix,
  precision = 2,
  trend,
  trendValue,
  loading = false,
  description,
  ...props
}) => {
  const getTrendIcon = () => {
    if (!trend) return null;
    
    return trend === 'up' ? (
      <ArrowUpOutlined style={{ color: '#52c41a' }} />
    ) : (
      <ArrowDownOutlined style={{ color: '#f5222d' }} />
    );
  };

  const cardTitle = (
    <span>
      {title}
      {description && (
        <Tooltip title={description}>
          <InfoCircleOutlined style={{ marginLeft: 8 }} />
        </Tooltip>
      )}
    </span>
  );

  const trendIcon = getTrendIcon();

  return (
    <Card
      loading={loading}
      {...props}
    >
      <Statistic
        title={cardTitle}
        value={value}
        precision={precision}
        prefix={trendIcon || prefix}
        suffix={suffix}
        valueStyle={trend ? {
          color: trend === 'up' ? '#52c41a' : '#f5222d',
        } : undefined}
      />
      {trendValue && (
        <div style={{ fontSize: '12px', color: 'rgba(0, 0, 0, 0.45)', marginTop: 4 }}>
          vs anterior: {trendValue}
        </div>
      )}
    </Card>
  );
};

export default StatCard; 