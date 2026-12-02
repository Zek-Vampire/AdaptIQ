import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';

import { SegmentedControl } from './SegmentedControl';

const items = [
  { id: 'problem', label: 'Problem' },
  { id: 'code', label: 'Code & results' },
];

function Harness({ onChange }: { onChange?: (id: string) => void }) {
  const [value, setValue] = useState('problem');

  return (
    <SegmentedControl
      label="Coding lab panes"
      items={items}
      value={value}
      onChange={(id) => {
        setValue(id);
        onChange?.(id);
      }}
    />
  );
}

describe('SegmentedControl', () => {
  it('names the group and marks the current option as pressed', () => {
    render(<Harness />);

    expect(screen.getByRole('group', { name: 'Coding lab panes' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Problem' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Code & results' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('changes the pressed option by click and by keyboard', async () => {
    const user = userEvent.setup();
    const changes: string[] = [];
    render(<Harness onChange={(id) => changes.push(id)} />);

    await user.click(screen.getByRole('button', { name: 'Code & results' }));
    expect(changes).toEqual(['code']);
    expect(screen.getByRole('button', { name: 'Code & results' })).toHaveAttribute('aria-pressed', 'true');

    // Options keep native Tab order, so Enter on a focused option selects it.
    screen.getByRole('button', { name: 'Problem' }).focus();
    await user.keyboard('{Enter}');

    expect(changes).toEqual(['code', 'problem']);
    expect(screen.getByRole('button', { name: 'Problem' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('disables an unavailable option without hiding it', async () => {
    const user = userEvent.setup();
    const changes: string[] = [];
    render(
      <SegmentedControl
        label="Analytics ranges"
        value="7d"
        onChange={(id) => changes.push(id)}
        items={[
          { id: '7d', label: '7 days' },
          { id: '90d', label: '90 days', disabled: true },
        ]}
      />,
    );

    const disabled = screen.getByRole('button', { name: '90 days' });
    expect(disabled).toBeDisabled();

    await user.click(disabled);
    expect(changes).toEqual([]);
  });
});
