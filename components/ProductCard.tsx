import Link from 'next/link';
import type { Item } from '@/lib/catalog';
import { categories } from '@/lib/products';

export default function ProductCard({ p }: { p: Item }) {
  const service = categories.find((c) => c.id === p.group)!.service;
  return (
    <li className="p-4 rounded-xl bg-white border border-surface-line flex flex-col gap-3 hover:border-primary transition-colors">
      {p.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={p.image} alt={p.title} loading="lazy" className="w-full h-36 object-contain" />
      )}
      <Link href={`/products/${p.slug}`} prefetch={false} className="font-semibold text-ink text-sm hover:text-primary">
        {p.title}
      </Link>
      {p.specs && <p className="text-xs text-muted line-clamp-2">{p.specs}</p>}
      <div className="mt-auto flex items-center justify-between gap-2">
        {p.refurbished ? (
          <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-xs font-semibold">Refurbished</span>
        ) : (
          <span />
        )}
        <Link
          href={`/contact?service=${service}&product=${encodeURIComponent(p.title)}`}
          rel="nofollow"
          prefetch={false}
          aria-label={`Ask price for ${p.title}`}
          className="text-xs font-bold text-primary whitespace-nowrap"
        >
          Ask Price
        </Link>
      </div>
    </li>
  );
}
