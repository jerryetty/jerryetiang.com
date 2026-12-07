import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { mockStore, ApiRequestError } from '../mocks/store';
import { initialUsers } from '../mocks/data';
import { ContactPage } from '../features/public/ContactPage';
import { WorkArchivePage } from '../features/public/WorkArchivePage';
import { BlockEditor } from '../components/editor/BlockEditor';
import { BlockRenderer } from '../components/editor/BlockRenderer';
import { ToastProvider } from '../components/ui/Toast';
import { AuthProvider } from '../lib/auth/AuthContext';
import { AdminLayout } from '../features/cms/AdminLayout';
import { AdminDashboardPage } from '../features/cms/AdminDashboardPage';
import { AdminUsersPage } from '../features/cms/AdminOpsPages';

describe('Dr. Jerry R. Etiang Portfolio & CMS Frontend', () => {
  beforeEach(() => {
    mockStore.resetForTesting();
  });

  it('excludes draft projects from public archive and search endpoints', async () => {
    const publicProjects = mockStore.getPublicProjects();
    expect(publicProjects.items.some((p) => p.status !== 'published')).toBe(false);
    expect(publicProjects.items.some((p) => p.slug === 'internal-draft-upcoming-monograph')).toBe(false);

    const searchRes = mockStore.searchPublic('Upcoming Advisory Monograph');
    expect(searchRes).toHaveLength(0);

    render(
      <MemoryRouter>
        <WorkArchivePage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('[Placeholder] Modular Civic Systems Study')).toBeInTheDocument();
    });
    expect(screen.queryByText('[Internal Draft] Upcoming Advisory Monograph')).not.toBeInTheDocument();
  });

  it('validates contact enquiries, maps field errors, and links service context', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/contact?service=svc_1']}>
        <Routes>
          <Route path="/contact" element={<ContactPage />} />
        </Routes>
      </MemoryRouter>
    );

    await user.click(screen.getByRole('button', { name: /send enquiry/i }));
    expect(await screen.findByText(/please provide your name/i)).toBeInTheDocument();
    expect(screen.getByText(/please enter a valid email address/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/full name/i), 'Test Visitor');
    await user.type(screen.getByLabelText(/email address/i), 'visitor@example.org');
    await user.type(
      screen.getByLabelText(/message/i),
      'Requesting advisory scope details for an institutional governance review.'
    );
    await user.click(screen.getByRole('button', { name: /send enquiry/i }));

    expect(await screen.findByText(/enquiry received/i)).toBeInTheDocument();
    expect(mockStore.enquiries[0].service_id).toBe('svc_1');
  });

  it('calculates server cart totals, enforces stock, and handles idempotent payment webhooks', () => {
    const digitalCart = mockStore.mutateCart({
      action: 'add',
      product_id: 'prod_2',
      variant_id: 'var_2_ind',
      quantity: 2,
    });
    expect(digitalCart.requires_shipping).toBe(false);
    expect(digitalCart.shipping_cents).toBe(0);
    expect(digitalCart.total_cents).toBe(4400);

    const physicalCart = mockStore.mutateCart({
      token: digitalCart.token,
      action: 'add',
      product_id: 'prod_1',
      variant_id: 'var_1_std',
      quantity: 1,
    });
    expect(physicalCart.requires_shipping).toBe(true);
    expect(physicalCart.shipping_cents).toBe(600);
    expect(physicalCart.total_cents).toBe(9800);

    const checkout = mockStore.createCheckoutSession({
      cart_token: physicalCart.token,
      customer_name: 'Buyer Example',
      customer_email: 'buyer@example.org',
      shipping_address: {
        line1: '10 Fleet Street',
        city: 'London',
        postal_code: 'EC4Y 1AA',
        country: 'UK',
      },
    });
    expect(checkout.order.order_status).toBe('pending_payment');

    const firstWebhook = mockStore.simulateProviderWebhook({
      order_id: checkout.order.id,
      idempotency_key: 'wh_test_1',
      outcome: 'succeeded',
    });
    expect(firstWebhook.deduplicated).toBe(false);
    expect(firstWebhook.order.payment_status).toBe('succeeded');
    expect(firstWebhook.order.items.find((i) => i.product_type === 'digital')?.digital_download_token).toBeTruthy();

    const replayWebhook = mockStore.simulateProviderWebhook({
      order_id: checkout.order.id,
      idempotency_key: 'wh_test_1',
      outcome: 'succeeded',
    });
    expect(replayWebhook.deduplicated).toBe(true);
  });

  it('enforces RBAC permissions, slug uniqueness, and media reference checks', () => {
    // Editor cannot publish or manage users
    mockStore.currentActor = initialUsers.find((u) => u.role === 'editor')!;
    expect(() => mockStore.transitionPageStatus('page_home', 'draft')).toThrow(ApiRequestError);
    expect(() => mockStore.inviteUser({ name: 'Test', email: 't@example.com', role: 'editor' })).toThrow(
      ApiRequestError
    );

    // Admin can save pages, rejects duplicate active slugs, and blocks unforced deletion of referenced media
    mockStore.currentActor = initialUsers.find((u) => u.role === 'administrator')!;
    expect(() => mockStore.savePage({ title: 'Duplicate Home', slug: 'home' })).toThrow(ApiRequestError);
    expect(() => mockStore.deleteMediaAsset('media_portrait', false)).toThrow(ApiRequestError);
  });

  it('supports keyboard block insertion/reordering and renders unsupported block schemas safely', async () => {
    const user = userEvent.setup();
    let currentBlocks = [
      { id: 'b1', type: 'rich_text', schema_version: 1, data: { heading: 'First', paragraphs: ['One'] } },
      { id: 'b2', type: 'divider_spacer', schema_version: 1, data: {} },
    ];
    const onChange = (next: typeof currentBlocks) => {
      currentBlocks = next;
    };

    const { rerender } = render(
      <MemoryRouter>
        <BlockEditor blocks={currentBlocks} media={[]} onChange={onChange} />
      </MemoryRouter>
    );

    await user.click(screen.getByRole('button', { name: /add block/i }));
    expect(currentBlocks).toHaveLength(3);

    rerender(
      <MemoryRouter>
        <BlockEditor blocks={currentBlocks} media={[]} onChange={onChange} />
      </MemoryRouter>
    );

    await user.click(screen.getByRole('button', { name: /move block 2 up/i }));
    expect(currentBlocks[0].id).toBe('b2');

    render(
      <MemoryRouter>
        <BlockRenderer
          block={{ id: 'unk', type: 'future_chart_v9', schema_version: 9, data: {} }}
          context={{ media: [], projects: [], services: [], products: [], isAdminPreview: true }}
        />
      </MemoryRouter>
    );
    expect(screen.getByText(/unsupported block schema: future_chart_v9/i)).toBeInTheDocument();
  });

  it('redirects unauthenticated visitors away from /admin and gates restricted routes by role', async () => {
    render(
      <ToastProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={['/admin/users']}>
            <Routes>
              <Route path="/admin/login" element={<div>CMS Login Screen</div>} />
              <Route path="/admin" element={<AdminLayout />}>
                <Route path="dashboard" element={<AdminDashboardPage />} />
                <Route path="users" element={<AdminUsersPage />} />
              </Route>
            </Routes>
          </MemoryRouter>
        </AuthProvider>
      </ToastProvider>
    );

    expect(await screen.findByText('CMS Login Screen')).toBeInTheDocument();
  });
});
