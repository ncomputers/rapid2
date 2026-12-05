import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { MessageCircle, Phone } from 'lucide-react';
import Breadcrumbs from '@/components/Breadcrumbs';
import JsonLd from '@/components/seo/JsonLd';
import QuoteForm from '@/components/QuoteForm';
import { getCatalog, getItem } from '@/lib/catalog';
import { buyingNotes, categories, type ProductCategory } from '@/lib/products';
import oldProducts from '@/lib/old-products.json';
import { SITE_URL } from '@/lib/site';

// Pages are built on first visit and refreshed hourly from the catalogue.
export const revalidate = 3600;
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

const short = (t: string) => (t.length > 70 ? `${t.slice(0, 67).trimEnd()}…` : t);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getItem(slug);
  if (!p) return {};
  const title = `${short(p.title)} Price in Udaipur`;
  const description = `Ask for the ${p.title} price in Udaipur. ${p.specs ?? ''} Supply, delivery and support from Rapid Corp.`
    .replace(/\s+/g, ' ')
    .slice(0, 300);
  const url = `${SITE_URL}/products/${slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, images: [p.image ?? '/og-image.png'] },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const p = await getItem(slug);
  if (!p) {
    const oldGroup = (oldProducts as Record<string, string>)[slug];
    if (oldGroup) permanentRedirect(`/products/category/${oldGroup}`);
    notFound();
  }
  const category = categories.find((c) => c.id === p.group)!;
  const catalog = await getCatalog();
  const others = catalog.filter((x) => x.group === p.group && x.slug !== p.slug);
  const related = [
    ...others.filter((x) => p.dbCategory && x.dbCategory === p.dbCategory && x.brand === p.brand),
    ...others.filter((x) => p.dbCategory && x.dbCategory === p.dbCategory && x.brand !== p.brand),
    ...others.filter((x) => x.dbCategory !== p.dbCategory),
  ].slice(0, 9);
  const crumbs = [
    { name: 'Home', item: SITE_URL },
    { name: 'Products', item: `${SITE_URL}/products` },
    { name: category.title, item: `${SITE_URL}/products/category/${category.id}` },
    { name: p.title, item: `${SITE_URL}/products/${slug}` },
  ];
  const ask = (model: string) =>
    `https://wa.me/919828519299?text=${encodeURIComponent(`Hello Rapid Corp, please share the price of ${model}.`)}`;

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, ...c })),
        }}
      />
      <Breadcrumbs
        items={[
          { label: 'Products', href: '/products' },
          { label: category.title, href: `/products/category/${category.id}` },
          { label: p.title },
        ]}
      />
      <section className="py-10 sm:py-14 bg-white border-b border-surface-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-8 min-w-0">
            <div className="space-y-4">
              <p className="text-sm font-semibold text-primary">
                {p.brand ? `${p.brand} · ` : ''}
                {category.title}
                {p.refurbished && (
                  <span className="ml-2 px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-xs">Refurbished</span>
                )}
              </p>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-ink tracking-tight break-words">
                {p.title} Price in Udaipur
              </h1>
              <p className="text-base sm:text-lg text-muted leading-relaxed">
                Rapid Corp supplies the {p.title} to offices, shops, schools and hotels in Udaipur and across Rajasthan.
                Ask for today&apos;s price and we will send a quotation, with delivery and installation if you need it.
              </p>
            </div>
            {p.images.length > 0 && (
              <div className="space-y-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.images[0]}
                  alt={p.title}
                  className="w-full max-w-lg h-72 object-contain"
                  fetchPriority="high"
                />
                {p.images.length > 1 && (
                  <div className="flex flex-wrap gap-2">
                    {p.images.slice(1, 6).map((src) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={src}
                        src={src}
                        alt={p.title}
                        loading="lazy"
                        className="w-20 h-20 object-contain border border-surface-line rounded"
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
            {p.specRows.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-ink mb-3">Key specifications</h2>
                <table className="w-full max-w-xl text-sm">
                  <tbody>
                    {p.specRows.map(([k, v]) => (
                      <tr key={k} className="border-b border-surface-line">
                        <th className="py-2 pr-4 text-left font-semibold text-ink align-top w-40">{k}</th>
                        <td className="py-2 text-muted">{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {p.description ? (
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-ink">About this product</h2>
                <p className="text-muted leading-relaxed whitespace-pre-line">{p.description}</p>
              </div>
            ) : (
              p.specs && <p className="text-muted leading-relaxed">{p.specs}</p>
            )}
            {p.condition.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-ink mb-3">Condition report</h2>
                <ul className="list-disc pl-5 space-y-1 text-muted">
                  {p.condition.map(([k, v]) => (
                    <li key={k}>
                      <span className="font-semibold text-ink">{k}:</span> {v}
                    </li>
                  ))}
                </ul>
                {p.warrantyMonths ? (
                  <p className="text-sm text-muted mt-2">Warranty: {p.warrantyMonths} month(s).</p>
                ) : null}
              </div>
            )}
            <div>
              <h2 className="text-xl font-bold text-ink mb-3">Share this for an accurate price</h2>
              <ul className="list-disc pl-5 space-y-1 text-muted">
                {buyingNotes[p.group].map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-ink">Supply and support</h2>
              <p className="text-muted leading-relaxed">
                We can quote this on its own or with setup and maintenance. If another model suits you better or this
                one is not available, we will suggest an alternative.{' '}
                <Link href={`/services/${category.service}`} className="text-primary font-semibold hover:underline">
                  See our related service
                </Link>
                .
              </p>
            </div>
          </div>
          <div className="space-y-4">
            <QuoteForm model={p.title} />
            <a
              href={ask(p.title)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full px-6 py-3 rounded-lg border border-surface-line text-ink font-semibold text-sm hover:bg-surface-soft transition-colors inline-flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" /> Ask on WhatsApp
            </a>
            <a
              href="tel:+919828519299"
              className="w-full px-6 py-3 rounded-lg border border-surface-line text-ink font-semibold text-sm hover:bg-surface-soft transition-colors inline-flex items-center justify-center gap-2"
            >
              <Phone className="w-4 h-4" /> +91 98285 19299
            </a>
          </div>
        </div>
      </section>
      <section className="py-12 bg-surface-soft">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-extrabold text-ink mb-6">Similar products</h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {related.map((r) => (
              <li key={r.slug}>
                <Link
                  href={`/products/${r.slug}`}
                  prefetch={false}
                  className="block h-full p-5 rounded-xl bg-white border border-surface-line hover:border-primary transition-colors"
                >
                  <span className="block font-bold text-ink">{r.title}</span>
                  {r.specs && <span className="block text-sm text-muted mt-1">{r.specs}</span>}
                </Link>
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted mt-8">
            Brand and product names belong to their respective owners. Images are for reference. Availability and
            specifications are confirmed in your quotation.
          </p>
        </div>
      </section>
    </>
  );
}
