// Market Regime Panel
import React, { useState, useEffect } from 'react';
import { 
  Card, Typography, Alert, Badge, Row, Col, Statistic, Progress, Tag
} from 'antd';
import { BarChartOutlined, RiseOutlined, FallOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const MarketRegimePanel = ({ config, loading }) => {
  const [regimeData, setRegimeData] = useState({
    current_regime: 'ranging',
    confidence: 0.75,
    volatility: 'medium',
    trend_strength: 0.6,
    volume_profile: 'normal'
  });

  const regimes = {
    'trending_bull': { name: 'Tendencia Alcista', color: '#52c41a', icon: <RiseOutlined /> },
    'trending_bear': { name: 'Tendencia Bajista', color: '#f5222d', icon: <FallOutlined /> },
    'ranging': { name: 'Lateral/Rango', color: '#faad14', icon: <BarChartOutlined /> },
    'high_volatility': { name: 'Alta Volatilidad', color: '#ff7a45', icon: <BarChartOutlined /> }
  };

  useEffect(() => {
    if (config) {
      setRegimeData({
        current_regime: config.current || 'ranging',
        confidence: config.confidence || 0.75,
        volatility: config.volatility || 'medium',
        trend_strength: config.trend_strength || 0.6,
        volume_profile: config.volume_profile || 'normal'
      });
    }
  }, [config]);

  const currentRegime = regimes[regimeData.current_regime] || regimes['ranging'];

  return (
    <div style={{ padding: 16 }}>
      <Title level={3}><BarChartOutlined /> Régimen de Mercado</Title>
      
      <Alert
        message={
          <span>
            Régimen Actual: <Badge color={currentRegime.color} /> 
            <strong>{currentRegime.name}</strong> 
            ({(regimeData.confidence * 100).toFixed(0)}% confianza)
          </span>
        }
        type="info"
        showIcon
        icon={currentRegime.icon}
        style={{ marginBottom: 16 }}
      />

      <Row gutter={16}>
        <Col span={6}>
          <Card>
            <Statistic 
              title="Régimen Detectado" 
              value={currentRegime.name}
              prefix={currentRegime.icon}
              valueStyle={{ color: currentRegime.color }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic 
              title="Confianza" 
              value={`${(regimeData.confidence * 100).toFixed(0)}%`}
              suffix={<Progress type="circle" percent={(regimeData.confidence * 100).toFixed(0)} size={30} />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic 
              title="Fuerza Tendencia" 
              value={`${(regimeData.trend_strength * 100).toFixed(0)}%`}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic 
              title="Volatilidad" 
              value={regimeData.volatility.toUpperCase()}
              valueStyle={{ 
                color: regimeData.volatility === 'high' ? '#f5222d' : 
                       regimeData.volatility === 'medium' ? '#faad14' : '#52c41a' 
              }}
            />
          </Card>
        </Col>
      </Row>

      <Card title="Características del Régimen" style={{ marginTop: 16 }}>
        <Row gutter={16}>
          <Col span={8}>
            <Text strong>Tipo:</Text> <Tag color={currentRegime.color}>{currentRegime.name}</Tag>
          </Col>
          <Col span={8}>
            <Text strong>Perfil de Volumen:</Text> <Tag>{regimeData.volume_profile}</Tag>
          </Col>
          <Col span={8}>
            <Text strong>Volatilidad:</Text> <Tag color={
              regimeData.volatility === 'high' ? 'red' :
              regimeData.volatility === 'medium' ? 'orange' : 'green'
            }>{regimeData.volatility}</Tag>
          </Col>
        </Row>
      </Card>
    </div>
  );
};

export default MarketRegimePanel;