import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Download } from 'lucide-react';
import { useCart } from './CartContext';
import { apiClient } from '../../lib/api/client';
import { ApiRequestError } from '../../mocks/store';
import { ApiErrorDetail, Order } from '../../types';
import { SeoHead } from '../../components/layout/SeoHead';
import { FormField } from '../../components/ui/FormField';
import { TextInput } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { StatusBadge } from '../../components/ui/Badge';
import { formatMoney, validateCheckoutInput } from '../../lib/validation';

export const CheckoutPage: React.FC = () => {
  const { cart, clearCart } = useCart();
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [line1, setLine1] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('United Kingdom');

  const [fieldErrors, setFieldErrors] = useState<ApiErrorDetail>({});
  const [phase, setPhase] = useState<'form' | 'submitting' | 'provider_session' | 'completed' | 'failed'>('form');
  const [errorMessage, setErrorMessage] = useState<{ message: string; requestId?: string } | null>(null);
  const [order, setOrder] = useState<Order | null>(null);
  const [webhookBusy, setWebhookBusy] = useState(false);

  if ((!cart || cart.items.length === 0) && !order) {
    return (
      <div className="mx-auto max-w-[1200px] px-6 py-16">
        <Alert
          tone="info"
          title="Your cart is empty"
          description="Add a print or digital edition before proceeding to checkout."
          action={
            <Link to="/shop">
              <Button>Return to Shop</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const handleCreateCheckoutSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cart) return;

    const clientErrors = validateCheckoutInput({
      customer_name: customerName,
      customer_email: customerEmail,
      requires_shipping: cart.requires_shipping,
      line1,
      city,
      postal_code: postalCode,
      country,
    });
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }

    setFieldErrors({});
    setErrorMessage(null);
    setPhase('submitting');

    try {
      const res = await apiClient.checkout({
        cart_token: cart.token,
        customer_name: customerName,
        customer_email: customerEmail,
        shipping_address: cart.requires_shipping
          ? { line1, city, postal_code: postalCode, country }
          : undefined,
      });
      setOrder(res.order);
      setPhase('provider_session');
    } catch (err) {
      setPhase('failed');
      if (err instanceof ApiRequestError) {
        setFieldErrors(err.envelope.error.details ?? {});
        setErrorMessage({ message: err.envelope.error.message, requestId: err.envelope.error.request_id });
      } else {
        setErrorMessage({ message: 'Unable to initiate checkout session.' });
      }
    }
  };

  const handleSimulateWebhook = async (outcome: 'succeeded' | 'cancelled' | 'failed') => {
    if (!order) return;
    setWebhookBusy(true);
    try {
      const res = await apiClient.simulatePaymentWebhook({
        order_id: order.id,
        idempotency_key: `wh_${order.id}_${outcome}`,
        outcome,
      });
      setOrder(res.order);
      if (outcome === 'succeeded') {
        await clearCart();
        setPhase('completed');
      } else {
        setPhase('failed');
      }
    } finally {
      setWebhookBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-14">
      <SeoHead
        title="Checkout — Dr. Jerry R. Etiang"
        description="Secure provider-hosted checkout flow."
        canonicalPath="/checkout"
        noindex
      />

      <h1 className="font-[family-name:var(--font-display)] text-4xl font-semibold text-slate-900 mb-2">
        Checkout
      </h1>
      <p className="text-sm text-slate-600 mb-8">
        Payment processing is delegated to an external provider session. No raw card numbers or security codes are collected here.
      </p>

      {phase === 'provider_session' && order && (
        <div className="max-w-2xl rounded-lg border border-slate-200 bg-white p-8 space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-mono text-slate-500">Order {order.order_number}</p>
              <h2 className="text-xl font-semibold text-slate-900 mt-1">
                Provider-Hosted Payment Session
              </h2>
            </div>
            <StatusBadge label="Payment Pending" tone="warning" icon="scheduled" />
          </div>

          <p className="text-sm text-slate-600">
            Order amount verified server-side:{' '}
            <strong className="text-slate-900 tabular-nums">
              {formatMoney(order.total_cents, order.currency)}
            </strong>
            . Payment success is never inferred from a redirect—only a signed server-to-server webhook confirms payment.
          </p>

          <div className="rounded-md border border-slate-200 bg-slate-50 p-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Test Provider Webhook Simulation
            </p>
            <div className="flex flex-wrap gap-3">
              <Button loading={webhookBusy} onClick={() => handleSimulateWebhook('succeeded')}>
                Confirm Payment (Webhook Succeeded)
              </Button>
              <Button
                variant="outline"
                loading={webhookBusy}
                onClick={() => handleSimulateWebhook('cancelled')}
              >
                Cancel Payment
              </Button>
              <Button
                variant="danger"
                loading={webhookBusy}
                onClick={() => handleSimulateWebhook('failed')}
              >
                Simulate Failed Payment
              </Button>
            </div>
          </div>
        </div>
      )}

      {phase === 'completed' && order && (
        <div className="max-w-2xl rounded-lg border border-slate-200 bg-white p-8 space-y-6">
          <Alert
            tone="success"
            title={`Order ${order.order_number} confirmed`}
            description="Payment webhook verified. Line-item prices and currencies are snapshotted."
          />
          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {order.items.map((item) => (
              <div key={item.id} className="py-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{item.product_title}</p>
                  <p className="text-xs text-slate-500">
                    Qty {item.quantity} · {item.product_type}
                  </p>
                  {item.digital_download_token && (
                    <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-blue-700">
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Expiring Download Token: <code className="font-mono">{item.digital_download_token}</code>
                    </p>
                  )}
                </div>
                <span className="text-sm font-medium text-slate-900 tabular-nums">
                  {formatMoney(item.line_total_cents, item.currency)}
                </span>
              </div>
            ))}
          </div>
          <Link to="/shop">
            <Button variant="outline">Return to Shop</Button>
          </Link>
        </div>
      )}

      {(phase === 'form' || phase === 'submitting' || phase === 'failed') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <form
            onSubmit={handleCreateCheckoutSession}
            noValidate
            className="lg:col-span-7 rounded-lg border border-slate-200 bg-white p-6 sm:p-8 space-y-5"
          >
            {phase === 'failed' && order && (
              <Alert
                tone="error"
                title={`Payment ${order.payment_status}`}
                description={`Order ${order.order_number} was not paid (${order.order_status}). You may retry checkout or adjust your cart.`}
              />
            )}

            {errorMessage && (
              <Alert
                tone="error"
                title="Checkout validation failed"
                description={errorMessage.message}
                requestId={errorMessage.requestId}
              />
            )}

            <h2 className="text-base font-semibold text-slate-900">Customer Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Full Name" htmlFor="chk-name" required error={fieldErrors.customer_name}>
                <TextInput
                  id="chk-name"
                  value={customerName}
                  hasError={Boolean(fieldErrors.customer_name)}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </FormField>
              <FormField label="Email Address" htmlFor="chk-email" required error={fieldErrors.customer_email}>
                <TextInput
                  id="chk-email"
                  type="email"
                  value={customerEmail}
                  hasError={Boolean(fieldErrors.customer_email)}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                />
              </FormField>
            </div>

            {cart?.requires_shipping && (
              <div className="pt-4 border-t border-slate-200 space-y-4">
                <h2 className="text-base font-semibold text-slate-900">Shipping Address (Physical Items)</h2>
                <FormField label="Street Address" htmlFor="chk-line1" required error={fieldErrors.line1}>
                  <TextInput
                    id="chk-line1"
                    value={line1}
                    hasError={Boolean(fieldErrors.line1)}
                    onChange={(e) => setLine1(e.target.value)}
                  />
                </FormField>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <FormField label="City" htmlFor="chk-city" required error={fieldErrors.city}>
                    <TextInput
                      id="chk-city"
                      value={city}
                      hasError={Boolean(fieldErrors.city)}
                      onChange={(e) => setCity(e.target.value)}
                    />
                  </FormField>
                  <FormField label="Postal Code" htmlFor="chk-zip" required error={fieldErrors.postal_code}>
                    <TextInput
                      id="chk-zip"
                      value={postalCode}
                      hasError={Boolean(fieldErrors.postal_code)}
                      onChange={(e) => setPostalCode(e.target.value)}
                    />
                  </FormField>
                  <FormField label="Country" htmlFor="chk-country" required error={fieldErrors.country}>
                    <TextInput
                      id="chk-country"
                      value={country}
                      hasError={Boolean(fieldErrors.country)}
                      onChange={(e) => setCountry(e.target.value)}
                    />
                  </FormField>
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                <ShieldCheck className="h-4 w-4 text-slate-600" aria-hidden="true" />
                Guest checkout enabled · Hosted provider payment
              </span>
              <Button type="submit" size="lg" loading={phase === 'submitting'}>
                Continue to Payment
              </Button>
            </div>
          </form>

          {cart && (
            <aside className="lg:col-span-5 rounded-lg border border-slate-200 bg-white p-6 space-y-4">
              <h2 className="text-base font-semibold text-slate-900">Summary</h2>
              <ul className="divide-y divide-slate-100 text-sm">
                {cart.items.map((item) => (
                  <li key={item.id} className="py-2.5 flex justify-between gap-3">
                    <span className="text-slate-700">
                      {item.quantity} × {item.title}
                    </span>
                    <span className="font-medium text-slate-900 tabular-nums shrink-0">
                      {formatMoney(item.line_total_cents, item.currency)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="border-t border-slate-200 pt-3 space-y-1.5 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatMoney(cart.subtotal_cents, cart.currency)}</span>
                </div>
                {cart.requires_shipping && (
                  <div className="flex justify-between text-slate-600">
                    <span>Shipping</span>
                    <span className="tabular-nums">{formatMoney(cart.shipping_cents, cart.currency)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-semibold text-slate-900 pt-2">
                  <span>Total</span>
                  <span className="tabular-nums">{formatMoney(cart.total_cents, cart.currency)}</span>
                </div>
              </div>
            </aside>
          )}
        </div>
      )}
    </div>
  );
};
