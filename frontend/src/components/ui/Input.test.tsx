import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Input } from './Input';
import { Select } from './Select';
import { Textarea } from './Textarea';

describe('Input', () => {
  it('associates the label, hint and field', () => {
    render(<Input label="Email" hint="We never share it." />);

    const field = screen.getByLabelText('Email');
    expect(field).toHaveAccessibleDescription('We never share it.');
    expect(field).not.toHaveAttribute('aria-invalid');
  });

  it('links a validation error to the field and announces it', () => {
    render(<Input label="Email" hint="We never share it." error="Enter a valid email address." />);

    const field = screen.getByLabelText('Email');
    expect(field).toHaveAttribute('aria-invalid', 'true');
    const error = screen.getByRole('alert');
    expect(error).toHaveTextContent('Enter a valid email address.');
    expect(field).toHaveAttribute('aria-describedby', error.id);
    // The hint is replaced, so aria-describedby must not point at a removed node.
    expect(screen.queryByText('We never share it.')).not.toBeInTheDocument();
  });

  it('keeps the field reachable when a trailing action is present', () => {
    render(<Input label="Search" trailingAction={<button type="button">Clear</button>} />);
    expect(screen.getByLabelText('Search')).toHaveClass('pr-12');
    expect(screen.getByRole('button', { name: 'Clear' })).toBeInTheDocument();
  });
});

describe('Select and Textarea', () => {
  it('label their native controls and expose errors the same way', () => {
    render(
      <>
        <Select label="Language" options={[{ value: 'python', label: 'Python' }]} error="Choose a language." />
        <Textarea label="Goal" error="Describe your goal." />
      </>,
    );

    const select = screen.getByLabelText('Language');
    expect(select).toHaveAttribute('aria-invalid', 'true');
    expect(select).toHaveAccessibleDescription('Choose a language.');

    const textarea = screen.getByLabelText('Goal');
    expect(textarea).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getAllByRole('alert')).toHaveLength(2);
  });
});
