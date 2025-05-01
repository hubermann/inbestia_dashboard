import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Typography, Table, Badge, Progress, Spin } from 'antd';
import { ArrowUpOutlined, ArrowDownOutlined, CheckCircleOutlined, ExclamationCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';

const { Title } = Typography;

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [systemMetrics, setSystemMetrics] = useState({});
  const [providersStatus, setProvidersStatus] = useState([]);
  const [topAssets, setTopAssets] = useState([]);

  useEffect(() => {
    // Simular carga de datos
    const fetchData = async () => {
      try {
        // En producción, estos serían llamados a la API real
        // Por ejemplo: const response = await fetch('/api/v1/metrics/system');
        
        // Datos simulados para el dashboard
        setTimeout(() => {
          setSystemMetrics({
            cpuUsage: 42.5,
            memoryUsage: 68.2,
            databaseConnections: 18,
            cacheHitRatio: 87.3,
            activeRequests: 24
          });
          
          setProvidersStatus([
            { name: 'Alpha Vantage', type_code: 'alpha', available: true, active: true, rate_limit_remaining: 450, response_time_ms: 320 },
            { name: 'Yahoo Finance', type_code: 'yahoo', available: true, active: true, rate_limit_remaining: 198, response_time_ms: 540 },
            { name: 'Finnhub', type_code: 'finnhub', available: true, active: true, rate_limit_remaining: 28, response_time_ms: 680 },
            { name: 'Polygon.io', type_code: 'polygon', available: false, active: false, rate_limit_remaining: 0, response_time_ms: null }
          ]);
          
          setTopAssets([
            { symbol: 'AAPL', score: 8.7, technical_score: 8.5, fundamental_score: 8.9, suggested_operation: 'Comprar' },
            { symbol: 'MSFT', score: 8.4, technical_score: 8.3, fundamental_score: 8.5, suggested_operation: 'Comprar' },
            { symbol: 'NVDA', score: 8.1, technical_score: 8.2, fundamental_score: 7.9, suggested_operation: 'Comprar' },
            { symbol: 'GOOGL', score: 7.8, technical_score: 7.6, fundamental_score: 8.1, suggested_operation: 'Mantener' },
            { symbol: 'AMZN', score: 7.5, technical_score: 7.2, fundamental_score: 7.8, suggested_operation: 'Mantener' }
          ]);
          
          setLoading(false);
        }, 1000);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  // Columnas para la tabla de proveedores
  const providerColumns = [
    {
      title: 'Proveedor',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Estado',
      dataIndex: 'available',
      key: 'available',
      render: (available) => (
        <Badge
          status={available ? 'success' : 'error'}
          text={available ? 'Disponible' : 'No disponible'}
        />
      ),
    },
    {
      title: 'Límite API',
      dataIndex: 'rate_limit_remaining',
      key: 'rate_limit_remaining',
      render: (limit) => {
        if (limit === null) return 'N/A';
        
        let color = 'green';
        if (limit < 50) color = 'red';
        else if (limit < 100) color = 'orange';
        
        return <span style={{ color }}>{limit}</span>;
      },
    },
    {
      title: 'Tiempo de respuesta',
      dataIndex: 'response_time_ms',
      key: 'response_time_ms',
      render: (time) => time ? `${time} ms` : 'N/A',
    },
  ];

  // Columnas para la tabla de activos
  const assetColumns = [
    {
      title: 'Símbolo',
      dataIndex: 'symbol',
      key: 'symbol',
    },
    {
      title: 'Puntuación',
      dataIndex: 'score',
      key: 'score',
      render: (score) => (
        <Progress
          percent={score * 10}
          size="small"
          status="active"
          format={() => score.toFixed(1)}
          strokeColor={{
            from: '#108ee9',
            to: '#87d068',
          }}
        />
      ),
    },
    {
      title: 'Técnico',
      dataIndex: 'technical_score',
      key: 'technical_score',
      render: (score) => score.toFixed(1),
    },
    {
      title: 'Fundamental',
      dataIndex: 'fundamental_score',
      key: 'fundamental_score',
      render: (score) => score.toFixed(1),
    },
    {
      title: 'Recomendación',
      dataIndex: 'suggested_operation',
      key: 'suggested_operation',
      render: (op) => {
        let color = 'black';
        let icon = null;
        
        if (op === 'Comprar') {
          color = 'green';
          icon = <CheckCircleOutlined />;
        } else if (op === 'Mantener') {
          color = 'orange';
          icon = <ExclamationCircleOutlined />;
        } else if (op === 'Vender') {
          color = 'red';
          icon = <CloseCircleOutlined />;
        }
        
        return (
          <span style={{ color }}>
            {icon} {op}
          </span>
        );
      },
    },
  ];

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
        <p>Cargando datos del dashboard...</p>
      </div>
    );
  }

  return (
    <div>
      <Title level={2}>Resumen del Sistema</Title>
      
      {/* Widgets de métricas clave del sistema */}
      <Row gutter={16}>
        <Col span={8} xs={24} sm={12} md={8} lg={8} xl={8}>
          <Card>
            <Statistic
              title="Uso de CPU"
              value={systemMetrics.cpuUsage}
              precision={1}
              valueStyle={{
                color: systemMetrics.cpuUsage > 80 ? '#cf1322' : 
                      systemMetrics.cpuUsage > 60 ? '#faad14' : '#3f8600'
              }}
              suffix="%"
            />
          </Card>
        </Col>
        <Col span={8} xs={24} sm={12} md={8} lg={8} xl={8}>
          <Card>
            <Statistic
              title="Uso de Memoria"
              value={systemMetrics.memoryUsage}
              precision={1}
              valueStyle={{
                color: systemMetrics.memoryUsage > 80 ? '#cf1322' : 
                      systemMetrics.memoryUsage > 60 ? '#faad14' : '#3f8600'
              }}
              suffix="%"
            />
          </Card>
        </Col>
        <Col span={8} xs={24} sm={12} md={8} lg={8} xl={8}>
          <Card>
            <Statistic
              title="Ratio de Cache"
              value={systemMetrics.cacheHitRatio}
              precision={1}
              valueStyle={{ color: '#3f8600' }}
              suffix="%"
            />
          </Card>
        </Col>
      </Row>

      {/* Tablas de información */}
      <Row gutter={16} style={{ marginTop: '24px' }}>
        <Col span={12} xs={24} sm={24} md={24} lg={12} xl={12}>
          <Card title="Estado de Proveedores" style={{ height: '100%' }}>
            <Table 
              dataSource={providersStatus} 
              columns={providerColumns} 
              rowKey="type_code"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
        <Col span={12} xs={24} sm={24} md={24} lg={12} xl={12}>
          <Card title="Top 5 Activos" style={{ height: '100%' }}>
            <Table 
              dataSource={topAssets} 
              columns={assetColumns} 
              rowKey="symbol"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
      </Row>
      
      <Row gutter={16} style={{ marginTop: '24px' }}>
        <Col span={24}>
          <Card title="Bienvenido a inBestia Dashboard">
            <p>Este dashboard te permite analizar activos financieros, comparar su desempeño y monitorear el estado del sistema.</p>
            <p>Selecciona una opción del menú lateral para comenzar a explorar las diferentes funcionalidades.</p>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard; 