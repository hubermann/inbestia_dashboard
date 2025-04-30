import React from 'react';
import { render, screen, fireEvent, waitFor } from '../../../test-utils';
import FormBuilder from '../index';

describe('FormBuilder', () => {
  const mockFields = [
    {
      type: 'text',
      name: 'username',
      label: 'Username',
      rules: [{ required: true, message: 'Please enter username' }],
    },
    {
      type: 'select',
      name: 'role',
      label: 'Role',
      options: [
        { value: 'admin', label: 'Admin' },
        { value: 'user', label: 'User' },
      ],
    },
    {
      type: 'switch',
      name: 'active',
      label: 'Active',
    },
  ];

  const mockSubmit = jest.fn();

  beforeEach(() => {
    mockSubmit.mockClear();
  });

  it('renders all field types correctly', () => {
    render(<FormBuilder fields={mockFields} onSubmit={mockSubmit} />);

    expect(screen.getByLabelText('Username')).toBeInTheDocument();
    expect(screen.getByLabelText('Role')).toBeInTheDocument();
    expect(screen.getByLabelText('Active')).toBeInTheDocument();
  });

  it('shows validation errors when submitting empty required fields', async () => {
    render(<FormBuilder fields={mockFields} onSubmit={mockSubmit} />);

    const submitButton = screen.getByText('Guardar');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Please enter username')).toBeInTheDocument();
    });

    expect(mockSubmit).not.toHaveBeenCalled();
  });

  it('submits form with valid data', async () => {
    render(<FormBuilder fields={mockFields} onSubmit={mockSubmit} />);

    fireEvent.change(screen.getByLabelText('Username'), {
      target: { value: 'testuser' },
    });

    fireEvent.click(screen.getByLabelText('Active'));

    const submitButton = screen.getByText('Guardar');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockSubmit).toHaveBeenCalledWith({
        username: 'testuser',
        active: true,
      });
    });
  });

  it('renders with custom submit text', () => {
    render(
      <FormBuilder
        fields={mockFields}
        onSubmit={mockSubmit}
        submitText="Custom Submit"
      />
    );

    expect(screen.getByText('Custom Submit')).toBeInTheDocument();
  });

  it('shows loading state when submitting', () => {
    render(
      <FormBuilder
        fields={mockFields}
        onSubmit={mockSubmit}
        loading={true}
      />
    );

    const submitButton = screen.getByText('Guardar');
    expect(submitButton).toHaveClass('ant-btn-loading');
  });

  it('resets form when clicking clear button', async () => {
    render(<FormBuilder fields={mockFields} onSubmit={mockSubmit} />);

    const usernameInput = screen.getByLabelText('Username');
    fireEvent.change(usernameInput, {
      target: { value: 'testuser' },
    });

    const clearButton = screen.getByText('Limpiar');
    fireEvent.click(clearButton);

    await waitFor(() => {
      expect(usernameInput).toHaveValue('');
    });
  });
}); 