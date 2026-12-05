import { products, productSlug, type ProductCategory } from '@/lib/products';

// Live products come from the Rapid IT World Supabase table (read with the public anon key,
// so only rows its RLS policies expose). Hand-listed products fill the categories it lacks.
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const REVALIDATE = 3600;

export interface Item {
  slug: string;
  title: string;
  brand: string;
  group: ProductCategory;
  dbCategory: string | null;
  specs: string | null;
  image: string | null;
  refurbished: boolean;
}

export interface ItemDetail extends Item {
  description: string | null;
  images: string[];
  condition: [string, string][];
  warrantyMonths: number | null;
  partNumber: string | null;
  specRows: [string, string][];
}

const GROUP: Record<string, ProductCategory> = {
  'cctv-camera': 'cctv',
  cctv: 'cctv',
  'security-systems': 'cctv',
  biometric: 'biometric',
  'network-switch': 'switching',
  networking: 'switching',
  'network-accessories': 'switching',
  'lan-cable': 'switching',
  storage: 'server',
  ups: 'power',
  printer: 'printer',
  'printer-ink': 'printer',
  'printer-spare-parts': 'printer',
  barcode: 'printer',
  software: 'software',
  projector: 'conferencing',
  webcam: 'conferencing',
  headphones: 'conferencing',
  speaker: 'conferencing',
  telephone: 'conferencing',
  laptop: 'hardware',
  'new-laptop': 'hardware',
  desktop: 'hardware',
  'new-desktop': 'hardware',
  monitor: 'hardware',
};

function groupOf(category: string, title: string): ProductCategory {
  if (/firewall/i.test(title)) return 'firewall';
  if (/access point|\beap\s?\d|\bap-?\d{3}/i.test(title)) return 'wifi';
  return GROUP[category] ?? 'accessories';
}

type Row = {
  slug: string;
  title: string;
  brand: string | null;
  category: string;
  key_specs: string | null;
  img: string | null;
  condition_report: Record<string, string> | null;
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

const LIST_COLS = 'slug,title,brand,category,key_specs,img:images->0->>url,condition_report';

const fromRow = (r: Row): Item => ({
  slug: r.slug,
  title: r.title,
  brand: r.brand ?? '',
  group: groupOf(r.category, r.title),
  dbCategory: r.category,
  specs: r.key_specs,
  image: r.img,
  refurbished: !!r.condition_report && Object.keys(r.condition_report).length > 0,
});

const staticItems: Item[] = products.map((p) => ({
  slug: productSlug(p.model),
  title: p.model,
  brand: p.brand,
  group: p.category,
  dbCategory: null,
  specs: p.desc,
  image: null,
  refurbished: false,
}));

export async function getCatalog(): Promise<Item[]> {
  const rows: Row[] = [];
  for (let offset = 0; ; offset += 1000) {
    const page = await get<Row[]>(
      `select=${LIST_COLS}&status=eq.live&order=slug&offset=${offset}&limit=1000`,
    );
    rows.push(...page);
    if (page.length < 1000) break;
  }
  // Fail the build rather than publish an empty catalogue.
  if (!rows.length) throw new Error('Supabase returned no live products');
  // Core categories first (the order of GROUP), then accessories; slug order within each.
  const rank = Object.keys(GROUP);
  const pos = (c: string | null) => (c && rank.includes(c) ? rank.indexOf(c) : rank.length);
  const db = rows.map(fromRow).sort((a, b) => pos(a.dbCategory) - pos(b.dbCategory));
  const taken = new Set(db.map((i) => i.slug));
  return [...db, ...staticItems.filter((i) => !taken.has(i.slug))];
}

const label = (k: string) => k.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

export async function getItem(slug: string): Promise<ItemDetail | null> {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  const [r] = await get<(Row & Record<string, unknown>)[]>(
    `select=*,img:images->0->>url&status=eq.live&slug=eq.${slug}&limit=1`,
  );
  if (!r) {
    const s = staticItems.find((i) => i.slug === slug);
    return s
      ? { ...s, description: null, images: [], condition: [], warrantyMonths: null, partNumber: null, specRows: [] }
      : null;
  }
  const specRows: [string, string][] = [];
  const add = (k: string, v: unknown) => v != null && v !== '' && specRows.push([k, String(v)]);
  add('Brand', r.brand);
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
    warrantyMonths: (r.warranty_months as number) ?? null,
    partNumber: (r.part_number as string) ?? null,
    specRows,
  };
}
