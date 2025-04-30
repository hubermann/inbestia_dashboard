import React from 'react';
import { render, screen, fireEvent, waitFor } from '../../../test-utils';
import DataTable from '../index';

describe('DataTable', () => {
  const mockData = [
    { id: 1, name: 'Test 1', status: 'active' },
    { id: 2, name: 'Test 2', status: 'inactive' },
  ];

  const mockColumns = [
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Status', dataIndex: 'status', key: 'status' },
  ];

  it('renders with data and columns', () => {
    render(<DataTable dataSource={mockData} columns={mockColumns} />);
    
    expect(screen.getByText('Test 1')).toBeInTheDocument();
    expect(screen.getByText('Test 2')).toBeInTheDocument();
  });

  it('shows search input when searchable is true', () => {
    render(<DataTable dataSource={mockData} columns={mockColumns} searchable={true} />);
    
    expect(screen.getByPlaceholderText('Buscar...')).toBeInTheDocument();
  });

  it('hides search input when searchable is false', () => {
    render(<DataTable dataSource={mockData} columns={mockColumns} searchable={false} />);
    
    expect(screen.queryByPlaceholderText('Buscar...')).not.toBeInTheDocument();
  });

  it('filters data when searching', async () => {
    render(<DataTable dataSource={mockData} columns={mockColumns} searchable={true} />);
    
    const searchInput = screen.getByPlaceholderText('Buscar...');
    fireEvent.change(searchInput, { target: { value: 'Test 1' } });
    
    await waitFor(() => {
      expect(screen.getByText('Test 1')).toBeInTheDocument();
      expect(screen.queryByText('Test 2')).not.toBeInTheDocument();
    });
  });

  it('shows loading state', () => {
    render(<DataTable dataSource={mockData} columns={mockColumns} loading={true} />);
    
    expect(screen.getByRole('alert')).toHaveClass('ant-spin-spinning');
  });

  it('shows pagination when enabled', () => {
    render(<DataTable dataSource={mockData} columns={mockColumns} pagination={true} />);
    
    expect(screen.getByText('Total 2 registros')).toBeInTheDocument();
  });

  it('hides pagination when disabled', () => {
    render(<DataTable dataSource={mockData} columns={mockColumns} pagination={false} />);
    
    expect(screen.queryByText('Total 2 registros')).not.toBeInTheDocument();
  });
}); 