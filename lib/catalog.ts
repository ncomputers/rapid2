import { categoryRank, sectionFor } from '@/lib/sections';

// Products come from the Rapid IT World Supabase `products` table, read with the public anon key
// (only rows its RLS policies expose). Cached and refreshed hourly.
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const REVALIDATE = 3600;

export interface Item {
  slug: string;
  title: string;
  brand: string;
  section: string;
  category: string;
  price: number | null;
  mrp: number | null;
  specs: string | null;
  image: string | null;
  refurbished: boolean;
  created: string;
}

export interface ItemDetail extends Item {
  description: string | null;
  images: string[];
  condition: [string, string][];
  warrantyMonths: number | null;
  specRows: [string, string][];
}

export const productPath = (p: Pick<Item, 'section' | 'category' | 'slug'>) =>
  `/products/${p.section}/${p.category}/${p.slug}`;

export const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`;

// Firewalls and access points are filed under broader database categories; give them their own.
function categoryOf(category: string, title: string) {
  if (/firewall/i.test(title)) return 'firewall';
  if (/access point|\beap\s?\d|\bap-?\d{3}/i.test(title)) return 'wifi-access-points';
  return category;
}

type Row = {
  slug: string;
  title: string;
  brand: string | null;
  category: string;
  price: number | null;
  mrp: number | null;
  key_specs: string | null;
  img: string | null;
  condition_report: Record<string, string> | null;
  created_at: string;
};

async function get<T>(query: string): Promise<T> {
  if (!URL || !KEY) throw new Error('NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY must be set');
  const res = await fetch(`${URL}/rest/v1/products?${query}`, {
    headers: { apikey: KEY },
    next: { revalidate: REVALIDATE, tags: ['catalog'] },
  });
  if (!res.ok) throw new Error(`Supabase products ${res.status}: ${await res.text()}`);
  return res.json();
}

const LIST_COLS = 'slug,title,brand,category,price,mrp,key_specs,img:images->0->>url,condition_report,created_at';

function fromRow(r: Row): Item {
  const category = categoryOf(r.category, r.title);
  return {
    slug: r.slug,
    title: r.title,
    brand: r.brand ?? '',
    section: sectionFor(category),
    category,
    price: r.price && r.price > 0 ? r.price : null,
    mrp: r.mrp && r.price && r.mrp > r.price ? r.mrp : null,
    specs: r.key_specs,
    image: r.img,
    refurbished: !!r.condition_report && Object.keys(r.condition_report).length > 0,
    created: r.created_at,
  };
}

export async function getCatalog(): Promise<Item[]> {
  const rows: Row[] = [];
  for (let offset = 0; ; offset += 1000) {
    const page = await get<Row[]>(`select=${LIST_COLS}&status=eq.live&order=slug&offset=${offset}&limit=1000`);
    rows.push(...page);
    if (page.length < 1000) break;
  }
  // Fail the build rather than publish an empty catalogue.
  if (!rows.length) throw new Error('Supabase returned no live products');
  return rows.map(fromRow).sort((a, b) => categoryRank(a.category) - categoryRank(b.category));
}

const label = (k: string) => k.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

export async function getItem(slug: string): Promise<ItemDetail | null> {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  const [r] = await get<(Row & Record<string, unknown>)[]>(
    `select=*,img:images->0->>url&status=eq.live&slug=eq.${slug}&limit=1`,
  );
  if (!r) return null;
  const specRows: [string, string][] = [];
  const add = (k: string, v: unknown) => v != null && v !== '' && v !== false && specRows.push([k, String(v)]);
  add('Brand', r.brand);
  add('Model / part no.', r.part_number);
  add('Series', r.series);
  add('Processor', r.cpu_full);
  add('RAM', r.ram_gb && `${r.ram_gb} GB`);
  add('Storage', r.storage_gb && `${r.storage_gb} GB ${r.storage_type ?? ''}`.trim());
  add('Screen', r.screen_size && `${r.screen_size}"`);
  add('Graphics', r.gpu);
  add('Operating system', r.os);
  add('Battery health', r.battery_health && `${r.battery_health}%`);
  for (const part of (r.key_specs ?? '').split('·')) {
    const [k, ...v] = part.split(':');
    if (v.length) add(k.trim(), v.join(':').trim());
  }
  const images = Array.isArray(r.images)
    ? (r.images as { url?: string }[]).map((i) => i.url).filter((u): u is string => !!u)
    : [];
  return {
    ...fromRow(r),
    description: ((r.description as string) ?? '').replace(/Rapid IT World/g, 'Rapid Corp') || null,
    images,
    condition: Object.entries(r.condition_report ?? {}).map(([k, v]) => [label(k), String(v)]),
    warrantyMonths: (r.warranty_months as number) || null,
    specRows,
  };
}
