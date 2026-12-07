import {
  ApiErrorEnvelope,
  AuditEvent,
  Cart,
  ContentCategory,
  DashboardSummary,
  Enquiry,
  MediaAsset,
  NavigationMenu,
  Order,
  OrderStatus,
  Page,
  PaymentStatus,
  Permission,
  Product,
  ProfileData,
  Project,
  SearchResult,
  Service,
  SiteSettings,
  User,
} from '../types';
import {
  initialAuditEvents,
  initialCategories,
  initialEnquiries,
  initialMediaAssets,
  initialNavigationMenus,
  initialOrders,
  initialPages,
  initialProducts,
  initialProfile,
  initialProjects,
  initialServices,
  initialSiteSettings,
  initialUsers,
  ROLE_PERMISSIONS,
} from './data';
import { slugify, validateCheckoutInput, validateEnquiryInput } from '../lib/validation';

export class ApiRequestError extends Error {
  status: number;
  envelope: ApiErrorEnvelope;

  constructor(status: number, envelope: ApiErrorEnvelope) {
    super(envelope.error.message);
    this.status = status;
    this.envelope = envelope;
  }
}

function makeRequestId(): string {
  return `req_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function fail(
  status: number,
  code: string,
  message: string,
  details?: Record<string, string[]>
): never {
  throw new ApiRequestError(status, {
    error: {
      code,
      message,
      details,
      request_id: makeRequestId(),
    },
  });
}

class InMemoryPlatformStore {
  users: User[] = structuredClone(initialUsers);
  media: MediaAsset[] = structuredClone(initialMediaAssets);
  categories: ContentCategory[] = structuredClone(initialCategories);
  profile: ProfileData = structuredClone(initialProfile);
  projects: Project[] = structuredClone(initialProjects);
  services: Service[] = structuredClone(initialServices);
  products: Product[] = structuredClone(initialProducts);
  pages: Page[] = structuredClone(initialPages);
  menus: NavigationMenu[] = structuredClone(initialNavigationMenus);
  settings: SiteSettings = structuredClone(initialSiteSettings);
  enquiries: Enquiry[] = structuredClone(initialEnquiries);
  orders: Order[] = structuredClone(initialOrders);
  auditEvents: AuditEvent[] = structuredClone(initialAuditEvents);
  carts: Map<string, Cart> = new Map();
  previewTokens: Map<string, { pageId: string; expiresAt: number }> = new Map();
  processedWebhookKeys: Set<string> = new Set();

  currentActor: User | null = null;

  resetForTesting() {
    this.users = structuredClone(initialUsers);
    this.media = structuredClone(initialMediaAssets);
    this.categories = structuredClone(initialCategories);
    this.profile = structuredClone(initialProfile);
    this.projects = structuredClone(initialProjects);
    this.services = structuredClone(initialServices);
    this.products = structuredClone(initialProducts);
    this.pages = structuredClone(initialPages);
    this.menus = structuredClone(initialNavigationMenus);
    this.settings = structuredClone(initialSiteSettings);
    this.enquiries = structuredClone(initialEnquiries);
    this.orders = structuredClone(initialOrders);
    this.auditEvents = structuredClone(initialAuditEvents);
    this.carts.clear();
    this.previewTokens.clear();
    this.processedWebhookKeys.clear();
    this.currentActor = null;
  }

  requirePermission(permission: Permission): User {
    if (!this.currentActor) {
      fail(401, 'unauthenticated', 'Authentication is required to perform this action.');
    }
    if (!this.currentActor.permissions.includes(permission)) {
      fail(403, 'forbidden', `Your role (${this.currentActor.role}) does not have the "${permission}" permission.`);
    }
    return this.currentActor;
  }

  recordAudit(actor: User, action: string, entityType: string, entityId: string, summary: string) {
    this.auditEvents.unshift({
      id: `aud_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      actor_id: actor.id,
      actor_name: actor.name,
      actor_role: actor.role,
      action,
      entity_type: entityType,
      entity_id: entityId,
      summary,
      created_at: new Date().toISOString(),
    });
  }

  // Public helpers
  getPublicSite() {
    return {
      settings: this.settings,
      menus: this.menus,
      media: this.media,
    };
  }

  getPublishedPageBySlug(slug: string): Page {
    const clean = slug === '' ? 'home' : slug.replace(/^\/+/, '');
    const found = this.pages.find((p) => p.slug === clean && p.status === 'published');
    if (!found) {
      fail(404, 'not_found', `No published page found at "/${clean}".`);
    }
    return structuredClone(found);
  }

  getNavigation(location: 'header' | 'footer' | 'legal'): NavigationMenu {
    const menu = this.menus.find((m) => m.location === location);
    if (!menu) return { location, name: location, items: [] };
    return {
      ...menu,
      items: menu.items
        .filter((i) => i.visible)
        .sort((a, b) => a.display_order - b.display_order),
    };
  }

  getPublicProjects(params?: { category?: string; page?: number; per_page?: number }) {
    const published = this.projects
      .filter((p) => p.status === 'published')
      .filter((p) => !params?.category || params.category === 'all' || p.category_id === params.category || slugify(p.category_name) === params.category)
      .sort((a, b) => a.display_order - b.display_order);

    const page = params?.page ?? 1;
    const perPage = params?.per_page ?? 6;
    const total = published.length;
    const totalPages = Math.max(1, Math.ceil(total / perPage));
    const start = (page - 1) * perPage;

    return {
      items: structuredClone(published.slice(start, start + perPage)),
      total,
      page,
      per_page: perPage,
      total_pages: totalPages,
      categories: this.categories.filter((c) => c.type === 'project'),
    };
  }

  getPublicProjectBySlug(slug: string): { project: Project; related: Project[] } {
    const project = this.projects.find((p) => p.slug === slug && p.status === 'published');
    if (!project) fail(404, 'not_found', 'Project not found.');
    const related = this.projects
      .filter((p) => p.status === 'published' && p.id !== project.id)
      .slice(0, 2);
    return {
      project: structuredClone(project),
      related: structuredClone(related),
    };
  }

  getPublicServices(categorySlug?: string) {
    const published = this.services
      .filter((s) => s.status === 'published')
      .filter((s) => !categorySlug || categorySlug === 'all' || slugify(s.category_name) === categorySlug)
      .sort((a, b) => a.display_order - b.display_order);
    return {
      items: structuredClone(published),
      categories: this.categories.filter((c) => c.type === 'service'),
    };
  }

  getPublicServiceBySlug(slug: string): Service {
    const service = this.services.find((s) => s.slug === slug && s.status === 'published' && s.detail_enabled);
    if (!service) fail(404, 'not_found', 'Service not found.');
    return structuredClone(service);
  }

  getPublicProducts(categorySlug?: string) {
    const published = this.products
      .filter((p) => p.status === 'published')
      .filter((p) => !categorySlug || categorySlug === 'all' || slugify(p.category_name) === categorySlug);
    return {
      items: structuredClone(published),
      categories: this.categories.filter((c) => c.type === 'product'),
    };
  }

  getPublicProductBySlug(slug: string): Product {
    const product = this.products.find((p) => p.slug === slug && p.status === 'published');
    if (!product) fail(404, 'not_found', 'Product not found.');
    return structuredClone(product);
  }

  searchPublic(query: string): SearchResult[] {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const results: SearchResult[] = [];
    for (const proj of this.projects) {
      if (proj.status !== 'published') continue;
      if (`${proj.title} ${proj.summary} ${proj.category_name}`.toLowerCase().includes(q)) {
        results.push({
          type: 'project',
          id: proj.id,
          slug: proj.slug,
          title: proj.title,
          summary: proj.summary,
          category: proj.category_name,
          href: `/work/${proj.slug}`,
        });
      }
    }
    for (const svc of this.services) {
      if (svc.status !== 'published') continue;
      if (`${svc.title} ${svc.summary} ${svc.category_name}`.toLowerCase().includes(q)) {
        results.push({
          type: 'service',
          id: svc.id,
          slug: svc.slug,
          title: svc.title,
          summary: svc.summary,
          category: svc.category_name,
          href: svc.detail_enabled ? `/services/${svc.slug}` : '/services',
        });
      }
    }
    for (const prod of this.products) {
      if (prod.status !== 'published') continue;
      if (`${prod.title} ${prod.description} ${prod.category_name}`.toLowerCase().includes(q)) {
        results.push({
          type: 'product',
          id: prod.id,
          slug: prod.slug,
          title: prod.title,
          summary: prod.description,
          category: prod.category_name,
          href: `/shop/${prod.slug}`,
        });
      }
    }
    return results;
  }

  submitEnquiry(payload: {
    name: string;
    email: string;
    subject_category: string;
    message: string;
    organisation?: string;
    telephone?: string;
    service_id?: string;
    honeypot?: string;
  }): { enquiry: Enquiry; reference_id: string } {
    const errors = validateEnquiryInput(payload);
    if (Object.keys(errors).length > 0) {
      fail(422, 'validation_failed', 'Please review the highlighted fields below.', errors);
    }

    const linkedService = payload.service_id
      ? this.services.find((s) => s.id === payload.service_id && s.status === 'published')
      : undefined;

    const enquiry: Enquiry = {
      id: `enq_${Date.now()}`,
      name: payload.name.trim(),
      email: payload.email.trim(),
      subject_category: payload.subject_category.trim(),
      message: payload.message.trim(),
      organisation: payload.organisation?.trim() || undefined,
      telephone: payload.telephone?.trim() || undefined,
      service_id: linkedService?.id,
      service_title: linkedService?.title,
      status: 'new',
      notes: [],
      created_at: new Date().toISOString(),
    };
    this.enquiries.unshift(enquiry);
    return {
      enquiry: structuredClone(enquiry),
      reference_id: makeRequestId(),
    };
  }

  private recalculateCart(cart: Cart): Cart {
    let subtotal = 0;
    let requiresShipping = false;
    for (const item of cart.items) {
      item.line_total_cents = item.unit_price_cents * item.quantity;
      subtotal += item.line_total_cents;
      if (item.product_type === 'physical') requiresShipping = true;
    }
    const shipping = requiresShipping && subtotal > 0 ? 600 : 0;
    cart.subtotal_cents = subtotal;
    cart.shipping_cents = shipping;
    cart.total_cents = subtotal + shipping;
    cart.requires_shipping = requiresShipping;
    cart.updated_at = new Date().toISOString();
    return cart;
  }

  getCart(token: string): Cart {
    const existing = this.carts.get(token);
    if (existing) return structuredClone(existing);
    const fresh: Cart = {
      token,
      items: [],
      subtotal_cents: 0,
      shipping_cents: 0,
      total_cents: 0,
      currency: 'GBP',
      requires_shipping: false,
      updated_at: new Date().toISOString(),
    };
    this.carts.set(token, fresh);
    return structuredClone(fresh);
  }

  mutateCart(payload: {
    token?: string;
    action: 'add' | 'update' | 'remove' | 'clear';
    product_id?: string;
    variant_id?: string;
    item_id?: string;
    quantity?: number;
  }): Cart {
    const token = payload.token || `cart_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const cart = this.carts.get(token) ?? {
      token,
      items: [],
      subtotal_cents: 0,
      shipping_cents: 0,
      total_cents: 0,
      currency: 'GBP',
      requires_shipping: false,
      updated_at: new Date().toISOString(),
    };

    if (payload.action === 'clear') {
      cart.items = [];
      this.recalculateCart(cart);
      this.carts.set(token, cart);
      return structuredClone(cart);
    }

    if (payload.action === 'remove' && payload.item_id) {
      cart.items = cart.items.filter((i) => i.id !== payload.item_id);
      this.recalculateCart(cart);
      this.carts.set(token, cart);
      return structuredClone(cart);
    }

    if (payload.action === 'update' && payload.item_id) {
      const target = cart.items.find((i) => i.id === payload.item_id);
      if (!target) fail(404, 'not_found', 'Cart item not found.');
      const nextQty = payload.quantity ?? 1;
      if (nextQty <= 0) {
        cart.items = cart.items.filter((i) => i.id !== payload.item_id);
      } else if (nextQty > target.max_stock) {
        fail(422, 'insufficient_stock', `Only ${target.max_stock} units are available in stock.`);
      } else {
        target.quantity = nextQty;
      }
      this.recalculateCart(cart);
      this.carts.set(token, cart);
      return structuredClone(cart);
    }

    if (payload.action === 'add' && payload.product_id) {
      const product = this.products.find((p) => p.id === payload.product_id && p.status === 'published');
      if (!product) fail(404, 'not_found', 'Selected product is unavailable.');
      const variant = payload.variant_id
        ? product.variants.find((v) => v.id === payload.variant_id)
        : product.variants[0];
      const availableStock = variant ? variant.stock : product.stock;
      const qtyToAdd = Math.max(1, payload.quantity ?? 1);
      const existing = cart.items.find(
        (i) => i.product_id === product.id && i.variant_id === variant?.id
      );
      const desiredTotal = (existing?.quantity ?? 0) + qtyToAdd;
      if (desiredTotal > availableStock) {
        fail(422, 'insufficient_stock', `Only ${availableStock} units available.`);
      }
      const unitPrice = variant?.price_override_cents ?? product.price_cents;
      const imageMedia = product.media_ids[0]
        ? this.media.find((m) => m.id === product.media_ids[0])
        : undefined;

      if (existing) {
        existing.quantity = desiredTotal;
      } else {
        cart.items.push({
          id: `ci_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          product_id: product.id,
          variant_id: variant?.id,
          title: product.title,
          variant_name: variant?.name,
          product_type: product.product_type,
          unit_price_cents: unitPrice,
          currency: product.currency,
          quantity: qtyToAdd,
          line_total_cents: unitPrice * qtyToAdd,
          image_url: imageMedia?.url,
          slug: product.slug,
          max_stock: availableStock,
        });
      }
      this.recalculateCart(cart);
      this.carts.set(token, cart);
      return structuredClone(cart);
    }

    fail(400, 'bad_request', 'Invalid cart operation.');
  }

  createCheckoutSession(payload: {
    cart_token: string;
    customer_name: string;
    customer_email: string;
    shipping_address?: { line1: string; city: string; postal_code: string; country: string };
  }): { order: Order; checkout_session_id: string } {
    const cart = this.carts.get(payload.cart_token);
    if (!cart || cart.items.length === 0) {
      fail(422, 'empty_cart', 'Your shopping cart is empty.');
    }

    const errors = validateCheckoutInput({
      customer_name: payload.customer_name,
      customer_email: payload.customer_email,
      requires_shipping: cart.requires_shipping,
      ...payload.shipping_address,
    });
    if (Object.keys(errors).length > 0) {
      fail(422, 'validation_failed', 'Please complete the required checkout details.', errors);
    }

    this.recalculateCart(cart);
    const sessionRef = `cs_test_${Date.now().toString(36)}`;
    const order: Order = {
      id: `ord_${Date.now()}`,
      order_number: `JE-2026-${1003 + this.orders.length}`,
      customer_name: payload.customer_name.trim(),
      customer_email: payload.customer_email.trim(),
      shipping_address: cart.requires_shipping ? payload.shipping_address : undefined,
      order_status: 'pending_payment',
      payment_status: 'pending',
      subtotal_cents: cart.subtotal_cents,
      shipping_cents: cart.shipping_cents,
      total_cents: cart.total_cents,
      currency: cart.currency,
      items: cart.items.map((item, idx) => ({
        id: `oi_${Date.now()}_${idx}`,
        product_title: item.title,
        variant_name: item.variant_name,
        product_type: item.product_type,
        unit_price_cents: item.unit_price_cents,
        quantity: item.quantity,
        currency: item.currency,
        line_total_cents: item.line_total_cents,
      })),
      payment: {
        id: `pay_${Date.now()}`,
        provider: 'provider_hosted',
        provider_reference: sessionRef,
        amount_cents: cart.total_cents,
        currency: cart.currency,
        status: 'pending',
        updated_at: new Date().toISOString(),
      },
      created_at: new Date().toISOString(),
    };
    this.orders.unshift(order);
    return { order: structuredClone(order), checkout_session_id: sessionRef };
  }

  simulateProviderWebhook(payload: {
    order_id: string;
    idempotency_key: string;
    outcome: 'succeeded' | 'failed' | 'cancelled';
  }): { order: Order; deduplicated: boolean } {
    const order = this.orders.find((o) => o.id === payload.order_id);
    if (!order) fail(404, 'not_found', 'Order not found.');

    if (this.processedWebhookKeys.has(payload.idempotency_key)) {
      return { order: structuredClone(order), deduplicated: true };
    }
    this.processedWebhookKeys.add(payload.idempotency_key);

    if (payload.outcome === 'succeeded') {
      order.payment.status = 'succeeded';
      order.payment_status = 'succeeded';
      order.order_status = order.items.every((i) => i.product_type === 'digital')
        ? 'fulfilled'
        : 'confirmed';
      order.items = order.items.map((item) =>
        item.product_type === 'digital'
          ? { ...item, digital_download_token: `dl_signed_${order.order_number}_${item.id}` }
          : item
      );
      // Clear matching carts containing these items? Only handled on client cart reset after verified payment
    } else if (payload.outcome === 'cancelled') {
      order.payment.status = 'cancelled';
      order.payment_status = 'cancelled';
      order.order_status = 'cancelled';
    } else {
      order.payment.status = 'failed';
      order.payment_status = 'failed';
      order.order_status = 'pending_payment';
    }
    order.payment.updated_at = new Date().toISOString();
    return { order: structuredClone(order), deduplicated: false };
  }

  // Admin methods
  getDashboard(): DashboardSummary {
    this.requirePermission('pages.read');
    return {
      counts: {
        pages: this.pages.length,
        published_pages: this.pages.filter((p) => p.status === 'published').length,
        projects: this.projects.length,
        services: this.services.length,
        products: this.products.length,
        orders: this.orders.length,
        enquiries: this.enquiries.length,
        new_enquiries: this.enquiries.filter((e) => e.status === 'new').length,
      },
      recent_activity: structuredClone(this.auditEvents.slice(0, 8)),
    };
  }

  savePage(pageInput: Partial<Page> & { id?: string }): Page {
    const actor = this.requirePermission('pages.write');
    const cleanSlug = slugify(pageInput.slug || pageInput.title || '');
    if (!pageInput.title?.trim()) {
      fail(422, 'validation_failed', 'Page title is required.', { title: ["can't be blank"] });
    }
    if (!cleanSlug) {
      fail(422, 'validation_failed', 'Page slug is required.', { slug: ["can't be blank"] });
    }
    const duplicate = this.pages.find((p) => p.slug === cleanSlug && p.id !== pageInput.id && p.status !== 'archived');
    if (duplicate) {
      fail(422, 'validation_failed', 'Another active page already uses this slug.', {
        slug: ['has already been taken'],
      });
    }

    if (pageInput.id) {
      const idx = this.pages.findIndex((p) => p.id === pageInput.id);
      if (idx === -1) fail(404, 'not_found', 'Page not found.');
      const existing = this.pages[idx];
      const nextVersion = (existing.revisions[0]?.version ?? 0) + 1;
      const revision = {
        id: `rev_${Date.now()}`,
        version: nextVersion,
        author_name: actor.name,
        created_at: new Date().toISOString(),
        note: 'Saved page changes',
        snapshot: {
          title: existing.title,
          slug: existing.slug,
          template: existing.template,
          blocks: structuredClone(existing.blocks),
          seo: structuredClone(existing.seo),
        },
      };
      const updated: Page = {
        ...existing,
        title: pageInput.title.trim(),
        slug: cleanSlug,
        template: pageInput.template ?? existing.template,
        show_in_navigation: pageInput.show_in_navigation ?? existing.show_in_navigation,
        seo: pageInput.seo ?? existing.seo,
        blocks: pageInput.blocks ? structuredClone(pageInput.blocks) : existing.blocks,
        updated_at: new Date().toISOString(),
        revisions: [revision, ...existing.revisions],
      };
      this.pages[idx] = updated;
      this.recordAudit(actor, 'page.updated', 'page', updated.id, `Updated page "${updated.title}"`);
      return structuredClone(updated);
    }

    const created: Page = {
      id: `page_${Date.now()}`,
      title: pageInput.title.trim(),
      slug: cleanSlug,
      status: 'draft',
      template: pageInput.template ?? 'editorial',
      show_in_navigation: pageInput.show_in_navigation ?? false,
      published_at: null,
      scheduled_for: null,
      updated_at: new Date().toISOString(),
      seo: pageInput.seo ?? { title: pageInput.title.trim(), description: '' },
      blocks: pageInput.blocks ?? [],
      revisions: [],
    };
    this.pages.push(created);
    this.recordAudit(actor, 'page.created', 'page', created.id, `Created draft page "${created.title}"`);
    return structuredClone(created);
  }

  transitionPageStatus(id: string, status: Page['status'], scheduledFor?: string | null): Page {
    const actor = this.requirePermission('pages.publish');
    const page = this.pages.find((p) => p.id === id);
    if (!page) fail(404, 'not_found', 'Page not found.');
    page.status = status;
    page.published_at = status === 'published' ? page.published_at || new Date().toISOString() : status === 'draft' ? null : page.published_at;
    page.scheduled_for = status === 'scheduled' ? scheduledFor || null : null;
    page.updated_at = new Date().toISOString();
    this.recordAudit(actor, `page.${status}`, 'page', page.id, `Changed page "${page.title}" status to ${status}`);
    return structuredClone(page);
  }

  restorePageRevision(pageId: string, revisionId: string): Page {
    const actor = this.requirePermission('pages.write');
    const page = this.pages.find((p) => p.id === pageId);
    if (!page) fail(404, 'not_found', 'Page not found.');
    const rev = page.revisions.find((r) => r.id === revisionId);
    if (!rev) fail(404, 'not_found', 'Revision not found.');

    const currentSnapshotRev = {
      id: `rev_${Date.now()}`,
      version: (page.revisions[0]?.version ?? 0) + 1,
      author_name: actor.name,
      created_at: new Date().toISOString(),
      note: `Restored from v${rev.version}`,
      snapshot: {
        title: page.title,
        slug: page.slug,
        template: page.template,
        blocks: structuredClone(page.blocks),
        seo: structuredClone(page.seo),
      },
    };
    page.title = rev.snapshot.title;
    page.blocks = structuredClone(rev.snapshot.blocks);
    page.seo = structuredClone(rev.snapshot.seo);
    page.updated_at = new Date().toISOString();
    page.revisions.unshift(currentSnapshotRev);
    this.recordAudit(actor, 'page.revision_restored', 'page', page.id, `Restored page "${page.title}" from v${rev.version}`);
    return structuredClone(page);
  }

  issuePreviewToken(pageId: string): { token: string; expires_at: string; preview_url: string } {
    this.requirePermission('pages.read');
    const page = this.pages.find((p) => p.id === pageId);
    if (!page) fail(404, 'not_found', 'Page not found.');
    const token = `prv_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    const expiresAt = Date.now() + 15 * 60 * 1000;
    this.previewTokens.set(token, { pageId: page.id, expiresAt });
    return {
      token,
      expires_at: new Date(expiresAt).toISOString(),
      preview_url: `/preview/${page.slug}?token=${token}`,
    };
  }

  verifyPreviewToken(token: string): Page {
    const entry = this.previewTokens.get(token);
    if (!entry || entry.expiresAt < Date.now()) {
      fail(403, 'preview_expired', 'This draft preview link has expired or is invalid.');
    }
    const page = this.pages.find((p) => p.id === entry.pageId);
    if (!page) fail(404, 'not_found', 'Preview page no longer exists.');
    return structuredClone(page);
  }

  deleteMediaAsset(id: string, force = false): void {
    const actor = this.requirePermission('media.manage');
    const asset = this.media.find((m) => m.id === id);
    if (!asset) fail(404, 'not_found', 'Media asset not found.');
    if (asset.referenced_by.length > 0 && !force) {
      fail(
        409,
        'media_in_use',
        `This media asset is currently referenced by ${asset.referenced_by.length} published item(s). Confirm forced removal to proceed.`
      );
    }
    this.media = this.media.filter((m) => m.id !== id);
    this.recordAudit(actor, 'media.deleted', 'media', id, `Deleted media asset "${asset.filename}"`);
  }

  updateOrderStatus(orderId: string, nextOrderStatus: OrderStatus, nextPaymentStatus?: PaymentStatus): Order {
    const actor = this.requirePermission('orders.manage');
    const order = this.orders.find((o) => o.id === orderId);
    if (!order) fail(404, 'not_found', 'Order not found.');
    order.order_status = nextOrderStatus;
    if (nextPaymentStatus) {
      order.payment_status = nextPaymentStatus;
      order.payment.status = nextPaymentStatus;
      order.payment.updated_at = new Date().toISOString();
    }
    this.recordAudit(actor, 'order.updated', 'order', order.id, `Updated order ${order.order_number} to ${nextOrderStatus}`);
    return structuredClone(order);
  }

  inviteUser(payload: { name: string; email: string; role: User['role'] }): User {
    const actor = this.requirePermission('users.manage');
    if (this.users.some((u) => u.email.toLowerCase() === payload.email.toLowerCase())) {
      fail(422, 'validation_failed', 'A user with this email already exists.', {
        email: ['has already been taken'],
      });
    }
    const user: User = {
      id: `usr_${Date.now()}`,
      name: payload.name.trim(),
      email: payload.email.trim(),
      role: payload.role,
      permissions: ROLE_PERMISSIONS[payload.role],
      status: 'invited',
      mfa_enabled: false,
      last_login_at: null,
    };
    this.users.push(user);
    this.recordAudit(actor, 'user.invited', 'user', user.id, `Invited ${user.email} as ${user.role}`);
    return structuredClone(user);
  }
}

export const mockStore = new InMemoryPlatformStore();
