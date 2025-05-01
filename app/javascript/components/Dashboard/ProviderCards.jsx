import React from 'react';
import { Row, Col } from 'antd';
import ProviderCard from './ProviderCard';

// Import provider logos or use placeholders
// Assumes these images exist in the public directory
const alphaVantageLogo = '/assets/providers/alpha_vantage_logo.png';
const yahooFinanceLogo = '/assets/providers/yahoo_finance_logo.png';
const polygonioLogo = '/assets/providers/polygonio_logo.png';

const ProviderCards = ({ providerData }) => {
  // Default data if not provided via props
  const defaultData = {
    alphaVantage: {
      providerName: 'Alpha Vantage',
      providerLogo: alphaVantageLogo,
      status: 'online',
      apiUsage: 450,
      apiLimit: 500,
      avgLatency: 328,
      successRate: 98.5
    },
    yahooFinance: {
      providerName: 'Yahoo Finance',
      providerLogo: yahooFinanceLogo,
      status: 'online',
      apiUsage: 1200,
      apiLimit: 2000,
      avgLatency: 412,
      successRate: 96.2
    },
    polygonio: {
      providerName: 'Polygon.io',
      providerLogo: polygonioLogo,
      status: 'degraded',
      apiUsage: 750,
      apiLimit: 1000,
      avgLatency: 245,
      successRate: 87.9
    }
  };

  // Use provided data or fallback to default data
  const data = {
    alphaVantage: providerData?.alphaVantage || defaultData.alphaVantage,
    yahooFinance: providerData?.yahooFinance || defaultData.yahooFinance,
    polygonio: providerData?.polygonio || defaultData.polygonio
  };

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} sm={8}>
        <ProviderCard {...data.alphaVantage} />
      </Col>
      <Col xs={24} sm={8}>
        <ProviderCard {...data.yahooFinance} />
      </Col>
      <Col xs={24} sm={8}>
        <ProviderCard {...data.polygonio} />
      </Col>
    </Row>
  );
};

export default ProviderCards;