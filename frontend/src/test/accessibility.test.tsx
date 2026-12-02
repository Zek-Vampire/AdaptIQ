import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { EmptyState, ProgressBar, Skeleton } from '@/components/ui/States';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { Tabs } from '@/components/ui/Tabs';
import { PasswordInput } from '@/components/ui/PasswordInput';

/**
 * Automated accessibility scan of the primitives that appear on every screen.
 *
 * jsdom has no layout or paint engine, so colour-contrast is disabled here and
 * covered by the manual contrast review in the Phase 2E report. Everything axe
 * can decide from the DOM (names, roles, ARIA relationships, heading order,
 * form labels) is checked.
 */
async function scan(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: {
      'color-contrast': { enabled: false },
      region: { enabled: false },
    },
  });
  return results.violations;
}

describe('accessibility scan', () => {
  it('finds no violations in a representative settings form', async () => {
    const { container } = render(
      <main>
        <h1>Settings</h1>
        <Card>
          <CardHeader>
            <CardTitle>Learning preferences</CardTitle>
            <CardDescription>Saved to your learner profile.</CardDescription>
          </CardHeader>
          <CardContent>
            <form aria-label="Learning preferences">
              <Input label="Display name" name="displayName" />
              <PasswordInput label="Password" name="password" />
              <Select
                label="Preferred language"
                options={[
                  { value: 'python', label: 'Python' },
                  { value: 'java', label: 'Java' },
                ]}
              />
              <Switch label="Reduce motion" description="Disables transitions." checked={false} onChange={() => {}} />
              <ProgressBar value={0.42} label="Weekly target" />
              <Button type="submit">Save preferences</Button>
            </form>
          </CardContent>
        </Card>
        <Badge variant="outline">Sample data</Badge>
        <Skeleton className="h-4 w-24" />
      </main>,
    );

    expect(await scan(container)).toEqual([]);
  });

  it('finds no violations in tabs and an empty state', async () => {
    const { container } = render(
      <main>
        <h1>Analytics</h1>
        <Tabs
          label="Mastery breakdown views"
          items={[
            { id: 'weakest', label: 'Needs attention', content: <p>No rows.</p> },
            { id: 'all', label: 'All skills', content: <p>No rows.</p> },
          ]}
        />
        <EmptyState title="No activity in this range" description="Try a wider range." />
      </main>,
    );

    expect(await scan(container)).toEqual([]);

    // The tab panel is reachable for keyboard users.
    expect(screen.getByRole('tabpanel')).toHaveAttribute('tabindex', '0');
  });
});
