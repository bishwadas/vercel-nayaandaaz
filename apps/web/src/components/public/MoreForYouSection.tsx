import React from 'react';
import Link from 'next/link';
import { Post } from '@/types';
import { getOptimizedImageUrl } from '@/lib/images';

interface MoreForYouProps {
  posts: Post[];
  title?: string;
  className?: string;
  isSidebar?: boolean;
}

export function MoreForYouSection({
  posts,
  title = 'MORE FOR YOU',
  className = '',
  isSidebar = false,
}: MoreForYouProps) {
  if (!posts || posts.length === 0) return null;

  return (
    <aside
      id={isSidebar ? 'more-for-you-sidebar' : 'more-for-you-inline'}
      aria-label="Recommended Articles"
      className={
        isSidebar
          ? `bg-[#fdebf4] border border-[#f8c8df]/80 rounded-none p-4 sm:p-5 ${className}`
          : `-mx-4 sm:mx-0 w-auto sm:w-full border-y sm:border border-[#f8c8df]/80 bg-[#fdebf4] px-4 py-4 sm:p-5 rounded-none my-8 ${className}`
      }
    >
      {/* Section Header */}
      <div className="pb-3 border-b border-[#f3c1dc] mb-1">
        <h3 className="text-base sm:text-lg font-extrabold uppercase tracking-wider text-[#e1127a] font-sans leading-none">
          {title}
        </h3>
      </div>

      {/* Recommended Posts List: Image + Title Only */}
      <div className="divide-y divide-[#f3c1dc]">
        {posts.map((item, index) => {
          const href = `/${item.subCategory?.slug || item.category?.slug || 'uncategorized'}/${item.slug}`;
          const fallbackImage =
            'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=400&q=80';
          const rawImageUrl = item.featuredImage || fallbackImage;
          const optimizedThumb = getOptimizedImageUrl(rawImageUrl, 320);

          return (
            <div key={item.id || index} className="py-3.5 first:pt-3.5 last:pb-1">
              <Link
                href={href}
                className="group flex items-center gap-3.5 sm:gap-4 transition-colors duration-150 focus:outline-none focus-visible:ring-1 focus-visible:ring-pink-500 rounded-none"
              >
                {/* Post Image */}
                <div className="w-24 sm:w-28 aspect-[16/10] sm:aspect-[16/9] flex-shrink-0 overflow-hidden bg-stone-200">
                  <img
                    src={optimizedThumb}
                    alt={item.title}
                    width={160}
                    height={100}
                    style={{ aspectRatio: '16 / 10', objectFit: 'cover' }}
                    className="w-full h-full object-cover rounded-none transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                    decoding="async"
                  />
                </div>

                {/* Post Title Only with Underline on Hover/Focus/Active */}
                <div className="flex-1 min-w-0">
                  <h4 className="text-[13px] sm:text-[14px] md:text-[15px] font-bold text-stone-900 leading-snug line-clamp-3 group-hover:underline group-focus:underline group-focus-visible:underline group-focus-within:underline group-active:underline underline-offset-2 transition-all duration-150">
                    {item.title}
                  </h4>
                </div>
              </Link>
            </div>
          );
        })}
      </div>
    </aside>
  );
}

