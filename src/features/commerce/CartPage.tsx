import React from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, ArrowRight } from 'lucide-react';
import { useCart } from './CartContext';
import { SeoHead } from '../../components/layout/SeoHead';
import { Button, IconButton } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { formatMoney } from '../../lib/validation';

export const CartPage: React.FC = () => {
  const { cart, updateQuantity, removeItem } = useCart();

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-14">
      <SeoHead
        title="Shopping Cart — Dr. Jerry R. Etiang"
        description="Review items and server-calculated totals before checkout."
        canonicalPath="/cart"
        noindex
      />

      <h1 className="font-[family-name:var(--font-display)] text-4xl font-semibold text-slate-900 mb-8">
        Shopping Cart
      </h1>

      {!cart || cart.items.length === 0 ? (
        <EmptyState
          title="Your cart is empty"
          description="Browse published monographs, digital guides, and studio editions."
          action={
            <Link to="/shop">
              <Button>Browse Shop</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-8 rounded-lg border border-slate-200 bg-white divide-y divide-slate-200">
            {cart.items.map((item) => (
              <div key={item.id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-500">
                    {item.product_type === 'digital' ? 'Digital Edition' : 'Physical Edition'}
                    {item.variant_name ? ` · ${item.variant_name}` : ''}
                  </p>
                  <Link
                    to={`/shop/${item.slug}`}
                    className="mt-1 block text-base font-semibold text-slate-900 hover:text-blue-700"
                  >
                    {item.title}
                  </Link>
                  <p className="mt-1 text-sm text-slate-600 tabular-nums">
                    Unit price: {formatMoney(item.unit_price_cents, item.currency)}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <IconButton
                      size="sm"
                      variant="outline"
                      label={`Decrease quantity for ${item.title}`}
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </IconButton>
                    <span className="w-8 text-center text-sm font-medium tabular-nums">
                      {item.quantity}
                    </span>
                    <IconButton
                      size="sm"
                      variant="outline"
                      label={`Increase quantity for ${item.title}`}
                      disabled={item.quantity >= item.max_stock}
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </IconButton>
                  </div>

                  <p className="w-24 text-right text-sm font-semibold text-slate-900 tabular-nums">
                    {formatMoney(item.line_total_cents, item.currency)}
                  </p>

                  <IconButton
                    size="sm"
                    variant="danger"
                    label={`Remove ${item.title}`}
                    onClick={() => removeItem(item.id)}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </IconButton>
                </div>
              </div>
            ))}
          </div>

          <aside className="lg:col-span-4 rounded-lg border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900">Order Summary</h2>
            <div className="space-y-2 text-sm text-slate-600 border-t border-slate-100 pt-4">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-medium text-slate-900 tabular-nums">
                  {formatMoney(cart.subtotal_cents, cart.currency)}
                </span>
              </div>
              {cart.requires_shipping && (
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span className="tabular-nums">{formatMoney(cart.shipping_cents, cart.currency)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-semibold text-slate-900 border-t border-slate-100 pt-3">
                <span>Total (Server-Verified)</span>
                <span className="tabular-nums">{formatMoney(cart.total_cents, cart.currency)}</span>
              </div>
            </div>
            <Link to="/checkout" className="block pt-2">
              <Button className="w-full" size="lg">
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
};
