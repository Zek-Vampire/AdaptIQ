import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { Tabs } from './Tabs';

const items = [
  { id: 'overview', label: 'Overview', content: <p>Overview panel</p> },
  { id: 'details', label: 'Details', content: <p>Details panel</p> },
  { id: 'history', label: 'History', content: <p>History panel</p> },
];

describe('Tabs', () => {
  it('exposes a tablist with a selected tab and its panel', () => {
    render(<Tabs label="Submission details" items={items} />);

    expect(screen.getByRole('tablist', { name: 'Submission details' })).toBeInTheDocument();
    const overview = screen.getByRole('tab', { name: 'Overview' });
    expect(overview).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveAccessibleName('Overview');
    expect(screen.getByText('Overview panel')).toBeInTheDocument();
    expect(screen.queryByText('Details panel')).not.toBeInTheDocument();
  });

  it('switches tabs on click', async () => {
    const user = userEvent.setup();
    render(<Tabs label="Submission details" items={items} />);

    await user.click(screen.getByRole('tab', { name: 'Details' }));

    expect(screen.getByRole('tab', { name: 'Details' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveAccessibleName('Details');
  });

  it('supports arrow, Home and End navigation', async () => {
    const user = userEvent.setup();
    render(<Tabs label="Submission details" items={items} />);

    await user.tab();
    expect(screen.getByRole('tab', { name: 'Overview' })).toHaveFocus();

    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Details' })).toHaveFocus();
    expect(screen.getByRole('tab', { name: 'Details' })).toHaveAttribute('aria-selected', 'true');

    await user.keyboard('{End}');
    expect(screen.getByRole('tab', { name: 'History' })).toHaveFocus();

    await user.keyboard('{Home}');
    expect(screen.getByRole('tab', { name: 'Overview' })).toHaveFocus();
  });

  it('keeps only the selected tab in the tab sequence', () => {
    render(<Tabs label="Submission details" items={items} />);
    expect(screen.getByRole('tab', { name: 'Overview' })).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('tab', { name: 'Details' })).toHaveAttribute('tabindex', '-1');
  });
});
