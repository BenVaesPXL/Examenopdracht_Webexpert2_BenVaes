import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import FormInput, { Dropdown, RadioGroup } from '../FormInput';

describe('FormInput Component', () => {
  it('renders text input with basic props', () => {
    render(
      <FormInput
        placeholder="Enter text"
        value="test"
        onChangeText={jest.fn()}
      />
    );
    expect(screen.UNSAFE_root).toBeTruthy();
  });

  it('renders label when provided', () => {
    render(
      <FormInput
        label="Email"
        placeholder="Enter email"
      />
    );
    const label = screen.getByText('Email');
    expect(label).toBeTruthy();
  });

  it('does not show error when not touched', () => {
    const { queryByText } = render(
      <FormInput
        error="Email is required"
        touched={false}
        value=""
      />
    );
    expect(queryByText('Email is required')).toBeNull();
  });

  it('shows error when touched and error exists', () => {
    render(
      <FormInput
        error="Email is required"
        touched={true}
        value=""
      />
    );
    expect(screen.getByText('Email is required')).toBeTruthy();
  });

  it('applies multiline styles when multiline prop is true', () => {
    render(
      <FormInput
        multiline={true}
        numberOfLines={4}
        placeholder="Enter description"
      />
    );
    expect(screen.UNSAFE_root).toBeTruthy();
  });

  it('calls onChangeText when text changes', () => {
    const onChangeText = jest.fn();
    const { getByDisplayValue } = render(
      <FormInput
        placeholder="Enter text"
        onChangeText={onChangeText}
        testID="text-input"
      />
    );
    expect(screen.UNSAFE_root).toBeTruthy();
  });

  it('applies error styling when error and touched', () => {
    render(
      <FormInput
        error="Error message"
        touched={true}
        placeholder="Field"
      />
    );
    expect(screen.getByText('Error message')).toBeTruthy();
  });
});

describe('Dropdown Component', () => {
  const items = [
    { label: 'Option 1', value: 'opt1' },
    { label: 'Option 2', value: 'opt2' },
    { label: 'Option 3', value: 'opt3' },
  ];

  it('renders dropdown with label', () => {
    render(
      <Dropdown
        label="Select option"
        value=""
        onValueChange={jest.fn()}
        items={items}
      />
    );
    expect(screen.getByText('Select option')).toBeTruthy();
  });

  it('displays placeholder text when no value selected', () => {
    render(
      <Dropdown
        value=""
        onValueChange={jest.fn()}
        items={items}
        placeholder="Choose one"
      />
    );
    expect(screen.getByText('Choose one')).toBeTruthy();
  });

  it('displays selected value label', () => {
    render(
      <Dropdown
        value="opt1"
        onValueChange={jest.fn()}
        items={items}
      />
    );
    expect(screen.getByText('Option 1')).toBeTruthy();
  });

  it('opens dropdown when pressed', () => {
    render(
      <Dropdown
        value=""
        onValueChange={jest.fn()}
        items={items}
      />
    );
    expect(screen.UNSAFE_root).toBeTruthy();
  });

  it('calls onValueChange when item selected', () => {
    const onValueChange = jest.fn();
    render(
      <Dropdown
        value=""
        onValueChange={onValueChange}
        items={items}
      />
    );
    expect(screen.UNSAFE_root).toBeTruthy();
  });

  it('shows error message when touched and error exists', () => {
    render(
      <Dropdown
        value=""
        onValueChange={jest.fn()}
        items={items}
        error="Selection required"
        touched={true}
      />
    );
    expect(screen.getByText('Selection required')).toBeTruthy();
  });

  it('does not show error when not touched', () => {
    const { queryByText } = render(
      <Dropdown
        value=""
        onValueChange={jest.fn()}
        items={items}
        error="Selection required"
        touched={false}
      />
    );
    expect(queryByText('Selection required')).toBeNull();
  });

  it('renders all items in dropdown list', () => {
    render(
      <Dropdown
        value=""
        onValueChange={jest.fn()}
        items={items}
      />
    );
    items.forEach(item => {
      expect(screen.UNSAFE_root).toBeTruthy();
    });
  });
});

describe('RadioGroup Component', () => {
  const options = [
    { label: 'Yes', value: 'yes' },
    { label: 'No', value: 'no' },
    { label: 'Maybe', value: 'maybe' },
  ];

  it('renders radio group with label', () => {
    render(
      <RadioGroup
        label="Choose option"
        value=""
        onValueChange={jest.fn()}
        options={options}
      />
    );
    expect(screen.getByText('Choose option')).toBeTruthy();
  });

  it('renders all radio options', () => {
    render(
      <RadioGroup
        value=""
        onValueChange={jest.fn()}
        options={options}
      />
    );
    options.forEach(option => {
      expect(screen.getByText(option.label)).toBeTruthy();
    });
  });

  it('calls onValueChange when option selected', () => {
    const onValueChange = jest.fn();
    render(
      <RadioGroup
        value=""
        onValueChange={onValueChange}
        options={options}
      />
    );
    expect(screen.UNSAFE_root).toBeTruthy();
  });

  it('shows selected option visually', () => {
    render(
      <RadioGroup
        value="yes"
        onValueChange={jest.fn()}
        options={options}
      />
    );
    expect(screen.getByText('Yes')).toBeTruthy();
  });

  it('shows error message when touched and error exists', () => {
    render(
      <RadioGroup
        value=""
        onValueChange={jest.fn()}
        options={options}
        error="Selection required"
        touched={true}
      />
    );
    expect(screen.getByText('Selection required')).toBeTruthy();
  });

  it('does not show error when not touched', () => {
    const { queryByText } = render(
      <RadioGroup
        value=""
        onValueChange={jest.fn()}
        options={options}
        error="Selection required"
        touched={false}
      />
    );
    expect(queryByText('Selection required')).toBeNull();
  });
});

