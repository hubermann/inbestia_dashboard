// System Health Panel (Simplified)
import React from 'react';
import { Space, Typography, Tag, Badge } from 'antd';
import { CheckCircleOutlined } from '@ant-design/icons';

const { Text } = Typography;

const SystemHealthPanel = ({ health }) => {
  return (
    <Space>
      <Badge status="success" dot>
        <Space size="small">
          <CheckCircleOutlined />
          <Text style={{ color: '#52c41a' }}>
            Sistema ML
          </Text>
        </Space>
      </Badge>
      <Text type="secondary" style={{ fontSize: '10px' }}>
        100% OK
      </Text>
    </Space>
  );
};

export default SystemHealthPanel;