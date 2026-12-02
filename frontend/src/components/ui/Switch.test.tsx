import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';

import { Switch } from './Switch';

function Harness() {
  const [checked, setChecked] = useState(false);
  return (
    <Switch
      label="Reduce motion"
      description="Disables transitions across the app."
      checked={checked}
      onChange={setChecked}
    />
  );
}

describe('Switch', () => {
  it('is a labelled switch with a description, not a checkbox', () => {
    render(<Harness />);

    const toggle = screen.getByRole('switch', { name: 'Reduce motion' });
    expect(toggle).toHaveAttribute('aria-checked', 'false');
    expect(toggle).toHaveAccessibleDescription('Disables transitions across the app.');
  });

  it('toggles with a click and with the keyboard', async () => {
    const user = userEvent.setup();
    render(<Harness />);

    const toggle = screen.getByRole('switch');
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-checked', 'true');

    await user.keyboard(' ');
    expect(toggle).toHaveAttribute('aria-checked', 'false');
  });
});
