// Configuration History Panel
import React, { useState, useEffect } from 'react';
import { 
  Card, Typography, Table, Tag, Button, Space, Tooltip
} from 'antd';
import { HistoryOutlined, RollbackOutlined, EyeOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const ConfigHistoryPanel = ({ onRefresh }) => {
  const [historyData] = useState([
    {
      key: '1',
      timestamp: '2024-01-15 14:30:00',
      user: 'System',
      action: 'Update ICT Weights',
      changes: 'fibonacci: 0.25 → 0.30, fvg: 0.20 → 0.18',
      status: 'success'
    },
    {
      key: '2', 
      timestamp: '2024-01-15 13:15:00',
      user: 'Admin',
      action: 'Ensemble Config',
      changes: 'lstm: 0.35 → 0.40, cnn: 0.25 → 0.20',
      status: 'success'
    },
    {
      key: '3',
      timestamp: '2024-01-15 12:00:00', 
      user: 'System',
      action: 'Auto Optimization',
      changes: 'Dynamic weights optimized for AAPL',
      status: 'success'
    },
    {
      key: '4',
      timestamp: '2024-01-15 10:45:00',
      user: 'Admin', 
      action: 'Rules Update',
      changes: 'moving_average_cross: enabled → disabled',
      status: 'rollback'
    }
  ]);

  const columns = [
    {
      title: 'Timestamp',
      dataIndex: 'timestamp',
      key: 'timestamp',
      render: (text) => <Text code>{text}</Text>
    },
    {
      title: 'Usuario',
      dataIndex: 'user',
      key: 'user'
    },
    {
      title: 'Acción',
      dataIndex: 'action',
      key: 'action',
      render: (text) => <Text strong>{text}</Text>
    },
    {
      title: 'Cambios',
      dataIndex: 'changes',
      key: 'changes',
      render: (text) => (
        <Tooltip title={text}>
          <Text style={{ maxWidth: 300 }} ellipsis>{text}</Text>
        </Tooltip>
      )
    },
    {
      title: 'Estado',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={status === 'success' ? 'green' : status === 'rollback' ? 'orange' : 'red'}>
          {status.toUpperCase()}
        </Tag>
      )
    },
    {
      title: 'Acciones',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button size="small" icon={<EyeOutlined />} type="link">Ver</Button>
          <Button size="small" icon={<RollbackOutlined />} type="link">Revertir</Button>
        </Space>
      )
    }
  ];

  return (
    <div style={{ padding: 16 }}>
      <Title level={3}><HistoryOutlined /> Historial de Configuraciones</Title>
      
      <Card>
        <Table 
          columns={columns}
          dataSource={historyData}
          pagination={{ pageSize: 10 }}
          size="small"
        />
      </Card>
    </div>
  );
};

export default ConfigHistoryPanel;