import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import { AppProviders } from '@/app/providers/AppProviders';
import { routes } from '@/app/router';

/**
 * Mock-mode workflow tests.
 *
 * These render the real route table, providers, React Query client and mock
 * service layer in jsdom. They are integration tests rather than browser
 * end-to-end tests: no HTTP mode is exercised and no response is fabricated.
 * The mock API's 260ms latency is deliberately kept so loading states are real.
 */

const MOCK_SESSION_KEY = 'adaptiq.mock-session';

function renderApp(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  return render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  );
}

function startMockSession() {
  window.localStorage.setItem(MOCK_SESSION_KEY, 'mock-user');
}

function linkTo(prefix: string): HTMLElement | undefined {
  return screen.getAllByRole('link').find((link) => link.getAttribute('href')?.startsWith(prefix));
}

describe('public entry', () => {
  it('takes a new learner from the landing page through registration to the dashboard', async () => {
    const user = userEvent.setup();
    renderApp('/');

    expect(
      await screen.findByRole('heading', { level: 1, name: /learning that understands/i }),
    ).toBeInTheDocument();

    await user.click(screen.getAllByRole('link', { name: /get started/i })[0]);

    expect(await screen.findByRole('heading', { level: 1, name: /create your learner account/i })).toBeInTheDocument();

    // Required fields render a decorative "*" inside the label; the regexes
    // match the visible label text rather than the raw label content.
    await user.type(screen.getByLabelText(/^Full name\s*\*/), 'Jamie Chen');
    await user.type(screen.getByLabelText(/^Username\s*\*/), 'jamiechen');
    await user.type(screen.getByLabelText(/^Email\s*\*/), 'jamie@example.com');
    await user.type(screen.getByLabelText(/^Password\s*\*/), 'long-enough-password');
    await user.type(screen.getByLabelText(/^Confirm password\s*\*/), 'long-enough-password');
    await user.selectOptions(screen.getByLabelText('Preferred language'), 'cpp');

    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(
      await screen.findByRole('heading', { level: 1, name: /welcome back, jamie/i }, { timeout: 10_000 }),
    ).toBeInTheDocument();
  });

  it('signs in with the mock account and lands on the dashboard', async () => {
    const user = userEvent.setup();
    renderApp('/login');

    await user.click(await screen.findByRole('button', { name: /use demo account/i }));

    expect(
      await screen.findByRole('heading', { level: 1, name: /welcome back/i }, { timeout: 10_000 }),
    ).toBeInTheDocument();
  });

  it('restores the requested protected route after signing in', async () => {
    const user = userEvent.setup();
    renderApp('/analytics');

    // The guard redirects to /login and records where the learner was going.
    expect(await screen.findByRole('heading', { level: 1, name: 'Sign in' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /use demo account/i }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Analytics' }, { timeout: 10_000 })).toBeInTheDocument();
  });
});

describe('workspace', () => {
  it('moves from the dashboard into a learning path and then a skill', async () => {
    const user = userEvent.setup();
    startMockSession();
    renderApp('/dashboard');

    await screen.findByRole('heading', { level: 1, name: /welcome back/i }, { timeout: 10_000 });

    // Continue-learning card links to the active path.
    const pathLink = await waitFor(() => {
      const link = linkTo('/learning-paths/');
      if (!link) throw new Error('path link not rendered yet');
      return link;
    });
    await user.click(pathLink);

    expect(await screen.findByText('Path contents', {}, { timeout: 10_000 })).toBeInTheDocument();

    const skillLink = await waitFor(() => {
      const link = linkTo('/skills/');
      if (!link) throw new Error('skill link not rendered yet');
      return link;
    });
    await user.click(skillLink);

    expect((await screen.findAllByText(/mastery/i, {}, { timeout: 10_000 })).length).toBeGreaterThan(0);
  });

  it('accepts a recommendation and moves it out of the pending list', async () => {
    const user = userEvent.setup();
    startMockSession();
    renderApp('/recommendations');

    const acceptButtons = await screen.findAllByRole('button', { name: 'Accept' }, { timeout: 10_000 });
    expect(acceptButtons.length).toBeGreaterThan(0);

    const pendingBefore = screen.getAllByRole('tab', { name: /pending/i })[0];

    await user.click(acceptButtons[0]);

    await waitFor(
      () => {
        expect(screen.getAllByRole('button', { name: 'Accept' }).length).toBeLessThan(acceptButtons.length);
      },
      { timeout: 10_000 },
    );
    expect(pendingBefore).toBeInTheDocument();
  });

  it('changes the analytics date range', async () => {
    const user = userEvent.setup();
    startMockSession();
    renderApp('/analytics');

    await screen.findByRole('heading', { level: 1, name: 'Analytics' }, { timeout: 10_000 });

    const ninetyDays = screen.getByRole('button', { name: '90 days' });
    expect(ninetyDays).toHaveAttribute('aria-pressed', 'false');

    await user.click(ninetyDays);
    expect(ninetyDays).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: '30 days' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('edits and saves the profile', async () => {
    const user = userEvent.setup();
    startMockSession();
    renderApp('/profile');

    await screen.findByRole('heading', { level: 1, name: 'Profile' }, { timeout: 10_000 });
    await user.click(screen.getByRole('button', { name: 'Edit profile' }));

    const dialog = await screen.findByRole('dialog', { name: 'Edit profile' });
    const nameField = within(dialog).getByLabelText(/^Full name\s*\*/);
    const save = within(dialog).getByRole('button', { name: 'Save changes' });
    expect(save).toBeDisabled();

    await user.clear(nameField);
    await user.type(nameField, 'Alex Morgan');
    expect(save).toBeEnabled();

    await user.click(save);

    expect(await screen.findByText('Profile updated.', {}, { timeout: 10_000 })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Alex Morgan' })).toBeInTheDocument();
  });

  it('keeps a settings preference after the app is reloaded', async () => {
    const user = userEvent.setup();
    startMockSession();
    const { unmount } = renderApp('/settings');

    const toggle = await screen.findByRole('switch', { name: 'Reduce motion' }, { timeout: 10_000 });
    expect(toggle).toHaveAttribute('aria-checked', 'false');

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-checked', 'true');
    expect(document.documentElement.dataset.reduceMotion).toBe('true');

    unmount();

    renderApp('/settings');
    const restored = await screen.findByRole('switch', { name: 'Reduce motion' }, { timeout: 10_000 });
    expect(restored).toHaveAttribute('aria-checked', 'true');
    expect(document.documentElement.dataset.reduceMotion).toBe('true');
  });

  it('signs out to the login screen', async () => {
    const user = userEvent.setup();
    startMockSession();
    renderApp('/settings');

    await screen.findByRole('heading', { level: 1, name: 'Settings' }, { timeout: 10_000 });
    await user.click(screen.getByRole('button', { name: 'Sign out' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Sign in' }, { timeout: 10_000 })).toBeInTheDocument();
    expect(window.localStorage.getItem(MOCK_SESSION_KEY)).toBeNull();
  });

  it('finds a skill in the graph search and opens it from the details panel', async () => {
    const user = userEvent.setup();
    startMockSession();
    renderApp('/skill-graph');

    const search = await screen.findByLabelText('Search skills', {}, { timeout: 10_000 });
    await user.type(search, 'sort');

    expect(await screen.findByText(/1 matching skill/i, {}, { timeout: 10_000 })).toBeInTheDocument();

    const chip = within(screen.getByText('Matches').closest('div') as HTMLElement).getAllByRole('button')[0];
    expect(chip).toBeInTheDocument();
    await user.click(chip);

    expect(await screen.findByRole('link', { name: /open skill page/i }, { timeout: 10_000 })).toBeInTheDocument();
  });

  it('runs a solution in the coding lab and shows the run result', async () => {
    const user = userEvent.setup();
    startMockSession();
    renderApp('/coding-lab');

    const run = await screen.findByRole('button', { name: 'Run' }, { timeout: 10_000 });
    expect(run).toBeEnabled();

    await user.click(run);

    expect(await screen.findByText('Run result', {}, { timeout: 10_000 })).toBeInTheDocument();
    expect(await screen.findByText(/Run · not recorded/i, {}, { timeout: 10_000 })).toBeInTheDocument();
  });
});
