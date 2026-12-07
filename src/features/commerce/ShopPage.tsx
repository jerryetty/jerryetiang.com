import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '../../lib/api/client';
import { ContentCategory, MediaAsset, Product } from '../../types';
import { SeoHead } from '../../components/layout/SeoHead';
import { ResponsiveImage } from '../../components/ui/ResponsiveImage';
import { Tabs } from '../../components/ui/Tabs';
import { EmptyState } from '../../components/ui/EmptyState';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { Button } from '../../components/ui/Button';
import { useCart } from './CartContext';
import { useToast } from '../../components/ui/Toast';
import { formatMoney } from '../../lib/validation';

export const ShopPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<ContentCategory[]>([]);
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [category, setCategory] = useState('all');
  const { addToCart } = useCart();
  const { pushToast } = useToast();

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([apiClient.getProducts(category), apiClient.getSite()])
      .then(([res, site]) => {
        if (!active) return;
        setProducts(res.items);
        setCategories(res.categories);
        setMedia(site.media);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [category]);

  const tabItems = [
    { id: 'all', label: 'All Editions' },
    ...categories.map((c) => ({ id: c.slug, label: c.name })),
  ];

  const handleQuickAdd = async (prod: Product) => {
    try {
      await addToCart(prod.id, prod.variants[0]?.id, 1);
      pushToast({ title: 'Added to cart', description: prod.title, tone: 'success' });
    } catch (err) {
      pushToast({
        title: 'Unable to add item',
        description: err instanceof Error ? err.message : 'Stock unavailable.',
        tone: 'error',
      });
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-14">
      <SeoHead
        title="Shop — Dr. Jerry R. Etiang"
        description="Published print monographs, digital workbooks, and studio editions."
        canonicalPath="/shop"
      />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-8">
        <div className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.14em] text-slate-500">Publications & Editions</p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl sm:text-5xl font-semibold text-slate-900">
            Shop
          </h1>
          <p className="mt-3 text-base text-slate-600">
            Physical editions and digital publications. Placeholder catalogue items awaiting final owner inventory approval.
          </p>
        </div>
        <Tabs items={tabItems} activeId={category} onChange={setCategory} />
      </div>

      <div className="mt-10">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : products.length === 0 ? (
          <EmptyState
            title="No published products in this category"
            description="Select another category to view available editions."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {products.map((prod) => {
              const img = media.find((m) => m.id === prod.media_ids[0]);
              const outOfStock = prod.stock <= 0;
              return (
                <article key={prod.id} className="group flex flex-col justify-between rounded-lg border border-slate-200 bg-white overflow-hidden">
                  <div>
                    <Link to={`/shop/${prod.slug}`} className="block bg-slate-50">
                      <ResponsiveImage
                        src={img?.url}
                        alt={img?.alt_text || prod.title}
                        aspectClassName="aspect-[4/3] transition-transform duration-200 group-hover:scale-[1.02]"
                      />
                    </Link>
                    <div className="p-5">
                      <p className="text-xs text-slate-500">
                        {prod.category_name} · {prod.product_type === 'digital' ? 'Digital PDF' : 'Physical Edition'}
                        {prod.sku ? ` · ${prod.sku}` : ''}
                      </p>
                      <h2 className="mt-1.5 text-base font-semibold text-slate-900">
                        <Link to={`/shop/${prod.slug}`} className="hover:text-blue-700">
                          {prod.title}
                        </Link>
                      </h2>
                      <p className="mt-2 text-sm text-slate-600 line-clamp-2">{prod.description}</p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                    <span className="text-base font-semibold text-slate-900 tabular-nums">
                      {formatMoney(prod.price_cents, prod.currency)}
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={outOfStock}
                      onClick={() => handleQuickAdd(prod)}
                    >
                      {outOfStock ? 'Out of stock' : 'Add to Cart'}
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
