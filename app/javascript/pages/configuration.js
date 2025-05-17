// configuration page component
import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { 
  ConfigProvider, 
  theme, 
  Card, 
  Row, 
  Col,
  Tabs,
  Form,
  Input,
  Select,
  Switch,
  Button,
  Slider,
  InputNumber,
  Alert,
  Table,
  Tag,
  Space,
  Typography,
  message,
  Modal,
  Divider,
  Progress
} from 'antd';
import {
  SettingOutlined,
  UserOutlined,
  ApiOutlined,
  NotificationOutlined,
  DatabaseOutlined,
  SaveOutlined,
  ReloadOutlined,
  KeyOutlined,
  CheckCircleOutlined,
  WarningOutlined,
  QuestionCircleOutlined
} from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;
const { confirm } = Modal;

const Configuration = ({ initialData }) => {
  const [data, setData] = useState(initialData || null);
  const [loading, setLoading] = useState(false);
  const [unsavedChanges, setUnsavedChanges] = useState(false);
  
  // Form instances for each tab
  const [userForm] = Form.useForm();
  const [apiForm] = Form.useForm();
  const [notificationForm] = Form.useForm();
  const [systemForm] = Form.useForm();

  // Set initial form values
  useEffect(() => {
    if (data) {
      userForm.setFieldsValue(data.user_settings);
      notificationForm.setFieldsValue(data.notification_settings);
      systemForm.setFieldsValue(data.system_config);
    }
  }, [data]);

  const saveSettings = async (category, values) => {
    setLoading(true);
    
    try {
      const response = await fetch('/admin/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': document.querySelector('[name="csrf-token"]').content
        },
        body: JSON.stringify({
          category: category,
          settings: values
        })
      });

      const result = await response.json();
      
      if (result.success) {
        message.success(`${category} settings saved successfully`);
        setUnsavedChanges(false);
      } else {
        message.error(result.error || 'Failed to save settings');
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      message.error('Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  const handleFormChange = () => {
    setUnsavedChanges(true);
  };

  const renderUserSettings = () => {
    return (
      <Card title="User Preferences">
        <Form
          form={userForm}
          layout="vertical"
          onFinish={(values) => saveSettings('user', values)}
          onValuesChange={handleFormChange}
        >
          <Row gutter={[16, 16]}>
            <Col xs={24} md={12}>
              <Form.Item name="theme" label="Theme">
                <Select>
                  <Option value="light">Light</Option>
                  <Option value="dark">Dark</Option>
                  <Option value="auto">Auto (System)</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="language" label="Language">
                <Select>
                  <Option value="en">English</Option>
                  <Option value="es">Spanish</Option>
                  <Option value="fr">French</Option>
                  <Option value="de">German</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="timezone" label="Timezone">
                <Select showSearch>
                  <Option value="America/New_York">Eastern Time</Option>
                  <Option value="America/Chicago">Central Time</Option>
                  <Option value="America/Denver">Mountain Time</Option>
                  <Option value="America/Los_Angeles">Pacific Time</Option>
                  <Option value="Europe/London">London</Option>
                  <Option value="Europe/Paris">Paris</Option>
                  <Option value="Asia/Tokyo">Tokyo</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="date_format" label="Date Format">
                <Select>
                  <Option value="MM/DD/YYYY">MM/DD/YYYY</Option>
                  <Option value="DD/MM/YYYY">DD/MM/YYYY</Option>
                  <Option value="YYYY-MM-DD">YYYY-MM-DD</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="currency" label="Currency">
                <Select>
                  <Option value="USD">USD - US Dollar</Option>
                  <Option value="EUR">EUR - Euro</Option>
                  <Option value="GBP">GBP - British Pound</Option>
                  <Option value="JPY">JPY - Japanese Yen</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item 
                name="refresh_interval" 
                label="Auto-refresh Interval (seconds)"
              >
                <InputNumber min={10} max={300} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item 
                name="auto_refresh" 
                label="Auto-refresh Enabled" 
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item 
                name="compact_view" 
                label="Compact View" 
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
          </Row>
          <Divider />
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading}>
              Save User Settings
            </Button>
          </Form.Item>
        </Form>
      </Card>
    );
  };

  const renderApiSettings = () => {
    const columns = [
      {
        title: 'Provider',
        dataIndex: 'name',
        key: 'name',
        render: (text) => <Text strong>{text}</Text>
      },
      {
        title: 'Status',
        dataIndex: 'status',
        key: 'status',
        render: (status) => (
          <Tag 
            color={status === 'operational' ? 'green' : status === 'degraded' ? 'yellow' : 'red'}
            icon={status === 'operational' ? <CheckCircleOutlined /> : <WarningOutlined />}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </Tag>
        )
      },
      {
        title: 'API Key',
        dataIndex: 'api_key',
        key: 'api_key',
        render: (key) => (
          <Text code>{key}</Text>
        )
      },
      {
        title: 'Usage Today',
        dataIndex: 'usage_today',
        key: 'usage_today',
        render: (usage, record) => (
          <Space direction="vertical" size="small">
            <Text>{usage} / {record.rate_limit}</Text>
            <Progress 
              percent={Math.round(usage / record.rate_limit * 100)} 
              size="small"
              strokeColor={usage / record.rate_limit > 0.8 ? '#ff4d4f' : '#52c41a'}
            />
          </Space>
        )
      },
      {
        title: 'Enabled',
        dataIndex: 'enabled',
        key: 'enabled',
        render: (enabled) => (
          <Switch checked={enabled} />
        )
      },
      {
        title: 'Actions',
        key: 'actions',
        render: (_, record) => (
          <Space>
            <Button 
              type="link" 
              icon={<KeyOutlined />}
              onClick={() => showApiKeyModal(record)}
            >
              Update Key
            </Button>
            <Button 
              type="link" 
              danger
              onClick={() => resetApiUsage(record)}
            >
              Reset Usage
            </Button>
          </Space>
        )
      }
    ];

    return (
      <Card title="API Provider Configuration">
        <Alert
          message="API Security Notice"
          description="API keys are masked for security. Click 'Update Key' to change a provider's API key."
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
        />
        <Table
          columns={columns}
          dataSource={data?.api_providers || []}
          rowKey="id"
          pagination={false}
        />
      </Card>
    );
  };

  const renderNotificationSettings = () => {
    return (
      <Card title="Notification Preferences">
        <Form
          form={notificationForm}
          layout="vertical"
          onFinish={(values) => saveSettings('notifications', values)}
          onValuesChange={handleFormChange}
        >
          <Row gutter={[16, 16]}>
            <Col xs={24} md={12}>
              <Form.Item 
                name="email_notifications" 
                label="Email Notifications" 
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item 
                name="email_address" 
                label="Email Address"
                rules={[{ type: 'email', message: 'Please enter a valid email!' }]}
              >
                <Input prefix={<NotificationOutlined />} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="alert_threshold" label="Alert Threshold">
                <Select>
                  <Option value="low">Low - All alerts</Option>
                  <Option value="medium">Medium - Important alerts</Option>
                  <Option value="high">High - Critical alerts only</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item 
                name="daily_summary" 
                label="Daily Summary" 
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item 
                name="weekly_report" 
                label="Weekly Report" 
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item 
                name="error_alerts" 
                label="Error Alerts" 
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item 
                name="performance_alerts" 
                label="Performance Alerts" 
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item 
                name="api_limit_alerts" 
                label="API Limit Alerts" 
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
          </Row>
          
          <Divider>Integration Settings</Divider>
          
          <Row gutter={[16, 16]}>
            <Col xs={24} md={12}>
              <Form.Item 
                name="slack_enabled" 
                label="Slack Integration" 
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item 
                name="slack_webhook" 
                label="Slack Webhook URL"
              >
                <Input.Password placeholder="https://hooks.slack.com/..." />
              </Form.Item>
            </Col>
            <Col xs={24}>
              <Form.Item 
                name="webhook_url" 
                label="Custom Webhook URL"
              >
                <Input placeholder="https://your-webhook-endpoint.com" />
              </Form.Item>
            </Col>
          </Row>
          
          <Divider />
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading}>
              Save Notification Settings
            </Button>
          </Form.Item>
        </Form>
      </Card>
    );
  };

  const renderSystemSettings = () => {
    return (
      <Card title="System Configuration">
        <Alert
          message="Administrator Access Required"
          description="Some system settings require administrator privileges to modify."
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
        />
        <Form
          form={systemForm}
          layout="vertical"
          onFinish={(values) => saveSettings('system', values)}
          onValuesChange={handleFormChange}
        >
          <Row gutter={[16, 16]}>
            <Col xs={24} md={12}>
              <Form.Item 
                name="maintenance_mode" 
                label="Maintenance Mode" 
                valuePropName="checked"
                tooltip="Enable to show maintenance message to users"
              >
                <Switch />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item 
                name="debug_mode" 
                label="Debug Mode" 
                valuePropName="checked"
                tooltip="Enable detailed logging for troubleshooting"
              >
                <Switch />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item 
                name="cache_enabled" 
                label="Cache Enabled" 
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item 
                name="cache_duration" 
                label="Cache Duration (seconds)"
              >
                <InputNumber min={60} max={3600} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="log_level" label="Log Level">
                <Select>
                  <Option value="debug">Debug</Option>
                  <Option value="info">Info</Option>
                  <Option value="warn">Warning</Option>
                  <Option value="error">Error</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item 
                name="max_workers" 
                label="Max Worker Threads"
              >
                <InputNumber min={1} max={16} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item 
                name="timeout" 
                label="Request Timeout (seconds)"
              >
                <InputNumber min={10} max={120} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item 
                name="retry_attempts" 
                label="Retry Attempts"
              >
                <InputNumber min={0} max={5} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item 
                name="batch_size" 
                label="Batch Processing Size"
              >
                <InputNumber min={10} max={1000} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          
          <Divider />
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                Save System Settings
              </Button>
              <Button onClick={() => systemForm.resetFields()}>
                Reset to Defaults
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    );
  };

  const showApiKeyModal = (provider) => {
    let newApiKey = '';
    
    Modal.confirm({
      title: `Update API Key for ${provider.name}`,
      icon: <KeyOutlined />,
      content: (
        <div>
          <p>Enter new API key for {provider.name}:</p>
          <Input.Password 
            placeholder="Enter new API key"
            onChange={(e) => { newApiKey = e.target.value; }}
          />
        </div>
      ),
      onOk: () => {
        if (newApiKey) {
          message.success(`API key updated for ${provider.name}`);
        }
      }
    });
  };

  const resetApiUsage = (provider) => {
    confirm({
      title: 'Reset API Usage',
      icon: <QuestionCircleOutlined />,
      content: `Are you sure you want to reset the usage counter for ${provider.name}?`,
      onOk: () => {
        message.success(`Usage counter reset for ${provider.name}`);
      }
    });
  };

  return (
    <div className="configuration-content">
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <Card>
          <Row justify="space-between" align="middle">
            <Col>
              <Title level={4} style={{ margin: 0 }}>Configuration</Title>
            </Col>
            <Col>
              {unsavedChanges && (
                <Alert
                  message="You have unsaved changes"
                  type="warning"
                  showIcon
                  action={
                    <Button size="small" onClick={() => window.location.reload()}>
                      Discard Changes
                    </Button>
                  }
                />
              )}
            </Col>
          </Row>
        </Card>

        <Tabs defaultActiveKey="user" type="card" size="large">
          <TabPane 
            tab={
              <span>
                <UserOutlined />
                User Settings
              </span>
            } 
            key="user"
          >
            {renderUserSettings()}
          </TabPane>
          
          <TabPane 
            tab={
              <span>
                <ApiOutlined />
                API Providers
              </span>
            } 
            key="api"
          >
            {renderApiSettings()}
          </TabPane>
          
          <TabPane 
            tab={
              <span>
                <NotificationOutlined />
                Notifications
              </span>
            } 
            key="notifications"
          >
            {renderNotificationSettings()}
          </TabPane>
          
          <TabPane 
            tab={
              <span>
                <DatabaseOutlined />
                System
              </span>
            } 
            key="system"
          >
            {renderSystemSettings()}
          </TabPane>
        </Tabs>
      </Space>
    </div>
  );
};

// Mount the component when the document is ready
document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('configuration-container');
  
  if (container) {
    const root = createRoot(container);
    
    // Get initial data from the container
    let initialData = null;
    try {
      const dataAttribute = container.getAttribute('data-initial-data');
      if (dataAttribute) {
        initialData = JSON.parse(dataAttribute);
      }
    } catch (error) {
      console.error('Error parsing initial data:', error);
    }
    
    // Get the theme from the body class
    const isDarkMode = document.body.classList.contains('dark-theme');
    
    root.render(
      <ConfigProvider
        theme={{
          algorithm: isDarkMode ? theme.darkAlgorithm : theme.defaultAlgorithm,
          token: {
            colorPrimary: '#1677ff',
            borderRadius: 6,
          },
        }}
      >
        <Configuration initialData={initialData} />
      </ConfigProvider>
    );
  }
});