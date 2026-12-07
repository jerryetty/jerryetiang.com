export type PublicationStatus = 'draft' | 'review' | 'scheduled' | 'published' | 'archived';

export type OrderStatus =
  | 'pending_payment'
  | 'confirmed'
  | 'processing'
  | 'fulfilled'
  | 'cancelled'
  | 'refunded';

export type PaymentStatus =
  | 'initiated'
  | 'pending'
  | 'succeeded'
  | 'failed'
  | 'cancelled'
  | 'refunded'
  | 'partially_refunded';

export type UserRole = 'administrator' | 'editor' | 'store_manager';

export type Permission =
  | 'pages.read'
  | 'pages.write'
  | 'pages.publish'
  | 'projects.manage'
  | 'services.manage'
  | 'media.manage'
  | 'products.manage'
  | 'orders.read'
  | 'orders.manage'
  | 'enquiries.read'
  | 'enquiries.manage'
  | 'navigation.manage'
  | 'users.manage'
  | 'settings.manage'
  | 'audit.read';

export interface ApiErrorDetail {
  [field: string]: string[];
}

export interface ApiErrorEnvelope {
  error: {
    code: string;
    message: string;
    details?: ApiErrorDetail;
    request_id: string;
  };
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  permissions: Permission[];
  status: 'active' | 'inactive' | 'invited';
  mfa_enabled: boolean;
  last_login_at: string | null;
}

export interface AuthSession {
  user: User;
  expires_at: string;
  mfa_verified: boolean;
}

export interface MediaAsset {
  id: string;
  filename: string;
  mime_type: string;
  size_bytes: number;
  width?: number;
  height?: number;
  url: string;
  alt_text: string;
  caption?: string;
  attribution?: string;
  licence?: string;
  tags: string[];
  uploaded_by: string;
  created_at: string;
  referenced_by: Array<{ type: 'page' | 'project' | 'service' | 'product' | 'profile'; id: string; title: string }>;
}

export type BlockType =
  | 'hero'
  | 'rich_text'
  | 'image_text'
  | 'image_gallery'
  | 'project_grid'
  | 'service_grid'
  | 'statistics'
  | 'timeline'
  | 'testimonial'
  | 'featured_products'
  | 'video_embed'
  | 'call_to_action'
  | 'divider_spacer'
  | string;

export interface PageBlock {
  id: string;
  type: BlockType;
  schema_version: number;
  data: Record<string, unknown>;
}

export interface SeoMetadata {
  title: string;
  description: string;
  canonical_url?: string;
  og_image_id?: string;
  noindex?: boolean;
}

export interface PageRevision {
  id: string;
  version: number;
  author_name: string;
  created_at: string;
  note: string;
  snapshot: {
    title: string;
    slug: string;
    template: string;
    blocks: PageBlock[];
    seo: SeoMetadata;
  };
}

export interface Page {
  id: string;
  title: string;
  slug: string;
  status: PublicationStatus;
  template: 'editorial' | 'landing' | 'legal' | 'archive';
  show_in_navigation: boolean;
  published_at: string | null;
  scheduled_for: string | null;
  updated_at: string;
  seo: SeoMetadata;
  blocks: PageBlock[];
  revisions: PageRevision[];
}

export interface ContentCategory {
  id: string;
  name: string;
  slug: string;
  type: 'project' | 'service' | 'product';
  display_order: number;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  summary: string;
  body: string[];
  category_id: string;
  category_name: string;
  cover_media_id?: string;
  gallery_media_ids: string[];
  role: string;
  period: string;
  client_or_organisation?: string;
  collaborators?: string[];
  tools?: string[];
  external_links?: Array<{ label: string; url: string }>;
  featured: boolean;
  display_order: number;
  status: PublicationStatus;
  published_at: string | null;
  seo: SeoMetadata;
}

export interface Service {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description: string[];
  category_id: string;
  category_name: string;
  media_id?: string;
  deliverables: string[];
  engagement_info: string;
  price_cents?: number;
  currency?: string;
  show_price: boolean;
  cta_label: string;
  detail_enabled: boolean;
  featured: boolean;
  display_order: number;
  status: PublicationStatus;
  seo: SeoMetadata;
}

export interface ProfileEntry {
  id: string;
  entry_type: 'education' | 'experience' | 'credential' | 'award' | 'affiliation';
  title: string;
  organisation: string;
  period: string;
  location?: string;
  description: string;
  display_order: number;
  verified_placeholder?: boolean;
}

export interface ProfileData {
  full_name: string;
  headline: string;
  short_bio: string;
  biography_paragraphs: string[];
  portrait_media_id?: string;
  cv_document?: {
    filename: string;
    url: string;
    updated_at: string;
  } | null;
  external_links: Array<{ label: string; url: string }>;
  entries: ProfileEntry[];
  is_placeholder: boolean;
}

export interface ProductVariant {
  id: string;
  name: string;
  sku: string;
  price_override_cents?: number;
  stock: number;
}

export interface Product {
  id: string;
  title: string;
  slug: string;
  product_type: 'physical' | 'digital';
  description: string;
  category_id: string;
  category_name: string;
  sku?: string;
  price_cents: number;
  currency: string;
  stock: number;
  media_ids: string[];
  variants: ProductVariant[];
  featured: boolean;
  status: PublicationStatus;
  seo: SeoMetadata;
}

export interface CartItem {
  id: string;
  product_id: string;
  variant_id?: string;
  title: string;
  variant_name?: string;
  product_type: 'physical' | 'digital';
  unit_price_cents: number;
  currency: string;
  quantity: number;
  line_total_cents: number;
  image_url?: string;
  slug: string;
  max_stock: number;
}

export interface Cart {
  token: string;
  items: CartItem[];
  subtotal_cents: number;
  shipping_cents: number;
  total_cents: number;
  currency: string;
  requires_shipping: boolean;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  product_title: string;
  variant_name?: string;
  sku?: string;
  product_type: 'physical' | 'digital';
  unit_price_cents: number;
  quantity: number;
  currency: string;
  line_total_cents: number;
  digital_download_token?: string;
}

export interface PaymentRecord {
  id: string;
  provider: 'stripe_test' | 'provider_hosted';
  provider_reference: string;
  amount_cents: number;
  currency: string;
  status: PaymentStatus;
  updated_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  shipping_address?: {
    line1: string;
    city: string;
    postal_code: string;
    country: string;
  };
  order_status: OrderStatus;
  payment_status: PaymentStatus;
  subtotal_cents: number;
  shipping_cents: number;
  total_cents: number;
  currency: string;
  items: OrderItem[];
  payment: PaymentRecord;
  created_at: string;
}

export interface EnquiryNote {
  id: string;
  author_name: string;
  body: string;
  created_at: string;
}

export interface Enquiry {
  id: string;
  name: string;
  email: string;
  subject_category: string;
  message: string;
  organisation?: string;
  telephone?: string;
  service_id?: string;
  service_title?: string;
  status: 'new' | 'in_review' | 'responded' | 'archived';
  assigned_to_user_id?: string;
  assigned_to_name?: string;
  notes: EnquiryNote[];
  created_at: string;
}

export interface MenuItem {
  id: string;
  label: string;
  target_type: 'internal_page' | 'external_url';
  target_href: string;
  display_order: number;
  visible: boolean;
}

export interface NavigationMenu {
  location: 'header' | 'footer' | 'legal';
  name: string;
  items: MenuItem[];
}

export interface SiteSettings {
  site_name: string;
  tagline: string;
  contact_email: string;
  location_label: string;
  logo_text: string;
  footer_note: string;
  social_links: Array<{ label: string; url: string }>;
  theme_accent: 'cobalt' | 'emerald' | 'slate';
  typography_preset: 'editorial_serif' | 'modern_sans';
  seo_defaults: SeoMetadata;
  timezone: string;
}

export interface AuditEvent {
  id: string;
  actor_id: string;
  actor_name: string;
  actor_role: UserRole;
  action: string;
  entity_type: string;
  entity_id: string;
  summary: string;
  metadata?: Record<string, unknown>;
  created_at: string;
}

export interface SearchResult {
  type: 'project' | 'service' | 'product';
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: string;
  href: string;
}

export interface DashboardSummary {
  counts: {
    pages: number;
    published_pages: number;
    projects: number;
    services: number;
    products: number;
    orders: number;
    enquiries: number;
    new_enquiries: number;
  };
  recent_activity: AuditEvent[];
}
