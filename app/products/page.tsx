import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';
import ProductSearch from '@/components/ProductSearch';
import { getCatalog } from '@/lib/catalog';
import { categories } from '@/lib/products';
import { SITE_URL } from '@/lib/site';

export const revalidate = 3600;

const title = 'Firewall, WiFi, CCTV & IT Products in Udaipur';
const description =
  'Browse thousands of IT products in Udaipur: CCTV, networking, WiFi, biometric machines, laptops, printers, UPS, software, parts and accessories. Ask for a price on any product.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/products` },
  openGraph: { title, description, url: `${SITE_URL}/products`, images: ['/og-image.png'] },
};

export default async function ProductsPage() {
  const catalog = await getCatalog();
  const count = (id: string) => catalog.filter((p) => p.group === id).length;

  return (
    <>
      <Breadcrumbs items={[{ label: 'Products' }]} />
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <h1 className="text-3xl sm:text-5xl font-extrabold text-ink tracking-tight">
            IT &amp; Security Products in Udaipur
          </h1>
          <p className="text-base sm:text-lg text-muted max-w-3xl">
            {catalog.length.toLocaleString('en-IN')} products from Dell, HP, Lenovo, TP-Link, CP Plus, eSSL, Epson, Canon,
            Fortinet, Sophos and more. Pick a product and use Ask Price. We reply with a quotation, including installation
            if you need it. Looking for another model? Ask us.
          </p>
          <ProductSearch />
        </div>
      </section>
      <section className="py-12 bg-surface-soft border-t border-surface-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-ink mb-6">Product categories</h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories
              .filter((c) => count(c.id) > 0)
              .map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/products/category/${c.id}`}
                    className="block h-full p-6 rounded-xl bg-white border border-surface-line hover:border-primary transition-colors"
                  >
                    <span className="block text-lg font-bold text-ink">{c.title}</span>
                    <span className="block text-sm text-muted mt-1">{c.intro}</span>
                    <span className="block text-sm font-semibold text-primary mt-3">{count(c.id)} products →</span>
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      </section>
    </>
  );
}
