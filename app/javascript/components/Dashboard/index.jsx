import React from 'react';
import { Row, Col, Typography } from 'antd';
import { useGetSystemMetricsQuery } from '../../store/services/metrics';
import StatCard from '../common/StatCard';

const { Title } = Typography;

const Dashboard = () => {
  const { data: metrics, isLoading } = useGetSystemMetricsQuery();

  return (
    <>
      <Title level={2}>Dashboard Principal</Title>
      <Row gutter={[16, 16]}>
        {metrics?.map((metric, index) => (
          <Col key={index} xs={24} sm={12} lg={6}>
            <StatCard
              title={metric.name}
              value={metric.value}
              suffix={metric.unit}
              loading={isLoading}
              description={metric.description}
              trend={metric.trend}
              trendValue={metric.previousValue}
            />
          </Col>
        ))}
      </Row>
    </>
  );
};

export default Dashboard; 