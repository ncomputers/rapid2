'use client';

import React, { useState } from 'react';
import { waLink } from '@/lib/site';

const field =
  'w-full px-4 py-3 rounded-lg border border-surface-line bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm';

export default function QuoteForm({ model }: { model: string }) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    // Open WhatsApp first, inside the click, so pop-up blockers allow it.
    // The customer still has to press Send there; the email lead below is the backup.
    window.open(
      waLink(
        `Hello Rapid Corp, please share your best price.\nProduct: ${model}\nQuantity: ${f.get('quantity')}\nName: ${f.get('name')}\nPage: ${window.location.href.split('#')[0]}`,
      ),
      '_blank',
      'noopener',
    );
    setStatus('loading');
    try {
      const res = await fetch('/api/contact', {
        keepalive: true,
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: f.get('name'),
          phone: f.get('phone'),
          service: `Price request: ${model}`,
          message: `Product: ${model}\nQuantity: ${f.get('quantity')}`,
        }),
      });
      setStatus(res.ok ? 'success' : 'error');
      if (res.ok) form.reset();
    } catch {
      setStatus('error');
    }
  };

  return (
    <form onSubmit={submit} className="p-6 rounded-xl bg-surface-soft border border-surface-line space-y-4">
      <h2 className="text-xl font-bold text-ink">Ask Price</h2>
      <div className="space-y-1">
        <label htmlFor="quote-name" className="text-sm font-semibold text-ink">Name</label>
        <input id="quote-name" name="name" required autoComplete="name" className={field} />
      </div>
      <div className="space-y-1">
        <label htmlFor="quote-phone" className="text-sm font-semibold text-ink">Phone</label>
        <input id="quote-phone" name="phone" type="tel" required minLength={10} autoComplete="tel" className={field} />
      </div>
      <div className="space-y-1">
        <label htmlFor="quote-quantity" className="text-sm font-semibold text-ink">Quantity</label>
        <input id="quote-quantity" name="quantity" type="number" min={1} defaultValue={1} className={field} />
      </div>
      <button
        type="submit"
        disabled={status === 'loading'}
        className="w-full px-6 py-3.5 rounded-lg bg-primary text-white font-semibold text-sm hover:bg-primary-dark transition-colors disabled:opacity-50"
      >
        {status === 'loading' ? 'Sending...' : 'Get Price on WhatsApp'}
      </button>
      <p className="text-xs text-muted">Opens WhatsApp with your request ready to send. We also get your details by email.</p>
      <p role="status" className="text-sm">
        {status === 'success' && (
          <span className="text-green-700">
            Thank you. We will contact you with a price. In WhatsApp, press Send to reach us faster.
          </span>
        )}
        {status === 'error' && (
          <span className="text-red-700">
            Could not send the form. Press Send in WhatsApp, or call +91 98285 19299.
          </span>
        )}
      </p>
    </form>
  );
}
