import React from 'react';
import { render, screen } from '../../../test-utils';
import StatCard from '../index';

describe('StatCard', () => {
  const defaultProps = {
    title: 'Test Stat',
    value: 100,
    suffix: '%',
  };

  it('renders basic stat card correctly', () => {
    render(<StatCard {...defaultProps} />);

    expect(screen.getByText('Test Stat')).toBeInTheDocument();
    expect(screen.getByText('100')).toBeInTheDocument();
    expect(screen.getByText('%')).toBeInTheDocument();
  });

  it('shows description tooltip when provided', () => {
    render(
      <StatCard
        {...defaultProps}
        description="Test Description"
      />
    );

    expect(screen.getByRole('img', { name: /info-circle/i })).toBeInTheDocument();
  });

  it('shows up trend with green color', () => {
    render(
      <StatCard
        {...defaultProps}
        trend="up"
        trendValue="10%"
      />
    );

    const trendIcon = screen.getByRole('img', { name: /arrow-up/i });
    expect(trendIcon).toBeInTheDocument();
    expect(trendIcon).toHaveStyle({ color: '#52c41a' });
    expect(screen.getByText('vs anterior: 10%')).toBeInTheDocument();
  });

  it('shows down trend with red color', () => {
    render(
      <StatCard
        {...defaultProps}
        trend="down"
        trendValue="-10%"
      />
    );

    const trendIcon = screen.getByRole('img', { name: /arrow-down/i });
    expect(trendIcon).toBeInTheDocument();
    expect(trendIcon).toHaveStyle({ color: '#f5222d' });
    expect(screen.getByText('vs anterior: -10%')).toBeInTheDocument();
  });

  it('shows loading state', () => {
    render(
      <StatCard
        {...defaultProps}
        loading={true}
      />
    );

    expect(screen.getByRole('alert')).toHaveClass('ant-spin-spinning');
  });

  it('renders with custom prefix', () => {
    render(
      <StatCard
        {...defaultProps}
        prefix="$"
      />
    );

    expect(screen.getByText('$')).toBeInTheDocument();
  });

  it('uses correct precision for decimal values', () => {
    render(
      <StatCard
        {...defaultProps}
        value={100.12345}
        precision={3}
      />
    );

    expect(screen.getByText('100.123')).toBeInTheDocument();
  });
}); 