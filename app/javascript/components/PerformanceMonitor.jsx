import React, { useEffect, useState } from 'react';
import { Card, Statistic, Row, Col, Table, Typography } from 'antd';
import { onCLS, onFID, onLCP } from 'web-vitals';

const { Title } = Typography;

const PerformanceMonitor = () => {
  const [metrics, setMetrics] = useState({
    cls: null,
    fid: null,
    lcp: null,
    navigationTimes: [],
    resourceTimes: [],
  });

  useEffect(() => {
    // Monitorear Web Vitals
    onCLS((metric) => setMetrics((prev) => ({ ...prev, cls: metric.value })));
    onFID((metric) => setMetrics((prev) => ({ ...prev, fid: metric.value })));
    onLCP((metric) => setMetrics((prev) => ({ ...prev, lcp: metric.value })));

    // Monitorear tiempos de navegación
    const navigationEntry = performance.getEntriesByType('navigation')[0];
    if (navigationEntry) {
      setMetrics((prev) => ({
        ...prev,
        navigationTimes: [
          {
            key: 'domComplete',
            metric: 'DOM Complete',
            value: navigationEntry.domComplete,
          },
          {
            key: 'loadEvent',
            metric: 'Load Event',
            value: navigationEntry.loadEventEnd,
          },
        ],
      }));
    }

    // Monitorear recursos
    const resourceEntries = performance.getEntriesByType('resource');
    setMetrics((prev) => ({
      ...prev,
      resourceTimes: resourceEntries.map((entry, index) => ({
        key: index,
        name: entry.name.split('/').pop(),
        duration: Math.round(entry.duration),
        size: entry.transferSize,
        type: entry.initiatorType,
      })),
    }));
  }, []);

  const resourceColumns = [
    {
      title: 'Recurso',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Duración (ms)',
      dataIndex: 'duration',
      key: 'duration',
      sorter: (a, b) => a.duration - b.duration,
    },
    {
      title: 'Tamaño (bytes)',
      dataIndex: 'size',
      key: 'size',
      sorter: (a, b) => a.size - b.size,
    },
    {
      title: 'Tipo',
      dataIndex: 'type',
      key: 'type',
    },
  ];

  return (
    <div className="performance-monitor">
      <Title level={3}>Métricas Web Vitals</Title>
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col span={8}>
          <Card>
            <Statistic
              title="CLS"
              value={metrics.cls?.toFixed(3) || 'N/A'}
              suffix="px"
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="FID"
              value={metrics.fid?.toFixed(1) || 'N/A'}
              suffix="ms"
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="LCP"
              value={metrics.lcp?.toFixed(1) || 'N/A'}
              suffix="ms"
            />
          </Card>
        </Col>
      </Row>

      <Title level={3}>Tiempos de Navegación</Title>
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        {metrics.navigationTimes.map((item) => (
          <Col span={12} key={item.key}>
            <Card>
              <Statistic
                title={item.metric}
                value={item.value.toFixed(1)}
                suffix="ms"
              />
            </Card>
          </Col>
        ))}
      </Row>

      <Title level={3}>Recursos Cargados</Title>
      <Table
        columns={resourceColumns}
        dataSource={metrics.resourceTimes}
        size="small"
        scroll={{ y: 300 }}
      />
    </div>
  );
};

export default PerformanceMonitor; 