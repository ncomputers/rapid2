'use client';

import { useState, type ImgHTMLAttributes } from 'react';

// Plain <img> that hides itself if the remote image fails to load.
export default function Img(props: ImgHTMLAttributes<HTMLImageElement>) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
  return <img {...props} onError={() => setFailed(true)} />;
}
