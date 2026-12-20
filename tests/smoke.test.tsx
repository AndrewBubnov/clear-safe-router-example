import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { resetRouterState } from 'clear-safe-router/core';
import { navigate, renderApp, resetAll } from './helpers';

afterEach(() => {
  cleanup();
  resetRouterState();
});

describe('smoke — everyday flows', () => {
  it('navigates home → invoice list → detail via typed links', async () => {
    resetAll('/');
    renderApp();
    expect(await screen.findByTestId('home')).toBeTruthy();

    await navigate('/invoices/');
    expect(await screen.findByTestId('invoice-list')).toBeTruthy();
    expect(screen.getByText(/Alpha/)).toBeTruthy();

    fireEvent.click(screen.getByRole('link', { name: /inv-1:Alpha/ }));
    expect(await screen.findByTestId('invoice-detail')).toBeTruthy();
    expect(screen.getByTestId('detail-status').textContent).toBe('draft');
  });

  it('search params in the URL drive the list loader', async () => {
    resetAll('/invoices/');
    renderApp();
    const input = await screen.findByLabelText('q');
    fireEvent.change(input, { target: { value: 'Bravo' } });
    expect(await screen.findByText(/Bravo/)).toBeTruthy();
    expect(screen.queryByText(/Alpha/)).toBeNull();
  });

  it('direct deep entry renders the edit screen inside its section layout', async () => {
    resetAll('/invoices/inv-1/edit');
    renderApp();
    expect(await screen.findByTestId('invoice-edit')).toBeTruthy();
    expect(screen.getByTestId('invoices-layout')).toBeTruthy();
  });

  it('a missing invoice shows the error fallback, then the app recovers', async () => {
    resetAll('/invoices/');
    renderApp();
    await screen.findByTestId('invoice-list');

    await navigate('/invoices/inv-404');
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toContain('not found');

    await navigate('/invoices/');
    expect(await screen.findByTestId('invoice-list')).toBeTruthy();
  });
});
