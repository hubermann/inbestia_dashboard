import React from 'react';
import { Table, Input, Space } from 'antd';
import { SearchOutlined } from '@ant-design/icons';

const { Search } = Input;

const DataTable = ({
  columns,
  dataSource,
  loading,
  searchable = true,
  pagination = true,
  rowKey = 'id',
  ...props
}) => {
  const [searchText, setSearchText] = React.useState('');
  const [filteredData, setFilteredData] = React.useState(dataSource);

  React.useEffect(() => {
    setFilteredData(dataSource);
  }, [dataSource]);

  const handleSearch = (value) => {
    setSearchText(value);
    const filtered = dataSource?.filter((item) =>
      Object.values(item).some((val) =>
        val?.toString().toLowerCase().includes(value.toLowerCase())
      )
    );
    setFilteredData(filtered);
  };

  const defaultPagination = {
    showSizeChanger: true,
    showQuickJumper: true,
    showTotal: (total) => `Total ${total} registros`,
    pageSize: 10,
  };

  return (
    <Space direction="vertical" style={{ width: '100%' }}>
      {searchable && (
        <Search
          placeholder="Buscar..."
          allowClear
          enterButton={<SearchOutlined />}
          size="large"
          onSearch={handleSearch}
          style={{ maxWidth: 300 }}
        />
      )}
      <Table
        columns={columns}
        dataSource={searchText ? filteredData : dataSource}
        loading={loading}
        rowKey={rowKey}
        pagination={pagination ? defaultPagination : false}
        {...props}
      />
    </Space>
  );
};

export default DataTable; 