import React from 'react';
import { Form, Input, Select, DatePicker, Switch, Button, Space, InputNumber } from 'antd';

const FormBuilder = ({
  fields,
  onSubmit,
  initialValues = {},
  submitText = 'Guardar',
  layout = 'vertical',
  loading = false,
}) => {
  const [form] = Form.useForm();

  const renderField = (field) => {
    const { type, name, label, options, rules = [], ...rest } = field;

    switch (type) {
      case 'text':
        return <Input {...rest} />;
      case 'number':
        return <InputNumber style={{ width: '100%' }} {...rest} />;
      case 'select':
        return (
          <Select {...rest}>
            {options?.map((option) => (
              <Select.Option key={option.value} value={option.value}>
                {option.label}
              </Select.Option>
            ))}
          </Select>
        );
      case 'date':
        return <DatePicker style={{ width: '100%' }} {...rest} />;
      case 'switch':
        return <Switch {...rest} />;
      default:
        return <Input {...rest} />;
    }
  };

  const handleSubmit = async (values) => {
    try {
      await onSubmit(values);
      form.resetFields();
    } catch (error) {
      console.error('Error al enviar el formulario:', error);
    }
  };

  return (
    <Form
      form={form}
      layout={layout}
      onFinish={handleSubmit}
      initialValues={initialValues}
    >
      {fields.map((field) => (
        <Form.Item
          key={field.name}
          label={field.label}
          name={field.name}
          rules={field.rules}
          valuePropName={field.type === 'switch' ? 'checked' : 'value'}
        >
          {renderField(field)}
        </Form.Item>
      ))}
      <Form.Item>
        <Space>
          <Button type="primary" htmlType="submit" loading={loading}>
            {submitText}
          </Button>
          <Button onClick={() => form.resetFields()}>Limpiar</Button>
        </Space>
      </Form.Item>
    </Form>
  );
};

export default FormBuilder; 