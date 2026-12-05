import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import { getCatalog } from '@/lib/catalog';
import type { ProductCategory } from '@/lib/products';

const SHOWN = 24;

export default async function ProductGrid({ category }: { category: ProductCategory }) {
  const items = (await getCatalog()).filter((p) => p.group === category);

  return (
    <div className="space-y-6">
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {items.slice(0, SHOWN).map((p) => (
          <ProductCard key={p.slug} p={p} />
        ))}
      </ul>
      {items.length > SHOWN && (
        <Link href={`/products/category/${category}`} className="inline-block text-primary font-semibold hover:underline">
          See all {items.length} products →
        </Link>
      )}
      <p className="text-xs text-muted">
        Brand and product names belong to their respective owners. Images are for reference.
        Availability and specifications are confirmed in your quotation.
      </p>
    </div>
  );
}
