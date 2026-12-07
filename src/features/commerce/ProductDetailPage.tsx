import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { apiClient } from '../../lib/api/client';
import { MediaAsset, Product } from '../../types';
import { SeoHead } from '../../components/layout/SeoHead';
import { Breadcrumb } from '../../components/ui/Breadcrumb';
import { ResponsiveImage } from '../../components/ui/ResponsiveImage';
import { Button } from '../../components/ui/Button';
import { FormField } from '../../components/ui/FormField';
import { RadioGroup, TextInput } from '../../components/ui/Input';
import { Skeleton } from '../../components/ui/Skeleton';
import { useCart } from './CartContext';
import { useToast } from '../../components/ui/Toast';
import { formatMoney } from '../../lib/validation';
import { NotFoundPage } from '../public/NotFoundPage';

export const ProductDetailPage: React.FC = () => {
  const { slug = '' } = useParams();
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [product, setProduct] = useState<Product | null>(null);
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const { addToCart, loading: cartBusy } = useCart();
  const { pushToast } = useToast();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);
    Promise.all([apiClient.getProductBySlug(slug), apiClient.getSite()])
      .then(([prod, site]) => {
        if (!active) return;
        setProduct(prod);
        setMedia(site.media);
        setSelectedVariantId(prod.variants[0]?.id ?? '');
      })
      .catch(() => {
        if (active) setNotFound(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1200px] px-6 py-14">
        <Skeleton className="h-96 w-full rounded-lg" />
      </div>
    );
  }
  if (notFound || !product) return <NotFoundPage />;

  const selectedVariant = product.variants.find((v) => v.id === selectedVariantId);
  const activePrice = selectedVariant?.price_override_cents ?? product.price_cents;
  const activeSku = selectedVariant?.sku ?? product.sku;
  const activeStock = selectedVariant ? selectedVariant.stock : product.stock;
  const primaryImg = media.find((m) => m.id === product.media_ids[0]);

  const handleAdd = async () => {
    try {
      await addToCart(product.id, selectedVariant?.id, quantity);
      pushToast({ title: 'Added to cart', description: `${quantity} × ${product.title}`, tone: 'success' });
    } catch (err) {
      pushToast({
        title: 'Unable to update cart',
        description: err instanceof Error ? err.message : 'Stock limit reached.',
        tone: 'error',
      });
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-12">
      <SeoHead
        title={product.seo.title || product.title}
        description={product.seo.description || product.description}
        canonicalPath={`/shop/${product.slug}`}
      />
      <Breadcrumb
        items={[
          { label: 'Home', href: '/' },
          { label: 'Shop', href: '/shop' },
          { label: product.title },
        ]}
      />

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-7 overflow-hidden rounded-lg border border-slate-200 bg-white">
          <ResponsiveImage
            src={primaryImg?.url}
            alt={primaryImg?.alt_text || product.title}
            aspectClassName="aspect-[4/3]"
            priority
          />
        </div>

        {/* Contiguous purchase module */}
        <div className="lg:col-span-5 rounded-lg border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-xs text-slate-500">
              {product.category_name} · {product.product_type === 'digital' ? 'Digital Download' : 'Physical Product'}
              {activeSku ? ` · SKU ${activeSku}` : ''}
            </p>
            <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold text-slate-900">
              {product.title}
            </h1>
            <p className="mt-3 text-2xl font-semibold text-slate-900 tabular-nums">
              {formatMoney(activePrice, product.currency)}
            </p>
            <p className="mt-1 text-xs text-slate-600 tabular-nums">
              {activeStock > 0
                ? product.product_type === 'digital'
                  ? 'Available for immediate digital fulfilment after confirmed payment'
                  : `In stock (${activeStock} available)`
                : 'Currently out of stock'}
            </p>
          </div>

          <p className="text-sm text-slate-700 leading-relaxed">{product.description}</p>

          {product.variants.length > 0 && (
            <FormField label="Select Edition / Variant">
              <RadioGroup
                name="product-variant"
                value={selectedVariantId}
                onChange={setSelectedVariantId}
                options={product.variants.map((v) => ({
                  value: v.id,
                  label: `${v.name} — ${formatMoney(v.price_override_cents ?? product.price_cents, product.currency)}`,
                  description: `SKU: ${v.sku} · ${v.stock > 0 ? `${v.stock} available` : 'Unavailable'}`,
                }))}
              />
            </FormField>
          )}

          <div className="flex items-end gap-4 pt-2">
            <FormField label="Quantity" htmlFor="pdp-qty" className="w-28">
              <TextInput
                id="pdp-qty"
                type="number"
                min={1}
                max={Math.max(1, activeStock)}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
              />
            </FormField>
            <Button
              size="lg"
              className="flex-1"
              disabled={activeStock <= 0}
              loading={cartBusy}
              onClick={handleAdd}
            >
              {activeStock > 0 ? 'Add to Cart' : 'Out of Stock'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
