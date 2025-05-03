import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Row, 
  Col, 
  Tabs, 
  Typography, 
  Spin,
  Alert,
  Button,
  Divider,
  Space
} from 'antd';
import {
  MonitorOutlined,
  ApiOutlined,
  BarChartOutlined,
  CloudSyncOutlined,
  ReloadOutlined,
  BellOutlined
} from '@ant-design/icons';

// Import components
import ProviderStatusPanel from './ProviderStatusPanel';
import SystemMetricsPanel from './SystemMetricsPanel';
import DataQualityPanel from './DataQualityPanel';
import ReconciliationPanel from './ReconciliationPanel';
import AlertsPanel from './AlertsPanel';

const { Title } = Typography;
const { TabPane } = Tabs;

const SystemMonitoring = () => {
  // States for data
  const [loading, setLoading] = useState(true);
  const [systemMetrics, setSystemMetrics] = useState(null);
  const [providersStatus, setProvidersStatus] = useState(null);
  const [dataQualityMetrics, setDataQualityMetrics] = useState(null);
  const [reconciliationMetrics, setReconciliationMetrics] = useState(null);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('metrics');

  // Initial data fetch
  useEffect(() => {
    fetchData();
    
    // Set up periodic refresh
    const intervalId = setInterval(() => {
      fetchData(false); // Don't show loading indicator for refreshes
    }, 30000); // Refresh every 30 seconds
    
    // Clean up on unmount
    return () => clearInterval(intervalId);
  }, []);

  // Function to fetch all data from APIs
  const fetchData = async (showLoading = true) => {
    if (showLoading) {
      setLoading(true);
    }
    
    setError(null);
    
    try {
      // Fetch system metrics
      const systemResponse = await fetch('/api/v1/metrics/system');
      if (!systemResponse.ok) {
        const errorData = await systemResponse.json();
        throw new Error(errorData.error || `System metrics API error: ${systemResponse.status}`);
      }
      const systemData = await systemResponse.json();
      setSystemMetrics(systemData);
      
      // Fetch providers status
      const providersResponse = await fetch('/api/v1/providers/status');
      if (!providersResponse.ok) {
        const errorData = await providersResponse.json();
        throw new Error(errorData.error || `Providers status API error: ${providersResponse.status}`);
      }
      const providersData = await providersResponse.json();
      setProvidersStatus(providersData);
      
      // Fetch data quality metrics
      const qualityResponse = await fetch('/api/v1/metrics/data_quality');
      if (!qualityResponse.ok) {
        const errorData = await qualityResponse.json();
        throw new Error(errorData.error || `Data quality API error: ${qualityResponse.status}`);
      }
      const qualityData = await qualityResponse.json();
      setDataQualityMetrics(qualityData);
      
      // Fetch reconciliation metrics
      const reconciliationResponse = await fetch('/api/v1/metrics/reconciliation');
      if (!reconciliationResponse.ok) {
        const errorData = await reconciliationResponse.json();
        throw new Error(errorData.error || `Reconciliation metrics API error: ${reconciliationResponse.status}`);
      }
      const reconciliationData = await reconciliationResponse.json();
      setReconciliationMetrics(reconciliationData);
    } catch (err) {
      console.error('Error fetching monitoring data:', err);
      setError(`${err.message}`);
    } finally {
      if (showLoading) {
        setLoading(false);
      }
    }
  };

  // Handle tab change
  const handleTabChange = (key) => {
    setActiveTab(key);
  };

  // Show loading state
  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 50px', background: '#f0f2f5', borderRadius: '8px' }}>
        <Spin size="large" />
        <p style={{ marginTop: '20px', fontSize: '16px' }}>Loading system monitoring data...</p>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="system-monitoring-error" style={{ padding: '50px', background: '#f0f2f5', borderRadius: '8px' }}>
        <Alert
          message="API Connection Error"
          description={
            <div>
              <p>{error}</p>
              <p>This could happen if:</p>
              <ul>
                <li>The server is unavailable or experiencing issues</li>
                <li>The API service is down for maintenance</li>
                <li>There's a network connectivity problem</li>
              </ul>
            </div>
          }
          type="error"
          showIcon
          action={
            <Space direction="vertical">
              <Button type="primary" onClick={() => fetchData()}>
                Retry Connection
              </Button>
              <Button type="default" onClick={() => window.location.href = '/dashboard'}>
                Return to Dashboard
              </Button>
            </Space>
          }
        />
      </div>
    );
  }

  // If any of the required data is missing
  if (!systemMetrics || !providersStatus || !dataQualityMetrics || !reconciliationMetrics) {
    return (
      <div className="system-monitoring-incomplete" style={{ padding: '50px', background: '#f0f2f5', borderRadius: '8px' }}>
        <Alert
          message="Incomplete Monitoring Data"
          description={
            <div>
              <p>Some monitoring data could not be loaded. This might indicate a partial connection issue with the API.</p>
              <p>Missing data components:</p>
              <ul>
                {!systemMetrics && <li>System Metrics</li>}
                {!providersStatus && <li>Provider Status</li>}
                {!dataQualityMetrics && <li>Data Quality Metrics</li>}
                {!reconciliationMetrics && <li>Reconciliation Data</li>}
              </ul>
            </div>
          }
          type="warning"
          showIcon
          action={
            <Space direction="vertical">
              <Button type="primary" onClick={() => fetchData()}>
                Retry Data Load
              </Button>
              <Button type="default" onClick={() => window.location.href = '/dashboard'}>
                Return to Dashboard
              </Button>
            </Space>
          }
        />
      </div>
    );
  }

  return (
    <div className="system-monitoring-page">
      <Title level={2}>System Monitoring</Title>
      
      {/* Summary section - always visible */}
      <Row gutter={[16, 16]} className="summary-section">
        <Col span={24}>
          <Card>
            <Row gutter={[16, 16]}>
              <Col xs={24} md={12}>
                <SystemMetricsPanel 
                  data={systemMetrics} 
                  compact={true} 
                />
              </Col>
              <Col xs={24} md={12}>
                <ProviderStatusPanel 
                  data={providersStatus} 
                  compact={true} 
                />
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>
      
      <Divider />
      
      {/* Main tabs section */}
      <Tabs activeKey={activeTab} onChange={handleTabChange}>
        <TabPane 
          tab={<span><MonitorOutlined /> System Metrics</span>} 
          key="metrics"
        >
          <SystemMetricsPanel 
            data={systemMetrics} 
            compact={false} 
          />
        </TabPane>
        
        <TabPane 
          tab={<span><ApiOutlined /> Provider Status</span>} 
          key="providers"
        >
          <ProviderStatusPanel 
            data={providersStatus} 
            compact={false} 
          />
        </TabPane>
        
        <TabPane 
          tab={<span><BarChartOutlined /> Data Quality</span>} 
          key="quality"
        >
          <DataQualityPanel 
            data={dataQualityMetrics} 
          />
        </TabPane>
        
        <TabPane 
          tab={<span><CloudSyncOutlined /> Reconciliation</span>}
          key="reconciliation"
        >
          <ReconciliationPanel 
            data={reconciliationMetrics} 
          />
        </TabPane>
        
        <TabPane 
          tab={<span><BellOutlined /> Alerts & Events</span>} 
          key="alerts"
        >
          <AlertsPanel 
            providersData={providersStatus}
            systemMetrics={systemMetrics}
            reconciliationData={reconciliationMetrics}
            qualityData={dataQualityMetrics}
          />
        </TabPane>
      </Tabs>
      
      {/* Refresh button at the bottom */}
      <div style={{ textAlign: 'right', marginTop: '16px' }}>
        <Button 
          type="primary" 
          icon={<ReloadOutlined />} 
          onClick={() => fetchData()}
        >
          Refresh Data
        </Button>
      </div>
    </div>
  );
};

export default SystemMonitoring;