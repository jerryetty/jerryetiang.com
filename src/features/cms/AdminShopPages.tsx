import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { apiClient } from '../../lib/api/client';
import { ContentCategory, Order, OrderStatus, PaymentStatus, Product, PublicationStatus } from '../../types';
import { formatMoney } from '../../lib/validation';
import { SeoHead } from '../../components/layout/SeoHead';
import { Button } from '../../components/ui/Button';
import { Table } from '../../components/ui/Table';
import { StatusBadge, publicationStatusBadge } from '../../components/ui/Badge';
import { Dialog, ConfirmationDialog } from '../../components/ui/Dialog';
import { Drawer } from '../../components/ui/Drawer';
import { FormField } from '../../components/ui/FormField';
import { Select, TextInput, Textarea } from '../../components/ui/Input';
import { useToast } from '../../components/ui/Toast';
import { RequirePermission } from './AdminLayout';

export const AdminShopProductsPage: React.FC = () => {
  const { pushToast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<ContentCategory[]>([]);
  const [editing, setEditing] = useState<Partial<Product> | null>(null);

  const load = async () => {
    const res = await apiClient.admin.listProducts();
    setProducts(res.products);
    setCategories(res.categories);
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <RequirePermission permission="products.manage">
      <SeoHead title="Shop Products — CMS" description="Manage products." noindex />
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Products</h1>
          <p className="text-sm text-slate-600">Manage physical/digital products, SKUs, integer minor-unit prices, and stock.</p>
        </div>
        <Button
          onClick={() =>
            setEditing({
              title: '',
              product_type: 'physical',
              category_id: categories[0]?.id,
              price_cents: 2500,
              currency: 'GBP',
              stock: 10,
              sku: '',
              description: '',
              status: 'draft',
              variants: [],
              media_ids: [],
            })
          }
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Product
        </Button>
      </div>

      <Table
        rows={products}
        rowKey={(p) => p.id}
        columns={[
          {
            key: 'title',
            header: 'Product',
            render: (p) => (
              <div>
                <p className="font-semibold text-slate-900">{p.title}</p>
                <p className="text-xs font-mono text-slate-500">{p.sku || 'No SKU'} · {p.product_type}</p>
              </div>
            ),
          },
          { key: 'cat', header: 'Category', render: (p) => p.category_name },
          { key: 'price', header: 'Price', align: 'right', render: (p) => formatMoney(p.price_cents, p.currency) },
          { key: 'stock', header: 'Stock', align: 'right', render: (p) => p.stock },
          { key: 'status', header: 'Status', render: (p) => publicationStatusBadge(p.status) },
          {
            key: 'actions',
            header: 'Actions',
            align: 'right',
            render: (p) => <Button size="sm" variant="outline" onClick={() => setEditing(p)}>Edit</Button>,
          },
        ]}
      />

      <Dialog open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?.id ? 'Edit Product' : 'New Product'} maxWidthClass="max-w-xl">
        {editing && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await apiClient.admin.saveProduct(editing);
              setEditing(null);
              await load();
              pushToast({ title: 'Product saved', tone: 'success' });
            }}
            className="space-y-4"
          >
            <FormField label="Product Title" required>
              <TextInput required value={editing.title ?? ''} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </FormField>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Type">
                <Select value={editing.product_type ?? 'physical'} onChange={(e) => setEditing({ ...editing, product_type: e.target.value as Product['product_type'] })}>
                  <option value="physical">Physical</option>
                  <option value="digital">Digital</option>
                </Select>
              </FormField>
              <FormField label="Category">
                <Select value={editing.category_id ?? categories[0]?.id} onChange={(e) => setEditing({ ...editing, category_id: e.target.value })}>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </Select>
              </FormField>
              <FormField label="Price (minor units / cents)" required>
                <TextInput type="number" min={0} required value={editing.price_cents ?? 0} onChange={(e) => setEditing({ ...editing, price_cents: Number(e.target.value) })} />
              </FormField>
              <FormField label="Stock">
                <TextInput type="number" min={0} value={editing.stock ?? 0} onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) })} />
              </FormField>
              <FormField label="SKU (Optional)">
                <TextInput value={editing.sku ?? ''} onChange={(e) => setEditing({ ...editing, sku: e.target.value })} />
              </FormField>
              <FormField label="Status">
                <Select value={editing.status ?? 'draft'} onChange={(e) => setEditing({ ...editing, status: e.target.value as PublicationStatus })}>
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </Select>
              </FormField>
            </div>
            <FormField label="Description">
              <Textarea rows={3} value={editing.description ?? ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </FormField>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
              <Button type="submit">Save Product</Button>
            </div>
          </form>
        )}
      </Dialog>
    </RequirePermission>
  );
};

export const AdminShopCategoriesPage: React.FC = () => {
  const { pushToast } = useToast();
  const [categories, setCategories] = useState<ContentCategory[]>([]);
  const [name, setName] = useState('');

  const load = async () => {
    const res = await apiClient.admin.listProducts();
    setCategories(res.categories);
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <RequirePermission permission="products.manage">
      <SeoHead title="Product Categories — CMS" description="Manage shop categories." noindex />
      <h1 className="text-2xl font-semibold text-slate-900 mb-6">Product Categories</h1>

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!name.trim()) return;
          await apiClient.admin.saveCategory({ name, type: 'product' });
          setName('');
          await load();
          pushToast({ title: 'Category created', tone: 'success' });
        }}
        className="flex gap-3 max-w-md mb-6"
      >
        <TextInput placeholder="New category name..." value={name} onChange={(e) => setName(e.target.value)} />
        <Button type="submit">Add Category</Button>
      </form>

      <Table
        rows={categories}
        rowKey={(c) => c.id}
        columns={[
          { key: 'name', header: 'Name', render: (c) => <span className="font-medium">{c.name}</span> },
          { key: 'slug', header: 'Slug', render: (c) => <code className="font-mono text-xs">{c.slug}</code> },
        ]}
      />
    </RequirePermission>
  );
};

export const AdminShopOrdersPage: React.FC = () => {
  const { pushToast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [selected, setSelected] = useState<Order | null>(null);
  const [refundConfirm, setRefundConfirm] = useState<Order | null>(null);

  const load = async () => {
    const list = await apiClient.admin.listOrders();
    setOrders(list);
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatusChange = async (orderId: string, nextOrderStatus: OrderStatus, nextPay?: PaymentStatus) => {
    const updated = await apiClient.admin.updateOrder(orderId, nextOrderStatus, nextPay);
    setSelected(updated);
    await load();
    pushToast({ title: 'Order updated', description: `${updated.order_number} → ${nextOrderStatus}`, tone: 'success' });
  };

  return (
    <RequirePermission permission="orders.read">
      <SeoHead title="Orders — CMS" description="Manage commerce orders." noindex />
      <h1 className="text-2xl font-semibold text-slate-900 mb-2">Orders & Fulfilment</h1>
      <p className="text-sm text-slate-600 mb-6">
        Order fulfilment and payment states are tracked separately. Paid orders cannot be silently deleted.
      </p>

      <Table
        rows={orders}
        rowKey={(o) => o.id}
        columns={[
          { key: 'num', header: 'Order', render: (o) => <span className="font-mono font-medium">{o.order_number}</span> },
          { key: 'cust', header: 'Customer', render: (o) => <span>{o.customer_name}</span> },
          { key: 'pay', header: 'Payment Status', render: (o) => <StatusBadge label={o.payment_status} tone={o.payment_status === 'succeeded' ? 'success' : o.payment_status === 'failed' ? 'danger' : 'warning'} /> },
          { key: 'ord', header: 'Fulfilment', render: (o) => <StatusBadge label={o.order_status} tone={o.order_status === 'fulfilled' ? 'success' : o.order_status === 'cancelled' || o.order_status === 'refunded' ? 'neutral' : 'info'} /> },
          { key: 'tot', header: 'Total', align: 'right', render: (o) => formatMoney(o.total_cents, o.currency) },
          {
            key: 'act',
            header: 'Actions',
            align: 'right',
            render: (o) => <Button size="sm" variant="outline" onClick={() => setSelected(o)}>Inspect</Button>,
          },
        ]}
      />

      <Drawer open={Boolean(selected)} onClose={() => setSelected(null)} title={selected ? `Order ${selected.order_number}` : 'Order'}>
        {selected && (
          <div className="space-y-6 text-sm">
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">Customer</p>
              <p className="mt-1 font-medium text-slate-900">{selected.customer_name}</p>
              <p className="text-slate-600">{selected.customer_email}</p>
              {selected.shipping_address && (
                <p className="mt-1 text-xs text-slate-500">
                  {selected.shipping_address.line1}, {selected.shipping_address.city}, {selected.shipping_address.postal_code}, {selected.shipping_address.country}
                </p>
              )}
            </div>

            <div className="border-t border-slate-200 pt-4">
              <p className="text-xs font-semibold uppercase text-slate-500 mb-2">Line-Item Snapshots</p>
              <ul className="divide-y divide-slate-100">
                {selected.items.map((item) => (
                  <li key={item.id} className="py-2 flex justify-between gap-2">
                    <div>
                      <p className="font-medium text-slate-900">{item.product_title}</p>
                      <p className="text-xs text-slate-500">Qty {item.quantity} · {item.sku || item.product_type}</p>
                    </div>
                    <span className="tabular-nums font-medium">{formatMoney(item.line_total_cents, item.currency)}</span>
                  </li>
                ))}
              </ul>
              <div className="border-t border-slate-200 mt-2 pt-2 flex justify-between font-semibold">
                <span>Total ({selected.payment.provider})</span>
                <span className="tabular-nums">{formatMoney(selected.total_cents, selected.currency)}</span>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4 space-y-3">
              <FormField label="Update Fulfilment Status">
                <Select
                  value={selected.order_status}
                  onChange={(e) => handleStatusChange(selected.id, e.target.value as OrderStatus)}
                >
                  <option value="pending_payment">pending_payment</option>
                  <option value="confirmed">confirmed</option>
                  <option value="processing">processing</option>
                  <option value="fulfilled">fulfilled</option>
                </Select>
              </FormField>

              {selected.order_status !== 'refunded' && selected.order_status !== 'cancelled' && (
                <Button variant="danger" size="sm" onClick={() => setRefundConfirm(selected)}>
                  Initiate Auditable Refund / Cancellation
                </Button>
              )}
            </div>
          </div>
        )}
      </Drawer>

      <ConfirmationDialog
        open={Boolean(refundConfirm)}
        onClose={() => setRefundConfirm(null)}
        title="Confirm order refund & cancellation"
        message={`This records an auditable refund/cancellation event for order ${refundConfirm?.order_number} and does not delete the historical order record.`}
        confirmLabel="Record Refund"
        onConfirm={async () => {
          if (!refundConfirm) return;
          await handleStatusChange(refundConfirm.id, 'refunded', 'refunded');
          setRefundConfirm(null);
        }}
      />
    </RequirePermission>
  );
};
