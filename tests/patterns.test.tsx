import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { resetRouterState } from 'clear-safe-router/core';
import { routerRuntime } from 'clear-safe-router';
import { api } from '../src/api/mock';
import { flush, navigate, renderApp, resetAll } from './helpers';

afterEach(() => {
  cleanup();
  resetRouterState();
  vi.restoreAllMocks();
});

describe('patterns', () => {
  it('guard-flash: a loaderless guarded route never mounts while its async guard is pending', async () => {
    resetAll('/');
    renderApp({ context: { authed: true } });
    expect(await screen.findByTestId('home')).toBeTruthy();

    // Kick the navigation without awaiting it: the guard revalidates against
    // the slow clients endpoint (~300ms), so the target must stay invisible
    // and the current screen must stay put until the guard passes.
    let navPromise!: Promise<void>;
    act(() => {
      navPromise = routerRuntime.navigate('/guarded/secret');
    });
    await flush();
    expect(screen.queryByTestId('guarded-secret')).toBeNull();
    expect(screen.getByTestId('home')).toBeTruthy();

    await act(async () => {
      await navPromise;
    });
    expect(await screen.findByTestId('guarded-secret')).toBeTruthy();
  });

  it('flight sharing: navigation adopts an in-flight prefetch instead of refetching', async () => {
    const listClients = vi.spyOn(api, 'listClients');
    resetAll('/');
    renderApp();
    expect(await screen.findByTestId('home')).toBeTruthy();

    act(() => {
      void routerRuntime.prefetch('/clients/');
    });
    await waitFor(() => expect(listClients).toHaveBeenCalledTimes(1));

    await navigate('/clients/');
    expect(await screen.findByTestId('client-list')).toBeTruthy();
    expect(listClients).toHaveBeenCalledTimes(1);
  });

  it('bound actions: the parent section action runs its own route\'s action, the global hook runs the leaf\'s', async () => {
    resetAll('/invoices/inv-1');
    renderApp();
    expect(await screen.findByTestId('invoice-detail')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'send-parent' }));
    await waitFor(() => expect(screen.getByTestId('action-from').textContent).toBe('parent'));
    expect(await screen.findByText('overdue')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'send-global' }));
    await waitFor(() => expect(screen.getByTestId('detail-status').textContent).toBe('sent'));
  });

  it('double-submit: identical concurrent submissions of one action run once', async () => {
    resetAll('/invoices/inv-1');
    renderApp();
    expect(await screen.findByTestId('invoice-detail')).toBeTruthy();

    const patch = vi.spyOn(api, 'patchInvoice');
    const pay = screen.getByRole('button', { name: 'pay' });
    fireEvent.click(pay);
    fireEvent.click(pay);

    await waitFor(() => expect(screen.getByTestId('detail-status').textContent).toBe('paid'));
    expect(patch).toHaveBeenCalledTimes(1);
  });

  it('invalidate: a server-side change becomes visible after invalidating the path', async () => {
    resetAll('/invoices/');
    renderApp();
    expect(await screen.findByText(/Alpha/)).toBeTruthy();

    await api.patchInvoice('inv-1', { title: 'Alpha2' });
    await act(async () => {
      await routerRuntime.invalidate('/invoices/');
    });
    expect(await screen.findByText(/Alpha2/)).toBeTruthy();
  });

  it('blocker: a dirty edit form blocks navigation until proceed/reset', async () => {
    resetAll('/invoices/inv-1/edit');
    renderApp();
    expect(await screen.findByTestId('invoice-edit')).toBeTruthy();

    fireEvent.click(screen.getByLabelText('dirty'));
    await waitFor(() => expect(screen.getByTestId('blocker-state').textContent).toBe('charged'));

    await navigate('/clients/');
    expect(screen.getByTestId('invoice-edit')).toBeTruthy();
    await waitFor(() => expect(screen.getByTestId('blocker-state').textContent).toBe('blocked'));

    fireEvent.click(screen.getByRole('button', { name: 'stay' }));
    await waitFor(() => expect(screen.getByTestId('blocker-state').textContent).toBe('charged'));
    expect(screen.getByTestId('invoice-edit')).toBeTruthy();

    fireEvent.click(screen.getByLabelText('dirty'));
    await waitFor(() => expect(screen.getByTestId('blocker-state').textContent).toBe('unblocked'));
  });

  it('external cache: revisits are served by TanStack, optimistic rename confirms', async () => {
    resetAll('/products/');
    const { queryClient } = renderApp();
    expect(await screen.findByTestId('product-list')).toBeTruthy();

    await navigate('/products/p1');
    expect(await screen.findByTestId('product-detail')).toBeTruthy();

    const getProduct = vi.spyOn(api, 'getProduct');
    await navigate('/products/');
    await screen.findByTestId('product-list');
    await navigate('/products/p1');
    await screen.findByTestId('product-detail');
    expect(getProduct).toHaveBeenCalledTimes(0);

    const patchProduct = vi.spyOn(api, 'patchProduct');
    fireEvent.click(screen.getByRole('button', { name: 'rename' }));
    expect(await screen.findByText('p1:Renamed')).toBeTruthy();
    expect(patchProduct).toHaveBeenCalledTimes(1);
    expect(queryClient.getQueryData(['product', 'p1'])).toMatchObject({ title: 'Renamed' });
  });

  it('external cache: a failed optimistic rename rolls the fact back', async () => {
    resetAll('/products/p1');
    renderApp();
    expect(await screen.findByTestId('product-detail')).toBeTruthy();
    expect(screen.getByTestId('product-detail').textContent).toContain('p1:Widget');

    const patchProduct = vi.spyOn(api, 'patchProduct').mockRejectedValueOnce(new Error('server down'));
    fireEvent.click(screen.getByRole('button', { name: 'rename' }));
    await waitFor(() => expect(patchProduct).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(screen.getByTestId('product-detail').textContent).toContain('p1:Widget'));
    expect(screen.queryByText('p1:Renamed')).toBeNull();
  });
});
