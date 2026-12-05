export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://rapidcorp.in'
).replace(/\/+$/, '');

export const PHONE = '+919828519299';
export const waLink = (text: string) => `https://wa.me/919828519299?text=${encodeURIComponent(text)}`;
