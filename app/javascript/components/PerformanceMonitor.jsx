import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, Alert } from 'antd';
import { onCLS, onFID, onLCP, onTTFB } from 'web-vitals';
import * as Sentry from '@sentry/react';
import { BrowserTracing } from '@sentry/tracing';
import { LoadingOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';

// Inicializar Sentry
Sentry.init({
  dsn: process.env.SENTRY_DSN,
  integrations: [new BrowserTracing()],
  tracesSampleRate: 1.0,
  environment: process.env.NODE_ENV
});

const MetricCard = ({ title, value, threshold, unit = 'ms', loading }) => {
  const isGood = value <= threshold;
  const icon = loading ? <LoadingOutlined /> : 
               isGood ? <CheckCircleOutlined style={{ color: '#52c41a' }} /> :
                       <CloseCircleOutlined style={{ color: '#f5222d' }} />;

  return (
    <Card size="small" title={title}>
      <Statistic
        value={value}
        suffix={unit}
        prefix={icon}
        valueStyle={{ color: loading ? '#1890ff' : isGood ? '#52c41a' : '#f5222d' }}
      />
    </Card>
  );
};

const PerformanceMonitor = () => {
  const [metrics, setMetrics] = useState({
    cls: { value: null, loading: true },
    fid: { value: null, loading: true },
    lcp: { value: null, loading: true },
    ttfb: { value: null, loading: true }
  });

  const [errors, setErrors] = useState([]);

  useEffect(() => {
    // Monitorear Core Web Vitals
    onCLS(metric => {
      setMetrics(prev => ({
        ...prev,
        cls: { value: metric.value * 1000, loading: false }
      }));
      Sentry.captureMessage('CLS Update', {
        level: 'info',
        extra: { cls: metric.value }
      });
    });

    onFID(metric => {
      setMetrics(prev => ({
        ...prev,
        fid: { value: metric.value, loading: false }
      }));
      Sentry.captureMessage('FID Update', {
        level: 'info',
        extra: { fid: metric.value }
      });
    });

    onLCP(metric => {
      setMetrics(prev => ({
        ...prev,
        lcp: { value: metric.value, loading: false }
      }));
      Sentry.captureMessage('LCP Update', {
        level: 'info',
        extra: { lcp: metric.value }
      });
    });

    onTTFB(metric => {
      setMetrics(prev => ({
        ...prev,
        ttfb: { value: metric.value, loading: false }
      }));
      Sentry.captureMessage('TTFB Update', {
        level: 'info',
        extra: { ttfb: metric.value }
      });
    });

    // Monitorear errores de JavaScript
    const errorHandler = (event) => {
      const error = {
        message: event.message,
        source: event.filename,
        lineno: event.lineno,
        colno: event.colno,
        timestamp: new Date().toISOString()
      };
      
      setErrors(prev => [...prev, error]);
      Sentry.captureException(event.error);
    };

    window.addEventListener('error', errorHandler);

    // Monitorear recursos
    const observer = new PerformanceObserver((list) => {
      list.getEntries().forEach((entry) => {
        if (entry.initiatorType === 'resource') {
          Sentry.addBreadcrumb({
            category: 'resource',
            message: `Resource loaded: ${entry.name}`,
            data: {
              duration: entry.duration,
              size: entry.transferSize,
              type: entry.initiatorType
            }
          });
        }
      });
    });

    observer.observe({ entryTypes: ['resource'] });

    return () => {
      window.removeEventListener('error', errorHandler);
      observer.disconnect();
    };
  }, []);

  return (
    <div className="performance-monitor">
      <h2>Performance Monitoring</h2>
      
      <Row gutter={[16, 16]}>
        <Col span={6}>
          <MetricCard
            title="Cumulative Layout Shift"
            value={metrics.cls.value}
            threshold={100}
            unit=""
            loading={metrics.cls.loading}
          />
        </Col>
        <Col span={6}>
          <MetricCard
            title="First Input Delay"
            value={metrics.fid.value}
            threshold={100}
            loading={metrics.fid.loading}
          />
        </Col>
        <Col span={6}>
          <MetricCard
            title="Largest Contentful Paint"
            value={metrics.lcp.value}
            threshold={2500}
            loading={metrics.lcp.loading}
          />
        </Col>
        <Col span={6}>
          <MetricCard
            title="Time to First Byte"
            value={metrics.ttfb.value}
            threshold={600}
            loading={metrics.ttfb.loading}
          />
        </Col>
      </Row>

      {errors.length > 0 && (
        <div className="error-log mt-4">
          <h3>Error Log</h3>
          {errors.map((error, index) => (
            <Alert
              key={index}
              message={error.message}
              description={`${error.source}:${error.lineno}:${error.colno}`}
              type="error"
              showIcon
              className="mb-2"
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default PerformanceMonitor; 