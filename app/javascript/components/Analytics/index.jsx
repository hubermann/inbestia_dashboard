import React from 'react';
import { Row, Col, Typography, Card } from 'antd';
import { useGetSystemMetricsQuery } from '../../store/services/metrics';
import StatCard from '../common/StatCard';
import FormBuilder from '../common/FormBuilder';

const { Title } = Typography;

const Analytics = () => {
  const { data: metrics, isLoading } = useGetSystemMetricsQuery();

  const filterFields = [
    {
      type: 'date',
      name: 'startDate',
      label: 'Fecha Inicio',
      rules: [{ required: true, message: 'Por favor seleccione una fecha de inicio' }],
    },
    {
      type: 'date',
      name: 'endDate',
      label: 'Fecha Fin',
      rules: [{ required: true, message: 'Por favor seleccione una fecha de fin' }],
    },
    {
      type: 'select',
      name: 'interval',
      label: 'Intervalo',
      options: [
        { value: 'hour', label: 'Por Hora' },
        { value: 'day', label: 'Por Día' },
        { value: 'week', label: 'Por Semana' },
        { value: 'month', label: 'Por Mes' },
      ],
      rules: [{ required: true, message: 'Por favor seleccione un intervalo' }],
    },
  ];

  const handleFilterSubmit = (values) => {
    console.log('Filtros aplicados:', values);
    // Aquí iría la lógica para actualizar los datos según los filtros
  };

  return (
    <>
      <Title level={2}>Análisis y Métricas</Title>
      
      <Card style={{ marginBottom: 16 }}>
        <FormBuilder
          fields={filterFields}
          onSubmit={handleFilterSubmit}
          layout="inline"
          submitText="Aplicar Filtros"
        />
      </Card>

      <Row gutter={[16, 16]}>
        {metrics?.map((metric, index) => (
          <Col key={index} xs={24} sm={12} lg={8}>
            <StatCard
              title={metric.name}
              value={metric.value}
              loading={isLoading}
              description={metric.description}
              trend={metric.trend}
              trendValue={metric.previousValue}
            >
              <div style={{ height: '300px' }}>
                {/* Aquí irá el gráfico correspondiente */}
                <p>Gráfico de {metric.name}</p>
              </div>
            </StatCard>
          </Col>
        ))}
      </Row>
    </>
  );
};

export default Analytics; 