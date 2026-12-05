import Link from 'next/link';
import Img from '@/components/Img';
import { MessageCircle } from 'lucide-react';
import { productPath, rupees, type Item } from '@/lib/catalog';
import { waLink } from '@/lib/site';

export default function ProductCard({ p }: { p: Item }) {
  const href = productPath(p);
  const off = p.price && p.mrp ? Math.round((1 - p.price / p.mrp) * 100) : 0;
  return (
    <li className="group relative flex flex-col rounded-2xl bg-white border border-surface-line overflow-hidden hover:shadow-lg hover:border-primary/40 transition-all">
      <Link href={href} prefetch={false} className="relative block aspect-square bg-white p-5" tabIndex={-1} aria-hidden>
        {p.image ? (
          <Img
            src={p.image}
            alt=""
            loading="lazy"
            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <span className="w-full h-full flex items-center justify-center text-4xl font-extrabold text-surface-line">
            {p.brand.slice(0, 2) || 'RC'}
          </span>
        )}
        <span className="absolute top-3 left-3 flex flex-col gap-1">
          {p.refurbished && (
            <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[11px] font-bold">Refurbished</span>
          )}
          {off >= 5 && (
            <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[11px] font-bold">{off}% off</span>
          )}
        </span>
      </Link>
      <div className="flex flex-col flex-1 gap-2 p-4 border-t border-surface-line">
        {p.brand && <span className="text-[11px] font-bold uppercase tracking-wider text-muted">{p.brand}</span>}
        <Link href={href} prefetch={false} className="text-sm font-semibold text-ink leading-snug line-clamp-3 sm:line-clamp-2 hover:text-primary">
          {p.title}
        </Link>
        <div className="mt-auto pt-2">
          {p.price ? (
            <p className="flex items-baseline gap-2">
              <span className="text-lg font-extrabold text-ink">{rupees(p.price)}</span>
              {p.mrp && <span className="text-xs text-muted line-through">{rupees(p.mrp)}</span>}
            </p>
          ) : (
            <p className="text-sm font-semibold text-muted">Price on request</p>
          )}
        </div>
        <div className="flex gap-2">
          <Link
            href={`${href}#quote`}
            prefetch={false}
            aria-label={`Ask price for ${p.title}`}
            className="flex-1 text-center px-3 py-2 rounded-lg bg-primary text-white text-xs font-bold hover:bg-primary-dark transition-colors"
          >
            {p.price ? (
              <>
                <span className="sm:hidden">Get Price</span>
                <span className="hidden sm:inline">Get Best Price</span>
              </>
            ) : (
              'Ask Price'
            )}
          </Link>
          <a
            href={waLink(`Hello Rapid Corp, please share the price of ${p.title}.`)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`WhatsApp us about ${p.title}`}
            className="px-3 py-2 rounded-lg border border-surface-line text-emerald-600 hover:bg-emerald-50 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
          </a>
        </div>
      </div>
    </li>
  );
}
