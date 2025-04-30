import React, { useEffect, useState } from 'react';
import { Card, Table, Typography, Tabs, Alert } from 'antd';
import {
  webVitals,
  resourceMonitor,
  errorMonitor,
  navigationMonitor,
} from '../../utils/performance';

const { Title } = Typography;
const { TabPane } = Tabs;

const PerformanceMonitor = () => {
  const [webVitalsData, setWebVitalsData] = useState({});
  const [resourceData, setResourceData] = useState([]);
  const [errorData, setErrorData] = useState([]);
  const [navigationData, setNavigationData] = useState({});

  useEffect(() => {
    // Inicializar monitores
    errorMonitor.init();
    navigationMonitor.init();

    // Recolectar métricas web vitales
    const collectWebVitals = async () => {
      const [fcp, lcp, fid, cls] = await Promise.all([
        webVitals.getFCP(),
        webVitals.getLCP(),
        webVitals.getFID(),
        webVitals.getCLS(),
      ]);

      setWebVitalsData({
        fcp: fcp.toFixed(2),
        lcp: lcp.toFixed(2),
        fid: fid.toFixed(2),
        cls: cls.toFixed(4),
      });
    };

    collectWebVitals();

    // Actualizar datos de recursos cada 5 segundos
    const resourceInterval = setInterval(() => {
      setResourceData(resourceMonitor.getResourceTiming());
      setErrorData(errorMonitor.getErrors());
      setNavigationData(navigationMonitor.getMetrics()[0] || {});
    }, 5000);

    return () => {
      clearInterval(resourceInterval);
    };
  }, []);

  const webVitalsColumns = [
    { title: 'Métrica', dataIndex: 'metric', key: 'metric' },
    { title: 'Valor', dataIndex: 'value', key: 'value' },
    { title: 'Estado', dataIndex: 'status', key: 'status', 
      render: (status) => (
        <Alert
          message={status}
          type={status === 'Bueno' ? 'success' : status === 'Necesita mejora' ? 'warning' : 'error'}
          showIcon
        />
      ),
    },
  ];

  const webVitalsTableData = [
    {
      metric: 'First Contentful Paint (FCP)',
      value: `${webVitalsData.fcp}ms`,
      status: webVitalsData.fcp < 1800 ? 'Bueno' : webVitalsData.fcp < 3000 ? 'Necesita mejora' : 'Pobre',
    },
    {
      metric: 'Largest Contentful Paint (LCP)',
      value: `${webVitalsData.lcp}ms`,
      status: webVitalsData.lcp < 2500 ? 'Bueno' : webVitalsData.lcp < 4000 ? 'Necesita mejora' : 'Pobre',
    },
    {
      metric: 'First Input Delay (FID)',
      value: `${webVitalsData.fid}ms`,
      status: webVitalsData.fid < 100 ? 'Bueno' : webVitalsData.fid < 300 ? 'Necesita mejora' : 'Pobre',
    },
    {
      metric: 'Cumulative Layout Shift (CLS)',
      value: webVitalsData.cls,
      status: webVitalsData.cls < 0.1 ? 'Bueno' : webVitalsData.cls < 0.25 ? 'Necesita mejora' : 'Pobre',
    },
  ];

  const resourceColumns = [
    { title: 'Recurso', dataIndex: 'name', key: 'name' },
    { title: 'Tipo', dataIndex: 'type', key: 'type' },
    { title: 'Duración', dataIndex: 'duration', key: 'duration', 
      render: (duration) => `${duration.toFixed(2)}ms`,
    },
    { title: 'Tamaño', dataIndex: 'size', key: 'size',
      render: (size) => `${(size / 1024).toFixed(2)} KB`,
    },
  ];

  const errorColumns = [
    { title: 'Mensaje', dataIndex: 'message', key: 'message' },
    { title: 'Origen', dataIndex: 'source', key: 'source' },
    { title: 'Timestamp', dataIndex: 'timestamp', key: 'timestamp' },
  ];

  return (
    <Card>
      <Title level={3}>Monitor de Rendimiento</Title>
      <Tabs defaultActiveKey="1">
        <TabPane tab="Web Vitals" key="1">
          <Table
            dataSource={webVitalsTableData}
            columns={webVitalsColumns}
            pagination={false}
          />
        </TabPane>
        <TabPane tab="Recursos" key="2">
          <Table
            dataSource={resourceData}
            columns={resourceColumns}
            pagination={{ pageSize: 5 }}
          />
        </TabPane>
        <TabPane tab="Errores" key="3">
          <Table
            dataSource={errorData}
            columns={errorColumns}
            pagination={{ pageSize: 5 }}
          />
        </TabPane>
        <TabPane tab="Navegación" key="4">
          <Card>
            <Title level={4}>Tiempos de Navegación</Title>
            <ul>
              <li>DNS: {navigationData.dnsTime?.toFixed(2)}ms</li>
              <li>TCP: {navigationData.tcpTime?.toFixed(2)}ms</li>
              <li>Respuesta: {navigationData.responseTime?.toFixed(2)}ms</li>
              <li>DOM: {navigationData.domTime?.toFixed(2)}ms</li>
              <li>Carga Total: {navigationData.totalTime?.toFixed(2)}ms</li>
            </ul>
          </Card>
        </TabPane>
      </Tabs>
    </Card>
  );
};

export default PerformanceMonitor; 