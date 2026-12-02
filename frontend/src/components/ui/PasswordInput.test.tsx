import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { PasswordInput } from './PasswordInput';

describe('PasswordInput', () => {
  it('starts masked and names the reveal action', () => {
    render(<PasswordInput label="Password" value="secret" onChange={() => {}} />);

    const input = screen.getByLabelText('Password');
    expect(input).toHaveAttribute('type', 'password');
    expect(screen.getByRole('button', { name: 'Show password' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('reveals the value and updates its accessible name', async () => {
    const user = userEvent.setup();
    render(<PasswordInput label="Password" defaultValue="secret" onChange={() => {}} />);

    await user.click(screen.getByRole('button', { name: 'Show password' }));

    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'text');
    const hide = screen.getByRole('button', { name: 'Hide password' });
    expect(hide).toHaveAttribute('aria-pressed', 'true');
    expect(hide).toHaveAccessibleName('Hide password');
  });

  it('names the field the toggle controls', async () => {
    const user = userEvent.setup();
    render(<PasswordInput label="Confirm password" defaultValue="" onChange={() => {}} />);

    const toggle = screen.getByRole('button', { name: 'Show confirm password' });
    expect(toggle).toHaveAttribute('aria-controls', screen.getByLabelText('Confirm password').id);

    await user.click(toggle);
    expect(screen.getByRole('button', { name: 'Hide confirm password' })).toBeInTheDocument();
  });

  it('works from the keyboard and keeps the field labelled', async () => {
    const user = userEvent.setup();
    render(<PasswordInput label="Password" defaultValue="" onChange={() => {}} />);

    await user.tab(); // field
    await user.tab(); // toggle
    expect(screen.getByRole('button', { name: 'Show password' })).toHaveFocus();

    await user.keyboard('{Enter}');
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'text');
  });
});
