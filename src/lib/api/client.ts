import {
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
  Product,
  ProfileData,
  Project,
  SearchResult,
  Service,
  SiteSettings,
  User,
} from '../../types';
import { mockStore } from '../../mocks/store';
import { slugify } from '../validation';

// In production when Rails API /v1 is connected, set VITE_API_BASE_URL (e.g. https://api.jerryetiang.com/api/v1)
const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api/v1';
const USE_MOCK_ADAPTER = !import.meta.env.VITE_API_BASE_URL;

async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    ...init,
  });
  if (!res.ok) {
    const body = await res.json();
    throw body;
  }
  return res.json() as Promise<T>;
}

export const apiClient = {
  // Public /api/v1 endpoints
  async getSite(): Promise<{ settings: SiteSettings; menus: NavigationMenu[]; media: MediaAsset[] }> {
    if (!USE_MOCK_ADAPTER) return fetchJson('/site');
    return structuredClone(mockStore.getPublicSite());
  },

  async getPageBySlug(slug: string): Promise<Page> {
    if (!USE_MOCK_ADAPTER) return fetchJson(`/pages/${encodeURIComponent(slug)}`);
    return mockStore.getPublishedPageBySlug(slug);
  },

  async getNavigation(location: 'header' | 'footer' | 'legal'): Promise<NavigationMenu> {
    if (!USE_MOCK_ADAPTER) return fetchJson(`/navigation/${location}`);
    return structuredClone(mockStore.getNavigation(location));
  },

  async getProfile(): Promise<ProfileData> {
    if (!USE_MOCK_ADAPTER) return fetchJson('/profile');
    return structuredClone(mockStore.profile);
  },

  async getProjects(params?: { category?: string; page?: number; per_page?: number }): Promise<{
    items: Project[];
    total: number;
    page: number;
    per_page: number;
    total_pages: number;
    categories: ContentCategory[];
  }> {
    if (!USE_MOCK_ADAPTER) {
      const qs = new URLSearchParams();
      if (params?.category) qs.set('category', params.category);
      if (params?.page) qs.set('page', String(params.page));
      return fetchJson(`/projects?${qs.toString()}`);
    }
    return mockStore.getPublicProjects(params);
  },

  async getProjectBySlug(slug: string): Promise<{ project: Project; related: Project[] }> {
    if (!USE_MOCK_ADAPTER) return fetchJson(`/projects/${encodeURIComponent(slug)}`);
    return mockStore.getPublicProjectBySlug(slug);
  },

  async getServices(categorySlug?: string): Promise<{ items: Service[]; categories: ContentCategory[] }> {
    if (!USE_MOCK_ADAPTER) return fetchJson('/services');
    return mockStore.getPublicServices(categorySlug);
  },

  async getServiceBySlug(slug: string): Promise<Service> {
    if (!USE_MOCK_ADAPTER) return fetchJson(`/services/${encodeURIComponent(slug)}`);
    return mockStore.getPublicServiceBySlug(slug);
  },

  async getProducts(categorySlug?: string): Promise<{ items: Product[]; categories: ContentCategory[] }> {
    if (!USE_MOCK_ADAPTER) return fetchJson('/products');
    return mockStore.getPublicProducts(categorySlug);
  },

  async getProductBySlug(slug: string): Promise<Product> {
    if (!USE_MOCK_ADAPTER) return fetchJson(`/products/${encodeURIComponent(slug)}`);
    return mockStore.getPublicProductBySlug(slug);
  },

  async search(query: string): Promise<SearchResult[]> {
    if (!USE_MOCK_ADAPTER) return fetchJson(`/search?q=${encodeURIComponent(query)}`);
    return mockStore.searchPublic(query);
  },

  async submitEnquiry(payload: {
    name: string;
    email: string;
    subject_category: string;
    message: string;
    organisation?: string;
    telephone?: string;
    service_id?: string;
    honeypot?: string;
  }): Promise<{ enquiry: Enquiry; reference_id: string }> {
    if (!USE_MOCK_ADAPTER) return fetchJson('/enquiries', { method: 'POST', body: JSON.stringify(payload) });
    return mockStore.submitEnquiry(payload);
  },

  async getCart(token: string): Promise<Cart> {
    if (!USE_MOCK_ADAPTER) return fetchJson(`/cart/${encodeURIComponent(token)}`);
    return mockStore.getCart(token);
  },

  async mutateCart(payload: {
    token?: string;
    action: 'add' | 'update' | 'remove' | 'clear';
    product_id?: string;
    variant_id?: string;
    item_id?: string;
    quantity?: number;
  }): Promise<Cart> {
    if (!USE_MOCK_ADAPTER) return fetchJson('/cart', { method: 'POST', body: JSON.stringify(payload) });
    return mockStore.mutateCart(payload);
  },

  async checkout(payload: {
    cart_token: string;
    customer_name: string;
    customer_email: string;
    shipping_address?: { line1: string; city: string; postal_code: string; country: string };
  }): Promise<{ order: Order; checkout_session_id: string }> {
    if (!USE_MOCK_ADAPTER) return fetchJson('/checkout', { method: 'POST', body: JSON.stringify(payload) });
    return mockStore.createCheckoutSession(payload);
  },

  async simulatePaymentWebhook(payload: {
    order_id: string;
    idempotency_key: string;
    outcome: 'succeeded' | 'failed' | 'cancelled';
  }): Promise<{ order: Order; deduplicated: boolean }> {
    if (!USE_MOCK_ADAPTER) {
      return fetchJson('/webhooks/payments/provider_hosted', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    return mockStore.simulateProviderWebhook(payload);
  },

  async verifyPreview(token: string): Promise<Page> {
    return mockStore.verifyPreviewToken(token);
  },

  // Admin /api/v1/admin endpoints
  admin: {
    async getDashboard(): Promise<DashboardSummary> {
      return mockStore.getDashboard();
    },

    async listPages(): Promise<Page[]> {
      mockStore.requirePermission('pages.read');
      return structuredClone(mockStore.pages);
    },

    async savePage(page: Partial<Page> & { id?: string }): Promise<Page> {
      return mockStore.savePage(page);
    },

    async transitionPage(id: string, status: Page['status'], scheduledFor?: string | null): Promise<Page> {
      return mockStore.transitionPageStatus(id, status, scheduledFor);
    },

    async restoreRevision(pageId: string, revisionId: string): Promise<Page> {
      return mockStore.restorePageRevision(pageId, revisionId);
    },

    async createPreview(pageId: string) {
      return mockStore.issuePreviewToken(pageId);
    },

    async getProfile(): Promise<ProfileData> {
      mockStore.requirePermission('pages.read');
      return structuredClone(mockStore.profile);
    },

    async saveProfile(profile: ProfileData): Promise<ProfileData> {
      const actor = mockStore.requirePermission('pages.write');
      mockStore.profile = structuredClone(profile);
      mockStore.recordAudit(actor, 'profile.updated', 'profile', 'profile_main', 'Updated profile and credentials');
      return structuredClone(mockStore.profile);
    },

    async listProjects(): Promise<{ projects: Project[]; categories: ContentCategory[] }> {
      mockStore.requirePermission('projects.manage');
      return {
        projects: structuredClone(mockStore.projects),
        categories: structuredClone(mockStore.categories.filter((c) => c.type === 'project')),
      };
    },

    async saveProject(input: Partial<Project> & { id?: string }): Promise<Project> {
      const actor = mockStore.requirePermission('projects.manage');
      const cleanSlug = slugify(input.slug || input.title || '');
      const cat = mockStore.categories.find((c) => c.id === input.category_id) ?? mockStore.categories[0];
      if (input.id) {
        const idx = mockStore.projects.findIndex((p) => p.id === input.id);
        if (idx >= 0) {
          const updated: Project = {
            ...mockStore.projects[idx],
            ...input,
            slug: cleanSlug || mockStore.projects[idx].slug,
            category_name: cat.name,
          };
          mockStore.projects[idx] = updated;
          mockStore.recordAudit(actor, 'project.updated', 'project', updated.id, `Updated project "${updated.title}"`);
          return structuredClone(updated);
        }
      }
      const created: Project = {
        id: `proj_${Date.now()}`,
        title: input.title?.trim() || 'Untitled Project',
        slug: cleanSlug || `project-${Date.now()}`,
        summary: input.summary || '',
        body: input.body ?? [''],
        category_id: cat.id,
        category_name: cat.name,
        cover_media_id: input.cover_media_id,
        gallery_media_ids: input.gallery_media_ids ?? [],
        role: input.role || '',
        period: input.period || '',
        client_or_organisation: input.client_or_organisation,
        featured: Boolean(input.featured),
        display_order: input.display_order ?? mockStore.projects.length + 1,
        status: input.status ?? 'draft',
        published_at: input.status === 'published' ? new Date().toISOString() : null,
        seo: input.seo ?? { title: input.title || 'Project', description: input.summary || '' },
      };
      mockStore.projects.unshift(created);
      mockStore.recordAudit(actor, 'project.created', 'project', created.id, `Created project "${created.title}"`);
      return structuredClone(created);
    },

    async deleteProject(id: string): Promise<void> {
      const actor = mockStore.requirePermission('projects.manage');
      mockStore.projects = mockStore.projects.filter((p) => p.id !== id);
      mockStore.recordAudit(actor, 'project.deleted', 'project', id, `Deleted project ${id}`);
    },

    async listServices(): Promise<{ services: Service[]; categories: ContentCategory[] }> {
      mockStore.requirePermission('services.manage');
      return {
        services: structuredClone(mockStore.services),
        categories: structuredClone(mockStore.categories.filter((c) => c.type === 'service')),
      };
    },

    async saveService(input: Partial<Service> & { id?: string }): Promise<Service> {
      const actor = mockStore.requirePermission('services.manage');
      const cat = mockStore.categories.find((c) => c.id === input.category_id) ?? mockStore.categories.find((c) => c.type === 'service')!;
      if (input.id) {
        const idx = mockStore.services.findIndex((s) => s.id === input.id);
        if (idx >= 0) {
          const updated: Service = {
            ...mockStore.services[idx],
            ...input,
            slug: slugify(input.slug || input.title || mockStore.services[idx].title),
            category_name: cat.name,
          };
          mockStore.services[idx] = updated;
          mockStore.recordAudit(actor, 'service.updated', 'service', updated.id, `Updated service "${updated.title}"`);
          return structuredClone(updated);
        }
      }
      const created: Service = {
        id: `svc_${Date.now()}`,
        title: input.title?.trim() || 'Untitled Service',
        slug: slugify(input.slug || input.title || `service-${Date.now()}`),
        summary: input.summary || '',
        description: input.description ?? [''],
        category_id: cat.id,
        category_name: cat.name,
        deliverables: input.deliverables ?? [],
        engagement_info: input.engagement_info || '',
        price_cents: input.price_cents,
        currency: input.currency || 'GBP',
        show_price: Boolean(input.show_price),
        cta_label: input.cta_label || 'Enquire',
        detail_enabled: input.detail_enabled ?? true,
        featured: Boolean(input.featured),
        display_order: input.display_order ?? mockStore.services.length + 1,
        status: input.status ?? 'draft',
        seo: input.seo ?? { title: input.title || 'Service', description: input.summary || '' },
      };
      mockStore.services.unshift(created);
      mockStore.recordAudit(actor, 'service.created', 'service', created.id, `Created service "${created.title}"`);
      return structuredClone(created);
    },

    async deleteService(id: string): Promise<void> {
      const actor = mockStore.requirePermission('services.manage');
      mockStore.services = mockStore.services.filter((s) => s.id !== id);
      mockStore.recordAudit(actor, 'service.deleted', 'service', id, `Deleted service ${id}`);
    },

    async listMedia(): Promise<MediaAsset[]> {
      mockStore.requirePermission('media.manage');
      return structuredClone(mockStore.media);
    },

    async uploadMedia(asset: Omit<MediaAsset, 'id' | 'created_at' | 'referenced_by' | 'uploaded_by'>): Promise<MediaAsset> {
      const actor = mockStore.requirePermission('media.manage');
      const created: MediaAsset = {
        ...asset,
        id: `media_${Date.now()}`,
        uploaded_by: actor.name,
        created_at: new Date().toISOString(),
        referenced_by: [],
      };
      mockStore.media.unshift(created);
      mockStore.recordAudit(actor, 'media.uploaded', 'media', created.id, `Uploaded "${created.filename}"`);
      return structuredClone(created);
    },

    async updateMedia(id: string, patch: Partial<Pick<MediaAsset, 'alt_text' | 'caption' | 'attribution' | 'licence' | 'tags'>>): Promise<MediaAsset> {
      const actor = mockStore.requirePermission('media.manage');
      const target = mockStore.media.find((m) => m.id === id);
      if (!target) throw new Error('Media not found');
      Object.assign(target, patch);
      mockStore.recordAudit(actor, 'media.updated', 'media', id, `Updated metadata for "${target.filename}"`);
      return structuredClone(target);
    },

    async deleteMedia(id: string, force = false): Promise<void> {
      return mockStore.deleteMediaAsset(id, force);
    },

    async listProducts(): Promise<{ products: Product[]; categories: ContentCategory[] }> {
      mockStore.requirePermission('products.manage');
      return {
        products: structuredClone(mockStore.products),
        categories: structuredClone(mockStore.categories.filter((c) => c.type === 'product')),
      };
    },

    async saveProduct(input: Partial<Product> & { id?: string }): Promise<Product> {
      const actor = mockStore.requirePermission('products.manage');
      const cat = mockStore.categories.find((c) => c.id === input.category_id) ?? mockStore.categories.find((c) => c.type === 'product')!;
      if (input.id) {
        const idx = mockStore.products.findIndex((p) => p.id === input.id);
        if (idx >= 0) {
          const updated: Product = {
            ...mockStore.products[idx],
            ...input,
            slug: slugify(input.slug || input.title || mockStore.products[idx].title),
            category_name: cat.name,
          };
          mockStore.products[idx] = updated;
          mockStore.recordAudit(actor, 'product.updated', 'product', updated.id, `Updated product "${updated.title}"`);
          return structuredClone(updated);
        }
      }
      const created: Product = {
        id: `prod_${Date.now()}`,
        title: input.title?.trim() || 'Untitled Product',
        slug: slugify(input.slug || input.title || `product-${Date.now()}`),
        product_type: input.product_type ?? 'physical',
        description: input.description || '',
        category_id: cat.id,
        category_name: cat.name,
        sku: input.sku,
        price_cents: input.price_cents ?? 0,
        currency: input.currency || 'GBP',
        stock: input.stock ?? 0,
        media_ids: input.media_ids ?? [],
        variants: input.variants ?? [],
        featured: Boolean(input.featured),
        status: input.status ?? 'draft',
        seo: input.seo ?? { title: input.title || 'Product', description: input.description || '' },
      };
      mockStore.products.unshift(created);
      mockStore.recordAudit(actor, 'product.created', 'product', created.id, `Created product "${created.title}"`);
      return structuredClone(created);
    },

    async saveCategory(input: { id?: string; name: string; type: ContentCategory['type'] }): Promise<ContentCategory> {
      const actor = mockStore.requirePermission('products.manage');
      if (input.id) {
        const target = mockStore.categories.find((c) => c.id === input.id);
        if (target) {
          target.name = input.name.trim();
          target.slug = slugify(input.name);
          mockStore.recordAudit(actor, 'category.updated', 'category', target.id, `Updated category "${target.name}"`);
          return structuredClone(target);
        }
      }
      const created: ContentCategory = {
        id: `cat_${Date.now()}`,
        name: input.name.trim(),
        slug: slugify(input.name),
        type: input.type,
        display_order: mockStore.categories.length + 1,
      };
      mockStore.categories.push(created);
      mockStore.recordAudit(actor, 'category.created', 'category', created.id, `Created category "${created.name}"`);
      return structuredClone(created);
    },

    async listOrders(): Promise<Order[]> {
      mockStore.requirePermission('orders.read');
      return structuredClone(mockStore.orders);
    },

    async updateOrder(orderId: string, orderStatus: OrderStatus, paymentStatus?: PaymentStatus): Promise<Order> {
      return mockStore.updateOrderStatus(orderId, orderStatus, paymentStatus);
    },

    async listEnquiries(): Promise<Enquiry[]> {
      mockStore.requirePermission('enquiries.read');
      return structuredClone(mockStore.enquiries);
    },

    async updateEnquiry(
      id: string,
      patch: Partial<Pick<Enquiry, 'status' | 'assigned_to_user_id' | 'assigned_to_name'>> & { add_note?: string }
    ): Promise<Enquiry> {
      const actor = mockStore.requirePermission('enquiries.manage');
      const target = mockStore.enquiries.find((e) => e.id === id);
      if (!target) throw new Error('Enquiry not found');
      if (patch.status) target.status = patch.status;
      if (patch.assigned_to_user_id !== undefined) {
        target.assigned_to_user_id = patch.assigned_to_user_id;
        target.assigned_to_name = patch.assigned_to_name;
      }
      if (patch.add_note?.trim()) {
        target.notes.unshift({
          id: `note_${Date.now()}`,
          author_name: actor.name,
          body: patch.add_note.trim(),
          created_at: new Date().toISOString(),
        });
      }
      mockStore.recordAudit(actor, 'enquiry.updated', 'enquiry', id, `Updated enquiry from ${target.name}`);
      return structuredClone(target);
    },

    async listNavigation(): Promise<NavigationMenu[]> {
      mockStore.requirePermission('navigation.manage');
      return structuredClone(mockStore.menus);
    },

    async saveNavigation(menus: NavigationMenu[]): Promise<NavigationMenu[]> {
      const actor = mockStore.requirePermission('navigation.manage');
      mockStore.menus = structuredClone(menus);
      mockStore.recordAudit(actor, 'navigation.updated', 'navigation', 'menus', 'Updated navigation menus');
      return structuredClone(mockStore.menus);
    },

    async getSettings(): Promise<SiteSettings> {
      mockStore.requirePermission('settings.manage');
      return structuredClone(mockStore.settings);
    },

    async saveSettings(settings: SiteSettings): Promise<SiteSettings> {
      const actor = mockStore.requirePermission('settings.manage');
      mockStore.settings = structuredClone(settings);
      mockStore.recordAudit(actor, 'settings.updated', 'settings', 'site', 'Updated global site settings');
      return structuredClone(mockStore.settings);
    },

    async listUsers(): Promise<User[]> {
      mockStore.requirePermission('users.manage');
      return structuredClone(mockStore.users);
    },

    async inviteUser(payload: { name: string; email: string; role: User['role'] }): Promise<User> {
      return mockStore.inviteUser(payload);
    },

    async toggleUserStatus(userId: string): Promise<User> {
      const actor = mockStore.requirePermission('users.manage');
      const user = mockStore.users.find((u) => u.id === userId);
      if (!user) throw new Error('User not found');
      user.status = user.status === 'active' ? 'inactive' : 'active';
      mockStore.recordAudit(actor, 'user.status_changed', 'user', userId, `Set user ${user.email} to ${user.status}`);
      return structuredClone(user);
    },

    async updateUserRole(userId: string, role: User['role']): Promise<User> {
      const actor = mockStore.requirePermission('users.manage');
      const user = mockStore.users.find((u) => u.id === userId);
      if (!user) throw new Error('User not found');
      user.role = role;
      user.permissions = structuredClone(
        role === 'administrator'
          ? mockStore.users[0].permissions
          : role === 'editor'
            ? ['pages.read', 'pages.write', 'projects.manage', 'services.manage', 'media.manage', 'enquiries.read']
            : ['products.manage', 'orders.read', 'orders.manage', 'media.manage']
      );
      mockStore.recordAudit(actor, 'user.role_updated', 'user', userId, `Changed ${user.email} role to ${role}`);
      return structuredClone(user);
    },

    async listAuditEvents(): Promise<AuditEvent[]> {
      mockStore.requirePermission('audit.read');
      return structuredClone(mockStore.auditEvents);
    },
  },
};
