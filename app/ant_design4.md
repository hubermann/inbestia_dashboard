import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Row, 
  Col, 
  Tabs, 
  Table, 
  Typography, 
  Select, 
  Button, 
  Space, 
  Tag, 
  Tooltip,
  Statistic,
  Divider,
  List,
  Avatar,
  Badge,
  Progress,
  Radio
} from 'antd';
import {
  ArrowUpOutlined,
  ArrowDownOutlined,
  LineChartOutlined,
  DashboardOutlined,
  CompareOutlined,
  StarOutlined,
  StarFilled,
  InfoCircleOutlined,
  AreaChartOutlined,
  RiseOutlined,
  FallOutlined,
  DollarOutlined,
  ReloadOutlined
} from '@ant-design/icons';
import { Radar, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  CategoryScale,
  LinearScale,
  Filler,
  Title,
  Tooltip as ChartTooltip,
  Legend,
} from 'chart.js';

// Registrar componentes de Chart.js
ChartJS.register(
  RadialLinearScale,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Title,
  ChartTooltip,
  Legend
);

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;

// Datos de ejemplo para los activos
const assets = [
  {
    id: 1,
    symbol: 'AAPL',
    name: 'Apple Inc.',
    price: 173.42,
    change: 2.35,
    changePercent: 1.37,
    score: 87.4,
    momentum: 82,
    trend: 91,
    volatility: 75,
    liquidity: 95,
    fundamentals: 89,
    favored: true
  },
  {
    id: 2,
    symbol: 'MSFT',
    name: 'Microsoft Corporation',
    price: 345.67,
    change: -1.28,
    changePercent: -0.37,
    score: 85.2,
    momentum: 78,
    trend: 88,
    volatility: 82,
    liquidity: 92,
    fundamentals: 86,
    favored: false
  },
  {
    id: 3,
    symbol: 'GOOG',
    name: 'Alphabet Inc.',
    price: 132.89,
    change: 0.67,
    changePercent: 0.51,
    score: 82.7,
    momentum: 75,
    trend: 83,
    volatility: 79,
    liquidity: 90,
    fundamentals: 87,
    favored: false
  },
  {
    id: 4,
    symbol: 'AMZN',
    name: 'Amazon.com Inc.',
    price: 142.56,
    change: 3.12,
    changePercent: 2.24,
    score: 84.5,
    momentum: 89,
    trend: 85,
    volatility: 77,
    liquidity: 89,
    fundamentals: 82,
    favored: true
  },
  {
    id: 5,
    symbol: 'META',
    name: 'Meta Platforms Inc.',
    price: 325.78,
    change: -0.98,
    changePercent: -0.30,
    score: 78.9,
    momentum: 72,
    trend: 76,
    volatility: 81,
    liquidity: 87,
    fundamentals: 79,
    favored: false
  },
  {
    id: 6,
    symbol: 'TSLA',
    name: 'Tesla Inc.',
    price: 178.32,
    change: 4.65,
    changePercent: 2.68,
    score: 81.2,
    momentum: 86,
    trend: 79,
    volatility: 92,
    liquidity: 85,
    fundamentals: 75,
    favored: true
  }
];

// Generar datos históricos de puntuación para un activo
const generateScoreHistory = (baseScore, days = 30) => {
  const dates = Array.from({ length: days }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (days - i));
    return date.toISOString().split('T')[0];
  });

  let score = baseScore - 10 + Math.random() * 5;
  const scores = [];

  for (let i = 0; i < days; i++) {
    // Añadir algo de variabilidad pero con tendencia general
    const change = (Math.random() - 0.5) * 3;
    score += change;
    
    // Mantener score en rango razonable
    if (score > 95) score = 95;
    if (score < 60) score = 60;
    
    scores.push(score);
  }

  return {
    labels: dates,
    datasets: [
      {
        label: 'Puntuación inBestia',
        data: scores,
        borderColor: 'rgba(75, 192, 192, 1)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        tension: 0.3,
        fill: true,
      },
    ],
  };
};

// Componente para el panel de Vista Rápida
const QuickView = () => {
  const [sortOrder, setSortOrder] = useState('score');
  
  // Ordenar activos según el criterio seleccionado
  const sortedAs 

  FINALIZAR