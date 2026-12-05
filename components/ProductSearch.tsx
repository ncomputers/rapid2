export default function ProductSearch({ q = '' }: { q?: string }) {
  return (
    <form action="/products/search" method="get" role="search" className="flex gap-2 max-w-xl">
      <label htmlFor="product-search" className="sr-only">
        Search products
      </label>
      <input
        id="product-search"
        name="q"
        type="search"
        defaultValue={q}
        placeholder="Brand or model, e.g. FortiGate 60F"
        className="flex-1 min-w-0 px-4 py-3 rounded-lg border border-surface-line focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
      />
      <button type="submit" className="px-5 py-3 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary-dark">
        Search
      </button>
    </form>
  );
}
