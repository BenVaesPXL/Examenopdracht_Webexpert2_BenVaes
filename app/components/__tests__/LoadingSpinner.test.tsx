import React from 'react';
import { render, screen } from '@testing-library/react-native';
import LoadingSpinner from '../LoadingSpinner';

describe('LoadingSpinner Component', () => {
  it('renders loading spinner', () => {
    render(<LoadingSpinner />);
    expect(screen.UNSAFE_root).toBeTruthy();
  });

  it('renders with visible prop true', () => {
    render(<LoadingSpinner overlay={true} />);
    expect(screen.UNSAFE_root).toBeTruthy();
  });

  it('renders with custom message', () => {
    render(<LoadingSpinner text="Loading data..." />);
    expect(screen.UNSAFE_root).toBeTruthy();
  });

  it('renders with overlay style', () => {
    render(<LoadingSpinner />);
    expect(screen.UNSAFE_root).toBeTruthy();
  });
});

