import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import SocialGrowth from './SocialGrowth';

const mocks = vi.hoisted(() => ({
  admin: true, user: { id: 'test-admin' } as { id: string } | null,
  invoke: vi.fn(), toast: vi.fn(),
}));
vi.mock('@/context/auth', () => ({ useAuth: () => ({ user: mocks.user, loading: false }) }));
vi.mock('@/hooks/use-toast', () => ({ useToast: () => ({ toast: mocks.toast }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  rpc: () => Promise.resolve({ data: mocks.admin }),
  functions: { invoke: mocks.invoke },
  from: () => ({ select: () => ({ order: () => ({
    limit: () => Promise.resolve({ data: [] }),
    then: (resolve: (value: unknown) => unknown) => Promise.resolve({ data: [] }).then(resolve),
  }) }) }),
} }));

const open = () => render(<HelmetProvider><SocialGrowth /></HelmetProvider>);
beforeEach(() => {
  mocks.admin = true; mocks.user = { id: 'test-admin' };
  mocks.invoke.mockReset(); mocks.toast.mockReset();
});
describe('admin sample button', () => {
  it('requests sample mode and refreshes the draft queue', async () => {
    mocks.invoke.mockResolvedValue({ data: { created_count: 3, note: 'Human review only.' } });
    open();
    fireEvent.click(await screen.findByRole('button', { name: /^Generate sample drafts$/ }));
    await waitFor(() => expect(mocks.invoke).toHaveBeenCalledWith('social-generate', { body: { mode: 'sample' } }));
    await waitFor(() => expect(mocks.toast).toHaveBeenCalledWith(expect.objectContaining({ title: 'Created 3 draft(s)' })));
  });
  it('hides the button from non-admin users', async () => {
    mocks.admin = false;
    open();
    await screen.findByText('Admins only');
    expect(screen.queryByRole('button', { name: 'Generate sample drafts' })).not.toBeInTheDocument();
    expect(mocks.invoke).not.toHaveBeenCalled();
  });
  it('hides the button from anonymous visitors', async () => {
    mocks.user = null;
    open();
    await screen.findByText('Admins only');
    expect(screen.queryByRole('button', { name: 'Generate sample drafts' })).not.toBeInTheDocument();
  });
  it('disables generation while the request is in flight and reports failures', async () => {
    let finish!: (value: unknown) => void;
    mocks.invoke.mockReturnValue(new Promise(resolve => { finish = resolve; }));
    open();
    const button = await screen.findByRole('button', { name: /^Generate sample drafts$/ });
    fireEvent.click(button);
    expect(button).toBeDisabled();
    finish({ error: new Error('Request failed') });
    await waitFor(() => expect(mocks.toast).toHaveBeenCalledWith(expect.objectContaining({ title: 'Generation failed' })));
    await waitFor(() => expect(button).toBeEnabled());
  });
});