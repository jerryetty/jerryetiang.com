import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Menu, ShoppingBag, X, Minus, Plus, Trash2, ArrowRight } from 'lucide-react';
import { apiClient } from '../../lib/api/client';
import { NavigationMenu, SiteSettings } from '../../types';
import { useCart } from '../../features/commerce/CartContext';
import { Button, IconButton } from '../ui/Button';
import { Drawer } from '../ui/Drawer';
import { formatMoney, isSafeHttpUrl } from '../../lib/validation';

export const PublicLayout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [headerMenu, setHeaderMenu] = useState<NavigationMenu | null>(null);
  const [footerMenu, setFooterMenu] = useState<NavigationMenu | null>(null);
  const { cart, drawerOpen, setDrawerOpen, updateQuantity, removeItem } = useCart();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiClient.getSite(),
      apiClient.getNavigation('header'),
      apiClient.getNavigation('footer'),
    ]).then(([site, header, footer]) => {
      if (!active) return;
      setSettings(site.settings);
      setHeaderMenu(header);
      setFooterMenu(footer);
    });
    return () => {
      active = false;
    };
  }, [location.pathname]);

  const itemCount = cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;
  const primaryLinks = headerMenu?.items.slice(0, 6) ?? [
    { id: '1', label: 'Home', target_href: '/', target_type: 'internal_page', display_order: 1, visible: true },
    { id: '2', label: 'About', target_href: '/about', target_type: 'internal_page', display_order: 2, visible: true },
    { id: '3', label: 'Work', target_href: '/work', target_type: 'internal_page', display_order: 3, visible: true },
    { id: '4', label: 'Services', target_href: '/services', target_type: 'internal_page', display_order: 4, visible: true },
    { id: '5', label: 'Contact', target_href: '/contact', target_type: 'internal_page', display_order: 5, visible: true },
    { id: '6', label: 'Shop', target_href: '/shop', target_type: 'internal_page', display_order: 6, visible: true },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-blue-700 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to content
      </a>

      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-4">
          {/* Zone 1: Single text element wordmark */}
          <Link
            to="/"
            className="font-[family-name:var(--font-display)] text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded"
          >
            {settings?.logo_text || 'Dr. Jerry R. Etiang'}
          </Link>

          {/* Zone 2: Six primary destinations */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
            {primaryLinks.map((item) => (
              <NavLink
                key={item.id}
                to={item.target_href}
                end={item.target_href === '/'}
                className={({ isActive }) =>
                  `text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded-xs ${
                    isActive
                      ? 'border-blue-700 text-slate-900'
                      : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Single primary action + mobile menu trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setDrawerOpen(true)}
              aria-label={`Open shopping cart with ${itemCount} items`}
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span className="tabular-nums">Cart ({itemCount})</span>
            </Button>

            <IconButton
              label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </IconButton>
          </div>
        </div>

        {/* Accessible mobile navigation panel */}
        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden border-t border-slate-200 bg-white px-6 py-4 space-y-1"
          >
            {primaryLinks.map((item) => (
              <NavLink
                key={item.id}
                to={item.target_href}
                end={item.target_href === '/'}
                className={({ isActive }) =>
                  `block rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive ? 'bg-blue-50 text-blue-800' : 'text-slate-700 hover:bg-slate-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>

      <main id="main-content" className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white mt-20">
        <div className="mx-auto max-w-[1200px] px-6 py-12">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div>
              <p className="font-[family-name:var(--font-display)] text-xl font-semibold text-slate-900">
                {settings?.site_name || 'Dr. Jerry R. Etiang'}
              </p>
              <p className="mt-2 text-sm text-slate-600 max-w-sm">
                {settings?.tagline || 'Personal Portfolio, Advisory & Curated Editions'}
              </p>
              {settings?.contact_email && (
                <p className="mt-3 text-sm text-slate-700">
                  <a
                    href={`mailto:${settings.contact_email}`}
                    className="underline decoration-slate-300 underline-offset-4 hover:text-blue-700"
                  >
                    {settings.contact_email}
                  </a>
                </p>
              )}
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Directory
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                {primaryLinks.map((item) => (
                  <li key={item.id}>
                    <Link to={item.target_href} className="hover:text-slate-900 transition-colors">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Policies & Administration
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                {footerMenu?.items.map((item) => (
                  <li key={item.id}>
                    {item.target_type === 'external_url' && isSafeHttpUrl(item.target_href) ? (
                      <a
                        href={item.target_href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-slate-900 transition-colors"
                      >
                        {item.label}
                      </a>
                    ) : (
                      <Link to={item.target_href} className="hover:text-slate-900 transition-colors">
                        {item.label}
                      </Link>
                    )}
                  </li>
                ))}
                {settings?.social_links.map((s) =>
                  isSafeHttpUrl(s.url) ? (
                    <li key={s.label}>
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-slate-900 transition-colors"
                      >
                        {s.label}
                      </a>
                    </li>
                  ) : null
                )}
                <li>
                  <Link to="/admin/dashboard" className="text-slate-700 font-medium hover:text-blue-700">
                    CMS Admin Portal
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-slate-100 pt-6 text-xs text-slate-500">
            <p>© {new Date().getFullYear()} Dr. Jerry R. Etiang. {settings?.footer_note}</p>
            <p>{settings?.location_label}</p>
          </div>
        </div>
      </footer>

      {/* Cart Slide-over Drawer */}
      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Shopping Cart">
        {!cart || cart.items.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm text-slate-600 mb-4">Your shopping cart is currently empty.</p>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setDrawerOpen(false);
                navigate('/shop');
              }}
            >
              Browse Shop Catalogue
            </Button>
          </div>
        ) : (
          <div className="flex flex-col h-full justify-between gap-6">
            <ul className="divide-y divide-slate-200">
              {cart.items.map((item) => (
                <li key={item.id} className="py-4 flex gap-3">
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/shop/${item.slug}`}
                      onClick={() => setDrawerOpen(false)}
                      className="text-sm font-medium text-slate-900 hover:text-blue-700 line-clamp-2"
                    >
                      {item.title}
                    </Link>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {item.product_type === 'digital' ? 'Digital edition' : 'Physical edition'}
                      {item.variant_name ? ` · ${item.variant_name}` : ''}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <IconButton
                        size="sm"
                        variant="outline"
                        label={`Decrease quantity of ${item.title}`}
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      </IconButton>
                      <span className="text-xs font-medium tabular-nums px-1">{item.quantity}</span>
                      <IconButton
                        size="sm"
                        variant="outline"
                        label={`Increase quantity of ${item.title}`}
                        disabled={item.quantity >= item.max_stock}
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </IconButton>
                      <IconButton
                        size="sm"
                        variant="danger"
                        label={`Remove ${item.title}`}
                        onClick={() => removeItem(item.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </IconButton>
                    </div>
                  </div>
                  <div className="text-sm font-medium text-slate-900 tabular-nums shrink-0">
                    {formatMoney(item.line_total_cents, item.currency)}
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-slate-200 pt-4 space-y-3">
              <div className="flex justify-between text-sm text-slate-600">
                <span>Subtotal (server-calculated)</span>
                <span className="font-medium text-slate-900 tabular-nums">
                  {formatMoney(cart.subtotal_cents, cart.currency)}
                </span>
              </div>
              {cart.requires_shipping && (
                <div className="flex justify-between text-sm text-slate-600">
                  <span>Standard Shipping</span>
                  <span className="tabular-nums">{formatMoney(cart.shipping_cents, cart.currency)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-semibold text-slate-900 border-t border-slate-100 pt-2">
                <span>Estimated Total</span>
                <span className="tabular-nums">{formatMoney(cart.total_cents, cart.currency)}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setDrawerOpen(false);
                    navigate('/cart');
                  }}
                >
                  View Cart
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    navigate('/checkout');
                  }}
                >
                  Checkout
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};
