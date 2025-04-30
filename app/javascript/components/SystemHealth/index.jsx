import React from 'react';
import { Card, Tag, Typography } from 'antd';
import { useGetProviderStatusQuery } from '../../store/services/metrics';
import DataTable from '../common/DataTable';

const { Title } = Typography;

const SystemHealth = () => {
  const { data: providers, isLoading } = useGetProviderStatusQuery();

  const columns = [
    {
      title: 'Proveedor',
      dataIndex: 'name',
      key: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name),
    },
    {
      title: 'Estado',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={status === 'active' ? 'green' : 'red'}>
          {status === 'active' ? 'Activo' : 'Inactivo'}
        </Tag>
      ),
      filters: [
        { text: 'Activo', value: 'active' },
        { text: 'Inactivo', value: 'inactive' },
      ],
      onFilter: (value, record) => record.status === value,
    },
    {
      title: 'Última Actualización',
      dataIndex: 'lastUpdate',
      key: 'lastUpdate',
      sorter: (a, b) => new Date(a.lastUpdate) - new Date(b.lastUpdate),
    },
  ];

  return (
    <>
      <Title level={2}>Estado del Sistema</Title>
      <Card>
        <DataTable
          columns={columns}
          dataSource={providers}
          loading={isLoading}
          rowKey="id"
          searchable
        />
      </Card>
    </>
  );
};

export default SystemHealth; 