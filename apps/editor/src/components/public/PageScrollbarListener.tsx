// @ts-nocheck
'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Global Page Scrollbar Indicator & Listener
 *
 * Provides a short, sleek, rounded visual scrollbar thumb
 * flush against the extreme right edge of the viewport.
 *
 * - Thumb Length: ~80–100px on mobile, ~90–130px on desktop
 * - Width: 3px on mobile, 4px on desktop/tablet
 * - Position: Flush right (0 margin, 0 padding, 0 gap)
 * - Behavior: Appears immediately on scroll, auto-hides after ~2.5s of inactivity
 * - Pure Overlay: Zero layout shift, native scrolling remains 100% intact
 */
export default function PageScrollbarListener() {
  const [isVisible, setIsVisible] = useState(false);
  const [thumbHeight, setThumbHeight] = useState(42);
  const [thumbTop, setThumbTop] = useState(0);
  const [isScrollable, setIsScrollable] = useState(false);

  const scrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const HIDE_DELAY_MS = 2500; // 2.5 seconds

  const updateScrollbar = useCallback(() => {
    if (typeof window === 'undefined') return;

    const viewportHeight = window.innerHeight;
    const scrollHeight = Math.max(
      document.documentElement.scrollHeight,
      document.body.scrollHeight,
      viewportHeight
    );
    const maxScroll = scrollHeight - viewportHeight;

    if (maxScroll <= 5) {
      setIsScrollable(false);
      return;
    }

    setIsScrollable(true);

    const isMobile = window.innerWidth <= 640;
    // Calculate proportional height, clamped to a short, compact thumb (~36-45px on mobile, ~48-60px on desktop)
    let calculatedHeight: number;
    if (isMobile) {
      calculatedHeight = Math.max(36, Math.min(46, Math.round((viewportHeight / scrollHeight) * viewportHeight)));
    } else {
      calculatedHeight = Math.max(48, Math.min(64, Math.round((viewportHeight / scrollHeight) * viewportHeight)));
    }

    const currentScrollY = Math.max(0, window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0);
    const scrollRatio = Math.min(1, Math.max(0, currentScrollY / maxScroll));
    const availableTrack = viewportHeight - calculatedHeight;
    const top = scrollRatio * availableTrack;

    setThumbHeight(calculatedHeight);
    setThumbTop(top);
  }, []);

  useEffect(() => {
    updateScrollbar();

    const onScroll = () => {
      // Show scrollbar immediately
      setIsVisible(true);
      document.documentElement.classList.add('is-scrolling');
      if (document.body) {
        document.body.classList.add('is-scrolling');
      }

      // Schedule high-performance position update
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
      }
      rafIdRef.current = requestAnimationFrame(() => {
        updateScrollbar();
      });

      // Reset auto-hide timer
      if (scrollTimerRef.current) {
        clearTimeout(scrollTimerRef.current);
      }

      scrollTimerRef.current = setTimeout(() => {
        setIsVisible(false);
        document.documentElement.classList.remove('is-scrolling');
        if (document.body) {
          document.body.classList.remove('is-scrolling');
        }
        scrollTimerRef.current = null;
      }, HIDE_DELAY_MS);
    };

    const onResize = () => {
      updateScrollbar();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    // Observe document height changes (e.g. dynamic content loading, accordions)
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && document.body) {
      resizeObserver = new ResizeObserver(() => {
        updateScrollbar();
      });
      resizeObserver.observe(document.body);
    }

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      if (scrollTimerRef.current) {
        clearTimeout(scrollTimerRef.current);
      }
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
      }
      document.documentElement.classList.remove('is-scrolling');
      if (document.body) {
        document.body.classList.remove('is-scrolling');
      }
    };
  }, [updateScrollbar]);

  if (!isScrollable) {
    return null;
  }

  return (
    <div
      id="page-scrollbar-overlay"
      aria-hidden="true"
      className="fixed top-0 bottom-0 right-0 z-[99998] pointer-events-none select-none w-[3px] sm:w-[4px]"
    >
      <div
        id="page-scrollbar-thumb"
        style={{
          height: `${thumbHeight}px`,
          transform: `translate3d(0, ${thumbTop}px, 0)`,
        }}
        className={`w-full rounded-full bg-stone-600/75 will-change-transform transition-opacity duration-300 ease-out ${
          isVisible ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
