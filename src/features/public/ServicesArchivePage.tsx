import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { apiClient } from '../../lib/api/client';
import { ContentCategory, Service } from '../../types';
import { SeoHead } from '../../components/layout/SeoHead';
import { Tabs } from '../../components/ui/Tabs';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { Breadcrumb } from '../../components/ui/Breadcrumb';
import { formatMoney } from '../../lib/validation';
import { NotFoundPage } from './NotFoundPage';

export const ServicesArchivePage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [services, setServices] = useState<Service[]>([]);
  const [categories, setCategories] = useState<ContentCategory[]>([]);
  const [category, setCategory] = useState('all');

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiClient.getServices(category).then((res) => {
      if (!active) return;
      setServices(res.items);
      setCategories(res.categories);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [category]);

  const tabItems = [
    { id: 'all', label: 'All Services' },
    ...categories.map((c) => ({ id: c.slug, label: c.name })),
  ];

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-14">
      <SeoHead
        title="Services — Dr. Jerry R. Etiang"
        description="Advisory, research, evaluation, and executive briefing services."
        canonicalPath="/services"
      />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-8">
        <div className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.14em] text-slate-500">Advisory & Engagement</p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl sm:text-5xl font-semibold text-slate-900">
            Services
          </h1>
          <p className="mt-3 text-base text-slate-600">
            Structured engagements, deliverables, and direct enquiry links.
          </p>
        </div>
        <Tabs items={tabItems} activeId={category} onChange={setCategory} />
      </div>

      <div className="mt-10 space-y-6">
        {loading ? (
          <Skeleton className="h-44 w-full rounded-lg" />
        ) : services.length === 0 ? (
          <EmptyState
            title="No published services in this category"
            description="Select another category or send a general enquiry."
          />
        ) : (
          services.map((svc, idx) => (
            <section
              key={svc.id}
              className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8"
            >
              <div className="lg:col-span-7">
                <p className="text-xs text-slate-500 tabular-nums">
                  0{idx + 1}. {svc.category_name}
                  {svc.featured ? ' · Featured' : ''}
                </p>
                <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-semibold text-slate-900">
                  {svc.title}
                </h2>
                <p className="mt-3 text-base text-slate-600 leading-relaxed">{svc.summary}</p>
                <p className="mt-4 text-xs text-slate-500">{svc.engagement_info}</p>
                {svc.show_price && typeof svc.price_cents === 'number' && (
                  <p className="mt-2 text-sm font-semibold text-slate-900 tabular-nums">
                    Indicative fee: {formatMoney(svc.price_cents, svc.currency)}
                  </p>
                )}
              </div>

              <div className="lg:col-span-5 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-slate-100 pt-6 lg:pt-0 lg:pl-8">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                    Key Deliverables
                  </h3>
                  <ul className="space-y-2">
                    {svc.deliverables.map((d) => (
                      <li key={d} className="flex items-start gap-2 text-sm text-slate-700">
                        <Check className="h-4 w-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link to={`/contact?service=${svc.id}`}>
                    <Button size="md">
                      {svc.cta_label || 'Enquire'}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </Link>
                  {svc.detail_enabled && (
                    <Link to={`/services/${svc.slug}`}>
                      <Button variant="outline" size="md">
                        Full Details
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            </section>
          ))
        )}
      </div>
    </div>
  );
};

export const ServiceDetailPage: React.FC = () => {
  const { slug = '' } = useParams();
  const [loading, setLoading] = useState(true);
  const [service, setService] = useState<Service | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiClient
      .getServiceBySlug(slug)
      .then((res) => {
        if (active) setService(res);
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
        <Skeleton className="h-12 w-1/2" />
      </div>
    );
  }
  if (notFound || !service) return <NotFoundPage />;

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-12">
      <SeoHead
        title={service.seo.title || service.title}
        description={service.seo.description || service.summary}
        canonicalPath={`/services/${service.slug}`}
      />
      <Breadcrumb
        items={[
          { label: 'Home', href: '/' },
          { label: 'Services', href: '/services' },
          { label: service.title },
        ]}
      />
      <div className="mt-8 max-w-3xl">
        <p className="text-xs text-slate-500">{service.category_name}</p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-semibold text-slate-900">
          {service.title}
        </h1>
        <p className="mt-4 text-lg text-slate-600">{service.summary}</p>
        <div className="mt-8 space-y-4 text-base text-slate-700 leading-relaxed border-t border-slate-200 pt-6">
          {service.description.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>
        <div className="mt-8 rounded-lg border border-slate-200 bg-white p-6">
          <h2 className="text-sm font-semibold text-slate-900 mb-3">Deliverables & Engagement</h2>
          <ul className="space-y-2 mb-4">
            {service.deliverables.map((d) => (
              <li key={d} className="flex items-start gap-2 text-sm text-slate-700">
                <Check className="h-4 w-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{d}</span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-slate-500 mb-5">{service.engagement_info}</p>
          <Link to={`/contact?service=${service.id}`}>
            <Button>
              {service.cta_label || 'Enquire about this service'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
