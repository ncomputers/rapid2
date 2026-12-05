import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { BadgeCheck, MessageCircle, Phone, Truck, Wrench } from 'lucide-react';
import Breadcrumbs from '@/components/Breadcrumbs';
import Gallery from '@/components/Gallery';
import ProductCard from '@/components/ProductCard';
import QuoteForm from '@/components/QuoteForm';
import JsonLd from '@/components/seo/JsonLd';
import { getCatalog, getItem, productPath, rupees } from '@/lib/catalog';
import { categoryTitle, sectionById } from '@/lib/sections';
import { SITE_URL, waLink } from '@/lib/site';

// Built on first visit, refreshed hourly from the catalogue.
export const revalidate = 3600;
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ section: string; category: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getItem((await params).slug);
  if (!p) return {};
  // Full title: model numbers are often at the end and are what people search for.
  const title = `${p.title} Price in Udaipur`;
  const description = `${p.title}${p.price ? ` at ${rupees(p.price)}` : ''} in Udaipur. ${p.specs ?? ''} Get the best price from Rapid Corp with delivery and installation.`
    .replace(/\s+/g, ' ')
    .slice(0, 300);
  const url = `${SITE_URL}${productPath(p)}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, images: [p.image ?? '/og-image.png'] },
  };
}

export default async function ProductPage({ params }: Props) {
  const { section, category, slug } = await params;
  const p = await getItem(slug);
  if (!p) notFound();
  if (p.section !== section || p.category !== category) permanentRedirect(productPath(p));
  const s = sectionById(p.section)!;
  const catName = categoryTitle(p.category);
  const url = `${SITE_URL}${productPath(p)}`;
  const others = (await getCatalog()).filter((x) => x.category === p.category && x.slug !== p.slug);
  const related = [...others.filter((x) => x.brand === p.brand), ...others.filter((x) => x.brand !== p.brand)].slice(0, 8);
  const off = p.price && p.mrp ? Math.round((1 - p.price / p.mrp) * 100) : 0;
  const wa = waLink(`Hello Rapid Corp, please share the best price of ${p.title}.`);
  const crumbs = [
    { name: 'Products', item: `${SITE_URL}/products` },
    { name: s.title, item: `${SITE_URL}/products/${s.id}` },
    { name: catName, item: `${SITE_URL}/products/${s.id}/${p.category}` },
    { name: p.title, item: url },
  ];

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'BreadcrumbList',
              itemListElement: [{ name: 'Home', item: SITE_URL }, ...crumbs].map((c, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                ...c,
              })),
            },
            {
              '@type': 'Product',
              name: p.title,
              url,
              ...(p.images.length && { image: p.images.slice(0, 5) }),
              ...(p.brand && { brand: { '@type': 'Brand', name: p.brand } }),
              ...(p.description && { description: p.description.slice(0, 500) }),
              category: catName,
              ...(p.price && {
                offers: {
                  '@type': 'Offer',
                  price: p.price,
                  priceCurrency: 'INR',
                  availability: 'https://schema.org/InStock',
                  itemCondition: p.refurbished ? 'https://schema.org/RefurbishedCondition' : 'https://schema.org/NewCondition',
                  url,
                  seller: { '@type': 'Organization', name: 'Rapid Corp' },
                },
              }),
            },
          ],
        }}
      />
      <Breadcrumbs
        items={[
          { label: 'Products', href: '/products' },
          { label: s.title, href: `/products/${s.id}` },
          { label: catName, href: `/products/${s.id}/${p.category}` },
          { label: p.title },
        ]}
      />
      <section className="py-8 sm:py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="lg:col-span-5">
            {p.images.length ? (
              <Gallery images={p.images} alt={p.title} />
            ) : (
              <div className="aspect-square rounded-2xl border border-surface-line bg-surface-soft flex flex-col items-center justify-center gap-2 text-center p-6">
                <span className="text-3xl font-extrabold text-ink/30">{p.brand || 'Rapid Corp'}</span>
                <span className="text-sm text-muted">Photo on request: ask us on WhatsApp</span>
              </div>
            )}
          </div>
          <div className="lg:col-span-7 space-y-6 min-w-0">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                {p.brand && <span className="font-bold uppercase tracking-wider text-muted text-xs">{p.brand}</span>}
                <Link href={`/products/${s.id}/${p.category}`} className="text-primary font-semibold hover:underline">
                  {catName}
                </Link>
                {p.refurbished ? (
                  <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 text-xs font-bold">Refurbished</span>
                ) : null}
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight leading-tight break-words">
                {p.title}
              </h1>
              <div className="flex flex-wrap items-baseline gap-3 pt-1">
                {p.price ? (
                  <>
                    <span className="text-3xl font-extrabold text-ink">{rupees(p.price)}</span>
                    {p.mrp && <span className="text-muted line-through">MRP {rupees(p.mrp)}</span>}
                    {off >= 5 && <span className="text-emerald-700 font-bold">{off}% off</span>}
                  </>
                ) : (
                  <span className="text-xl font-bold text-ink">Price on request</span>
                )}
              </div>
              {p.price && (
                <p className="text-xs text-muted">Price may change with stock and quantity. Your quotation confirms the final price.</p>
              )}
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <a
                href="#quote"
                className="px-6 py-3.5 rounded-xl bg-primary text-white font-bold text-center hover:bg-primary-dark transition-colors"
              >
                {p.price ? 'Get Best Price' : 'Ask Price'}
              </a>
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3.5 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 transition-colors inline-flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-5 h-5" /> WhatsApp
              </a>
            </div>

            <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              {[
                [Truck, 'Delivery in Udaipur'],
                [Wrench, 'Installation available'],
                [BadgeCheck, p.warrantyMonths ? `${p.warrantyMonths} month warranty` : 'GST invoice'],
              ].map(([Icon, text]) => {
                const I = Icon as typeof Truck;
                return (
                  <li key={text as string} className="flex items-center gap-2 p-3 rounded-xl bg-surface-soft text-ink">
                    <I className="w-4 h-4 text-primary shrink-0" /> {text as string}
                  </li>
                );
              })}
            </ul>

            {p.specRows.length > 0 && (
              <div>
                <h2 className="text-lg font-bold text-ink mb-3">Specifications</h2>
                <dl className="rounded-xl border border-surface-line divide-y divide-surface-line text-sm overflow-hidden">
                  {p.specRows.map(([k, v]) => (
                    <div key={k} className="grid grid-cols-5 gap-3 px-4 py-2.5 odd:bg-surface-soft/60">
                      <dt className="col-span-2 font-semibold text-ink">{k}</dt>
                      <dd className="col-span-3 text-muted break-words">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-14 bg-surface-soft border-t border-surface-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="lg:col-span-7 space-y-8 min-w-0">
            {p.description && (
              <div className="space-y-3">
                <h2 className="text-xl font-bold text-ink">About this product</h2>
                <p className="text-muted leading-relaxed whitespace-pre-line">{p.description}</p>
              </div>
            )}
            {p.condition.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-ink mb-3">Condition report</h2>
                <ul className="space-y-2">
                  {p.condition.map(([k, v]) => (
                    <li key={k} className="p-3 rounded-lg bg-white border border-surface-line text-sm">
                      <span className="font-semibold text-ink">{k}:</span> <span className="text-muted">{v}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div>
              <h2 className="text-xl font-bold text-ink mb-3">Share this for an accurate quote</h2>
              <ul className="list-disc pl-5 space-y-1 text-muted">
                {s.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
              <p className="text-muted mt-4">
                Rapid Corp supplies {catName.toLowerCase()} to offices, shops, schools and hotels in Udaipur and across
                Rajasthan.{' '}
                <Link href={`/services/${s.service}`} className="text-primary font-semibold hover:underline">
                  See our related service
                </Link>
                .
              </p>
            </div>
          </div>
          <div id="quote" className="lg:col-span-5 scroll-mt-24 space-y-3">
            <QuoteForm model={p.title} />
            <a
              href="tel:+919828519299"
              className="w-full px-6 py-3 rounded-lg border border-surface-line bg-white text-ink font-semibold text-sm hover:border-primary transition-colors inline-flex items-center justify-center gap-2"
            >
              <Phone className="w-4 h-4" /> Call +91 98285 19299
            </a>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="py-10 sm:py-14 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-baseline justify-between mb-6">
              <h2 className="text-2xl font-extrabold text-ink">Similar products</h2>
              <Link href={`/products/${s.id}/${p.category}`} className="text-sm text-primary font-semibold hover:underline">
                See all
              </Link>
            </div>
            <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {related.map((r) => (
                <ProductCard key={r.slug} p={r} />
              ))}
            </ul>
          </div>
        </section>
      )}

      <div className="h-20 lg:hidden" aria-hidden />
      {/* Mobile action bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-surface-line p-3 grid grid-cols-2 gap-2">
        <a href="#quote" className="py-3 rounded-lg bg-primary text-white text-sm font-bold text-center">
          {p.price ? `Best Price · ${rupees(p.price)}` : 'Ask Price'}
        </a>
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          className="py-3 rounded-lg bg-emerald-600 text-white text-sm font-bold inline-flex items-center justify-center gap-2"
        >
          <MessageCircle className="w-4 h-4" /> WhatsApp
        </a>
      </div>
    </>
  );
}
