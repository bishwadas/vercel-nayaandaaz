'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface FooterBrandLogoProps {
  src: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
}

export const FooterBrandLogo: React.FC<FooterBrandLogoProps> = ({
  src,
  fallbackSrc = '/Naya_Andaaz_Logo_Header_Footer.png',
  alt,
  className = 'h-auto max-h-12 sm:max-h-14 w-auto max-w-[240px] sm:max-w-[280px] object-contain object-left block',
}) => {
  const [imgSrc, setImgSrc] = useState(src);

  return (
    <Link
      href="/"
      className="inline-block transition-opacity hover:opacity-90"
      aria-label={`${alt} Home`}
    >
      <img
        src={imgSrc}
        alt={alt}
        width={280}
        height={56}
        loading="lazy"
        decoding="async"
        onError={() => {
          if (fallbackSrc && imgSrc !== fallbackSrc) {
            setImgSrc(fallbackSrc);
          }
        }}
        className={className}
      />
    </Link>
  );
};
