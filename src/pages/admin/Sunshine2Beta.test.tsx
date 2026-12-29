import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Sunshine2Beta from './Sunshine2Beta';

const mocks = vi.hoisted(() => ({
  admin: true,
  user: { id: 'founder' } as { id: string } | null,
  rpc: vi.fn(),
  invoke: vi.fn(),
}));

vi.mock('@/context/auth', () => ({ useAuth: () => ({ user: mocks.user, loading: false }) }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: { rpc: mocks.rpc, functions: { invoke: mocks.invoke } },
}));

const open = () => render(<HelmetProvider><MemoryRouter><Sunshine2Beta /></MemoryRouter></HelmetProvider>);

beforeEach(() => {
  mocks.admin = true;
  mocks.user = { id: 'founder' };
  mocks.rpc.mockReset();
  mocks.rpc.mockImplementation(() => Promise.resolve({ data: mocks.admin, error: null }));
  mocks.invoke.mockReset();
});

describe('Sunshine 2.0 private founder test screen', () => {
  it('does not call the beta for anonymous visitors', async () => {
    mocks.user = null;
    open();
    await screen.findByText('Founder sign-in required');
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.invoke).not.toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Send test request' })).not.toBeInTheDocument();
  });

  it('does not call the beta for signed-in non-admin users', async () => {
    mocks.admin = false;
    open();
    await screen.findByText('Admins only');
    expect(mocks.invoke).not.toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Send test request' })).not.toBeInTheDocument();
  });

  it('sends one admin request and shows the reply and counted cost', async () => {
    mocks.invoke.mockResolvedValue({
      data: {
        reply: 'Hello, Michael.',
        model: 'openai/gpt-6-astra',
        budget: { limitUsd: 10, countedUsd: 0.01, reconciled: true },
      },
      error: null,
    });
    open();
    const button = await screen.findByRole('button', { name: 'Send test request' });
    fireEvent.click(button);
    await waitFor(() => expect(mocks.invoke).toHaveBeenCalledWith('sunshine2-beta', {
      body: { message: 'Hello Little Sunshine — please introduce yourself briefly and tell me what you can help with.', history: [] },
    }));
    await screen.findByText('Hello, Michael.');
    expect(screen.getByText('US$0.0100')).toBeInTheDocument();
    expect(mocks.invoke).toHaveBeenCalledTimes(1);
  });
});
