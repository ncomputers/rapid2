import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import { getCatalog } from '@/lib/catalog';
import { sectionFor } from '@/lib/sections';

const SHOWN = 12;

// Products for a service page, from the given catalogue categories.
export default async function ProductGrid({ categories }: { categories: string[] }) {
  const items = (await getCatalog()).filter((p) => categories.includes(p.category));
  const first = categories[0];

  return (
    <div className="space-y-6">
      <ul className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {items.slice(0, SHOWN).map((p) => (
          <ProductCard key={p.slug} p={p} />
        ))}
      </ul>
      {items.length > SHOWN && (
        <Link
          href={`/products/${sectionFor(first)}/${first}`}
          className="inline-block text-primary font-semibold hover:underline"
        >
          See all {items.length} products →
        </Link>
      )}
    </div>
  );
}
