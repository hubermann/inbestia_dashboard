import React from 'react';
import { Card, Button, Space, Typography, Switch } from 'antd';
import { BulbOutlined, BulbFilled } from '@ant-design/icons';

const { Title, Text } = Typography;

const ThemeExample = ({ isDarkMode, onThemeChange }) => {
  return (
    <Card>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Title level={4}>Theme Switcher</Title>
          <Switch
            checked={isDarkMode}
            onChange={onThemeChange}
            checkedChildren={<BulbFilled />}
            unCheckedChildren={<BulbOutlined />}
          />
        </div>

        <Card type="inner" title="Primary Button">
          <Space>
            <Button type="primary">Primary Button</Button>
            <Button>Default Button</Button>
            <Button type="dashed">Dashed Button</Button>
          </Space>
        </Card>

        <Card type="inner" title="Text Colors">
          <Space direction="vertical">
            <Text>Default Text</Text>
            <Text type="secondary">Secondary Text</Text>
            <Text type="success">Success Text</Text>
            <Text type="warning">Warning Text</Text>
            <Text type="danger">Danger Text</Text>
          </Space>
        </Card>

        <Card type="inner" title="Background Colors">
          <Space wrap>
            <div style={{ padding: 16, background: 'var(--ant-color-primary)', color: 'white' }}>
              Primary Background
            </div>
            <div style={{ padding: 16, background: 'var(--ant-color-success)', color: 'white' }}>
              Success Background
            </div>
            <div style={{ padding: 16, background: 'var(--ant-color-warning)', color: 'white' }}>
              Warning Background
            </div>
            <div style={{ padding: 16, background: 'var(--ant-color-error)', color: 'white' }}>
              Error Background
            </div>
          </Space>
        </Card>
      </Space>
    </Card>
  );
};

export default ThemeExample; 