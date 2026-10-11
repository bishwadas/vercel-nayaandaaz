'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Search,
  Menu as MenuIcon,
  X,
  User as UserIcon,
  Shield,
  LogOut,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Calendar,
  Facebook,
  Instagram,
  Youtube,
  Home,
  Star,
  Sparkles,
  Plane,
  Utensils,
  Briefcase,
  Heart,
  Tag,
} from 'lucide-react';
import { Category, MenuItem, SiteSettings } from '@/types';
import { useAuth } from '@/lib/auth-client';
import { getCategoryUrl } from '@/lib/categories';
import { getAppUrl, getDashboardUrl, AppType } from '@/lib/urls';

interface NavbarProps {
  categories: Category[];
  settings: SiteSettings | null;
  primaryMenuItems?: MenuItem[];
}

// Custom SVGs for Pinterest and X (Twitter)
const PinterestIcon = ({ className = 'w-3.5 h-3.5' }: { className?: string }) => (
  <svg className={className} width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 0C5.373 0 0 5.372 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738.098.119.112.224.083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.631-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12 0-6.628-5.373-12-12-12z" />
  </svg>
);

const XIcon = ({ className = 'w-3.5 h-3.5' }: { className?: string }) => (
  <svg className={className} width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

// Map category labels to appropriate Lucide icons
const getCategoryIcon = (label: string) => {
  const norm = label.toLowerCase().trim();
  if (norm.includes('home')) return <Home className="w-4 h-4 shrink-0" />;
  if (norm.includes('entertain') || norm.includes('movie') || norm.includes('film'))
    return <Star className="w-4 h-4 shrink-0" />;
  if (norm.includes('women') || norm.includes('lifestyle'))
    return <UserIcon className="w-4 h-4 shrink-0" />;
  if (norm.includes('style') || norm.includes('fashion'))
    return <Tag className="w-4 h-4 shrink-0" />;
  if (norm.includes('well') || norm.includes('health') || norm.includes('fitness'))
    return <Sparkles className="w-4 h-4 shrink-0" />;
  if (norm.includes('travel') || norm.includes('escape') || norm.includes('tour'))
    return <Plane className="w-4 h-4 shrink-0" />;
  if (norm.includes('food') || norm.includes('wine') || norm.includes('recipe'))
    return <Utensils className="w-4 h-4 shrink-0" />;
  if (norm.includes('career') || norm.includes('finance') || norm.includes('money'))
    return <Briefcase className="w-4 h-4 shrink-0" />;
  if (norm.includes('relation') || norm.includes('love') || norm.includes('couple'))
    return <Heart className="w-4 h-4 shrink-0" />;
  return <Star className="w-4 h-4 shrink-0" />;
};

export const Navbar: React.FC<NavbarProps> = ({
  categories = [],
  settings,
  primaryMenuItems: initialPrimaryItems,
}) => {
  const { currentUser, isAuthenticated, logout, isLoggingOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const getSubdomainUrl = (sub: string) => {
    return getAppUrl(sub as AppType);
  };

  // Scroll visibility state
  const [showHeader, setShowHeader] = useState(true);
  const lastScrollY = useRef(0);

  // Dynamic time string
  const [timeString, setTimeString] = useState('Tue, Aug 18, 2026 | Updated 10:04 PM IST');

  // Menu items state
  const [menuItems, setMenuItems] = useState<MenuItem[]>(initialPrimaryItems || []);

  // UI state
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [desktopDrawerOpen, setDesktopDrawerOpen] = useState(false);
  const [desktopExpandedCategoryId, setDesktopExpandedCategoryId] = useState<string | null>(null);
  const [desktopSearchQuery, setDesktopSearchQuery] = useState('');
  const desktopSearchInputRef = useRef<HTMLInputElement>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCategoryId, setExpandedCategoryId] = useState<string | null>(null);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [avatarImgError, setAvatarImgError] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const [trendingSubcatsMap, setTrendingSubcatsMap] = useState<Record<string, Category[]>>({});
  const searchInputRef = useRef<HTMLInputElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const [headerBottom, setHeaderBottom] = useState<number>(96);

  // Measure exact header bottom position dynamically
  const updateHeaderBottom = useCallback(() => {
    if (headerRef.current) {
      const rect = headerRef.current.getBoundingClientRect();
      if (rect.bottom > 0) {
        setHeaderBottom(Math.round(rect.bottom));
      }
    }
  }, []);

  useEffect(() => {
    updateHeaderBottom();
    window.addEventListener('resize', updateHeaderBottom);
    return () => window.removeEventListener('resize', updateHeaderBottom);
  }, [updateHeaderBottom, mobileDrawerOpen, searchOpen]);

  // Reset avatar image error when currentUser or avatar changes
  useEffect(() => {
    setAvatarImgError(false);
  }, [currentUser?.avatar, currentUser?.id]);

  // Close user dropdown when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent | TouchEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
    };

    if (userDropdownOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
      document.addEventListener('touchstart', handleOutsideClick);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
    };
  }, [userDropdownOpen]);

  // Compute user initial letter (e.g. "Bishwa Das" -> "B")
  const userInitial = React.useMemo(() => {
    if (!currentUser) return 'U';
    const nameStr = currentUser.name || currentUser.username || currentUser.email || 'U';
    const trimmed = String(nameStr).trim();
    return trimmed.charAt(0).toUpperCase() || 'U';
  }, [currentUser]);

  // Fetch top 5 trending subcategories dynamically from DB endpoint
  useEffect(() => {
    let isMounted = true;
    fetch('/api/categories/trending-subcategories')
      .then((res) => res.json())
      .then((data) => {
        if (isMounted && data && typeof data === 'object' && !data.error) {
          setTrendingSubcatsMap(data);
        }
      })
      .catch((err) => {
        console.error('Failed to fetch trending subcategories:', err);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // 1. Dynamic Date/Time Formatter
  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();
      const optionsDate: Intl.DateTimeFormatOptions = {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      };
      const formattedDate = now.toLocaleDateString('en-US', optionsDate);

      const optionsTime: Intl.DateTimeFormatOptions = {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      };
      const formattedTime = now.toLocaleTimeString('en-US', optionsTime);

      setTimeString(`${formattedDate} | Updated ${formattedTime} IST`);
    };

    updateDateTime();
    const timer = setInterval(updateDateTime, 15000);
    return () => clearInterval(timer);
  }, []);

  // 2. Fetch Primary Menu if not provided
  useEffect(() => {
    if (!initialPrimaryItems || initialPrimaryItems.length === 0) {
      let isMounted = true;
      fetch('/api/menus')
        .then((r) => r.json())
        .then((data) => {
          if (isMounted && Array.isArray(data)) {
            const primary = data.find((m: any) => m.location === 'primary');
            if (primary && Array.isArray(primary.items) && primary.items.length > 0) {
              setMenuItems(primary.items);
            }
          }
        })
        .catch(() => {});

      return () => {
        isMounted = false;
      };
    }
  }, []);

  // 3. Scroll Listener for Smooth Hide/Show
  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentY = window.scrollY;
          const prevY = lastScrollY.current;

          if (currentY <= 35) {
            // Near the top: always visible
            setShowHeader(true);
          } else if (currentY > prevY && currentY - prevY > 6) {
            // Scrolling down
            setShowHeader(false);
            setUserDropdownOpen(false);
            setSearchOpen(false);
          } else if (currentY < prevY && prevY - currentY > 6) {
            // Scrolling up
            setShowHeader(true);
          }

          lastScrollY.current = currentY;
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Focus search input when search is opened
  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  // Prevent background body scroll when either mobile or desktop drawer is open
  useEffect(() => {
    if (mobileDrawerOpen || desktopDrawerOpen) {
      document.body.style.overflow = 'hidden';
      updateHeaderBottom();
    } else {
      document.body.style.overflow = '';
      setExpandedCategoryId(null);
      setDesktopExpandedCategoryId(null);
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileDrawerOpen, desktopDrawerOpen, updateHeaderBottom]);

  // Close drawers on route navigation
  useEffect(() => {
    setDesktopDrawerOpen(false);
    setMobileDrawerOpen(false);
    setSearchOpen(false);
    setUserDropdownOpen(false);
  }, [pathname]);

  // Auto-focus desktop search when desktop drawer opens
  useEffect(() => {
    if (desktopDrawerOpen && desktopSearchInputRef.current) {
      const timer = setTimeout(() => {
        desktopSearchInputRef.current?.focus();
      }, 120);
      return () => clearTimeout(timer);
    }
  }, [desktopDrawerOpen]);

  // Close drawers/menus on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (desktopDrawerOpen) setDesktopDrawerOpen(false);
        if (mobileDrawerOpen) setMobileDrawerOpen(false);
        if (searchOpen) setSearchOpen(false);
        if (userDropdownOpen) setUserDropdownOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [desktopDrawerOpen, mobileDrawerOpen, searchOpen, userDropdownOpen]);

  // Handle Search Submission
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    setSearchOpen(false);
    setMobileDrawerOpen(false);
  };

  // Handle Desktop Drawer Search Submission
  const handleDesktopSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!desktopSearchQuery.trim()) return;
    router.push(`/search?q=${encodeURIComponent(desktopSearchQuery.trim())}`);
    setDesktopDrawerOpen(false);
  };

  // Toggle category collapse in drawer - ensures only ONE parent menu can be open at a time
  const toggleCategoryExpand = (catId: string, catSlug?: string) => {
    setExpandedCategoryId((prev) => {
      const isCurrentlyOpen = prev === catId || (Boolean(catSlug) && prev === catSlug);
      return isCurrentlyOpen ? null : catId;
    });
  };

  // Toggle desktop category collapse in desktop drawer
  const toggleDesktopCategoryExpand = (catId: string, catSlug?: string) => {
    setDesktopExpandedCategoryId((prev) => {
      const isCurrentlyOpen = prev === catId || (Boolean(catSlug) && prev === catSlug);
      return isCurrentlyOpen ? null : catId;
    });
  };

  // Fallback nav items if database primary menu has no items yet
  const navLinks =
    menuItems.length > 0
      ? menuItems
      : [
          { id: 'def_home', label: 'Home', url: '/' },
          { id: 'def_food', label: 'Food & Wine', url: '/food-wine', categorySlug: 'food-wine' },
          { id: 'def_ent', label: 'Entertainment', url: '/entertainment', categorySlug: 'entertainment' },
          { id: 'def_well', label: 'Wellness', url: '/wellness', categorySlug: 'wellness' },
          { id: 'def_style', label: 'Style', url: '/style', categorySlug: 'style' },
          { id: 'def_travel', label: 'Travel', url: '/travel', categorySlug: 'travel' },
          { id: 'def_life', label: 'Women Lifestyle', url: '/women-lifestyle', categorySlug: 'women-lifestyle' },
          { id: 'def_career', label: 'Career & Finance', url: '/career-finance', categorySlug: 'career-finance' },
          { id: 'def_rel', label: 'Relationships', url: '/relationships', categorySlug: 'relationship' },
        ];

  const getNavItemUrl = (item: Pick<MenuItem, 'url' | 'categorySlug'> & { label?: string; parentId?: string | null }) => {
    const rawCatSlug = (item.categorySlug || '').toLowerCase().trim();
    const rawUrl = (item.url || '').trim();
    const rawLabel = (item.label || '').toLowerCase().trim();

    // 1. Food & Wine normalization
    if (
      rawCatSlug === 'food' ||
      rawCatSlug === 'food-wine' ||
      rawUrl === '/food' ||
      rawUrl === '/food-wine' ||
      rawLabel.includes('food')
    ) {
      return '/food-wine';
    }

    // 2. Relationships normalization (top-level category)
    if (
      rawCatSlug === 'relationships' ||
      rawCatSlug === 'relationship' ||
      rawUrl === '/relationships' ||
      rawUrl === '/relationship' ||
      rawUrl === '/women-lifestyle/relationship' ||
      rawUrl === '/women-lifestyle/relationships' ||
      rawLabel.includes('relationship')
    ) {
      return '/relationships';
    }

    // 3. Style normalization
    if (
      rawCatSlug === 'style' ||
      rawUrl === '/style' ||
      rawUrl === '/women-lifestyle/style'
    ) {
      return '/style';
    }

    // 4. Wellness normalization
    if (
      rawCatSlug === 'wellness' ||
      rawUrl === '/wellness' ||
      rawUrl === '/women-lifestyle/wellness'
    ) {
      return '/wellness';
    }

    // 5. Dynamic category link lookup using database/constants taxonomy
    const linkedCategory = item.categorySlug
      ? categories.find(
          (category) =>
            category.slug.toLowerCase() === item.categorySlug?.toLowerCase() ||
            category.id === item.categorySlug
        )
      : undefined;

    if (linkedCategory) {
      return getCategoryUrl(linkedCategory, categories);
    }

    return item.url || '/';
  };

  // Group categories for drawer
  const drawerParentCats = React.useMemo(() => {
    const parentsFromDb = categories.filter((c) => !c.parentId);
    if (parentsFromDb.length > 0) {
      return parentsFromDb;
    }
    return [
      { id: 'cat_entertainment', name: 'Entertainment', slug: 'entertainment' },
      { id: 'cat_lifestyle', name: 'Women Lifestyle', slug: 'women-lifestyle' },
      { id: 'cat_style', name: 'Style', slug: 'style' },
      { id: 'cat_wellness', name: 'Wellness', slug: 'wellness' },
      { id: 'cat_travel', name: 'Travel', slug: 'travel' },
      { id: 'cat_food', name: 'Food & Wine', slug: 'food-wine' },
      { id: 'cat_career', name: 'Career & Finance', slug: 'career-finance' },
      { id: 'cat_relationship', name: 'Relationship', slug: 'relationship' },
    ] as Category[];
  }, [categories]);

  return (
    <>
      {/* ============================================================ */}
      {/* 1. TOP TIME BAR - Fixed at top, NEVER hides on scroll        */}
      {/* ============================================================ */}
      <div
        id="top-time-bar"
        className="fixed top-0 left-0 right-0 z-[60] h-8 bg-black text-white border-b border-stone-900 flex items-center justify-between px-3 sm:px-6 select-none"
      >
        <div className="max-w-[1440px] mx-auto w-full flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="text-[11px] sm:text-xs font-medium tracking-tight text-stone-200 flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-pink-500 shrink-0" />
            <span suppressHydrationWarning>{timeString}</span>
          </div>

          {/* Social Media Links */}
          <div className="hidden sm:flex items-center gap-3.5 text-stone-300">
            <a href="#" className="hover:text-pink-500 transition-colors" aria-label="Facebook">
              <Facebook className="w-3.5 h-3.5" />
            </a>
            <a href="#" className="hover:text-pink-500 transition-colors" aria-label="Instagram">
              <Instagram className="w-3.5 h-3.5" />
            </a>
            <a href="#" className="hover:text-pink-500 transition-colors" aria-label="X">
              <XIcon className="w-3.5 h-3.5" />
            </a>
            <a href="#" className="hover:text-pink-500 transition-colors" aria-label="YouTube">
              <Youtube className="w-3.5 h-3.5" />
            </a>
            <a href="#" className="hover:text-pink-500 transition-colors" aria-label="Pinterest">
              <PinterestIcon className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 2. MAIN HEADER + NAVIGATION - Smooth Hide on Scroll Down    */}
      {/* ============================================================ */}
      <header
        id="main-floating-header"
        ref={headerRef}
        className={`fixed left-0 right-0 z-50 top-8 bg-white border-b border-stone-200 transition-transform duration-300 ease-in-out shadow-xs ${
          showHeader || mobileDrawerOpen || desktopDrawerOpen ? 'translate-y-0' : '-translate-y-[calc(100%+32px)]'
        }`}
      >
        {/* Main Header Bar */}
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between relative">
          {/* Left Side: Desktop Menu Button / Mobile Brand */}
          <div className="flex items-center gap-3">
            {/* Desktop [ = Menu ] Outline Pill Button */}
            <button
              id="desktop-menu-toggle-btn"
              onClick={() => setDesktopDrawerOpen((prev) => !prev)}
              className="hidden md:inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-pink-500 hover:border-pink-600 bg-white hover:bg-pink-50 text-pink-600 text-xs sm:text-[13.5px] font-bold tracking-tight transition cursor-pointer active:scale-95 shadow-2xs"
              aria-label={desktopDrawerOpen ? 'Close Navigation Menu' : 'Open Navigation Drawer'}
              aria-expanded={desktopDrawerOpen}
              aria-controls="desktop-navigation-drawer"
            >
              {desktopDrawerOpen ? (
                <>
                  <X className="w-4 h-4 text-pink-600 transition-transform duration-200" strokeWidth={2.5} />
                  <span>Close</span>
                </>
              ) : (
                <>
                  <MenuIcon className="w-4 h-4 text-pink-600 transition-transform duration-200" strokeWidth={2.5} />
                  <span>Menu</span>
                </>
              )}
            </button>

            {/* Mobile Brand (Left on mobile) */}
            <div className="md:hidden flex items-center">
              <a href="/" className="group flex items-center" aria-label="Naya Andaaz Home">
                <img
                  src={settings?.logoMobile || settings?.logoPrimary || settings?.logo || 'https://res.cloudinary.com/adstnwn7/image/upload/v1787678314/Naya_Andaaz_Logo_Header.svg'}
                  alt={settings?.siteTitle || settings?.siteName || 'Naya Andaaz'}
                  width={160}
                  height={36}
                  loading="eager"
                  decoding="async"
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (!target.src.includes('/Naya_Andaaz_Logo_Header.png')) {
                      target.src = '/Naya_Andaaz_Logo_Header.png';
                    }
                  }}
                  className="h-auto max-h-9 w-auto max-w-[160px] object-contain"
                />
              </a>
            </div>
          </div>

          {/* Center: Brand Logo (Desktop Center) */}
          <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 items-center justify-center">
            {pathname === '/' ? (
              <h1 className="m-0 p-0 text-[0px] leading-none inline-flex items-center">
                <span className="sr-only">Naya Andaaz</span>
                <a href="/" className="group flex items-center" id="header-brand-logo" aria-label="Naya Andaaz Home">
                  <img
                    src={settings?.logoPrimary || settings?.logo || 'https://res.cloudinary.com/adstnwn7/image/upload/v1787678314/Naya_Andaaz_Logo_Header.svg'}
                    alt={settings?.siteTitle || settings?.siteName || 'Naya Andaaz'}
                    width={280}
                    height={64}
                    loading="eager"
                    decoding="async"
                    onError={(e) => {
                      const target = e.currentTarget;
                      if (!target.src.includes('/Naya_Andaaz_Logo_Header.png')) {
                        target.src = '/Naya_Andaaz_Logo_Header.png';
                      }
                    }}
                    className="h-auto max-h-12 sm:max-h-14 lg:max-h-16 w-auto max-w-[280px] object-contain hover:opacity-95 transition"
                  />
                </a>
              </h1>
            ) : (
              <a href="/" className="group flex items-center" id="header-brand-logo" aria-label="Naya Andaaz Home">
                <img
                  src={settings?.logoPrimary || settings?.logo || 'https://res.cloudinary.com/adstnwn7/image/upload/v1787678314/Naya_Andaaz_Logo_Header.svg'}
                  alt={settings?.siteTitle || settings?.siteName || 'Naya Andaaz'}
                  width={280}
                  height={64}
                  loading="eager"
                  decoding="async"
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (!target.src.includes('/Naya_Andaaz_Logo_Header.png')) {
                      target.src = '/Naya_Andaaz_Logo_Header.png';
                    }
                  }}
                  className="h-auto max-h-12 sm:max-h-14 lg:max-h-16 w-auto max-w-[280px] object-contain hover:opacity-95 transition"
                />
              </a>
            )}
          </div>

          {/* Right Side: Logged In Avatar / Sign In & Search & Mobile Menu */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* User Auth Controls (Desktop Pill & Mobile Avatar) */}
            <div className="relative" ref={userMenuRef}>
              {isAuthenticated && currentUser ? (
                <>
                  {/* Mobile Avatar Button (Visible only on mobile / md:hidden) */}
                  <button
                    id="mobile-user-avatar-btn"
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="md:hidden w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden flex items-center justify-center cursor-pointer transition active:scale-95 shadow-2xs border border-transparent hover:opacity-95 focus:outline-none select-none"
                    aria-label="User Profile"
                  >
                    {currentUser.avatar && !avatarImgError ? (
                      <img
                        src={currentUser.avatar}
                        alt={currentUser.name || 'User Avatar'}
                        onError={() => setAvatarImgError(true)}
                        className="w-full h-full object-cover rounded-full"
                      />
                    ) : (
                      <div className="w-full h-full rounded-full bg-[#EC008C] text-white font-bold text-base flex items-center justify-center select-none shadow-inner">
                        {userInitial}
                      </div>
                    )}
                  </button>

                  {/* Desktop User Menu Pill (Visible only on desktop / md:inline-flex) */}
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    id="desktop-user-menu-btn"
                    className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-pink-500 hover:border-pink-600 bg-white hover:bg-pink-50 text-pink-600 text-xs sm:text-[13.5px] font-bold tracking-tight transition cursor-pointer active:scale-95 shadow-2xs"
                  >
                    {/* Desktop Avatar Icon / Initial */}
                    <div className="w-6 h-6 rounded-full overflow-hidden flex items-center justify-center shrink-0">
                      {currentUser.avatar && !avatarImgError ? (
                        <img
                          src={currentUser.avatar}
                          alt={currentUser.name || 'Avatar'}
                          onError={() => setAvatarImgError(true)}
                          className="w-full h-full object-cover rounded-full"
                        />
                      ) : (
                        <div className="w-full h-full rounded-full bg-[#EC008C] text-white font-bold text-[11px] flex items-center justify-center">
                          {userInitial}
                        </div>
                      )}
                    </div>
                    <span className="max-w-[120px] truncate font-bold text-pink-600">{currentUser.name}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-pink-600 shrink-0" strokeWidth={2.2} />
                  </button>

                  {/* Shared Profile Dropdown (Mobile + Desktop) */}
                  {userDropdownOpen && (
                    <div
                      id="user-profile-dropdown"
                      className="absolute right-0 mt-2 w-56 bg-white border border-stone-200 rounded-xl shadow-xl py-2 z-50 text-xs text-stone-800 animate-in fade-in zoom-in-95 duration-150"
                    >
                      <div className="px-4 py-2 border-b border-stone-100">
                        <div className="flex items-center gap-2.5 mb-1">
                          <div className="w-7 h-7 rounded-full overflow-hidden shrink-0 flex items-center justify-center">
                            {currentUser.avatar && !avatarImgError ? (
                              <img
                                src={currentUser.avatar}
                                alt={currentUser.name}
                                className="w-full h-full object-cover rounded-full"
                              />
                            ) : (
                              <div className="w-full h-full rounded-full bg-[#EC008C] text-white font-bold text-xs flex items-center justify-center">
                                {userInitial}
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-bold text-stone-950 truncate">{currentUser.name}</p>
                            <p className="text-[11px] text-stone-500 truncate">{currentUser.email}</p>
                          </div>
                        </div>
                        <span className="inline-block font-mono text-[9px] uppercase tracking-wider bg-pink-100 text-pink-800 px-1.5 py-0.5 rounded font-bold">
                          {currentUser.role}
                        </span>
                      </div>

                      {/* Role-Specific Dashboard Links */}
                      {(currentUser.role?.toUpperCase() === 'ADMIN' || currentUser.role?.toUpperCase() === 'SUPERADMIN') && (
                        <Link
                          href={getDashboardUrl('ADMIN')}
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-stone-800 hover:bg-pink-50 hover:text-pink-600 font-semibold"
                        >
                          <Shield className="w-3.5 h-3.5 text-pink-500" />
                          Dashboard
                        </Link>
                      )}

                      {currentUser.role?.toUpperCase() === 'EDITOR' && (
                        <Link
                          href={getDashboardUrl('EDITOR')}
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-stone-800 hover:bg-pink-50 hover:text-pink-600 font-semibold"
                        >
                          <Shield className="w-3.5 h-3.5 text-purple-500" />
                          Dashboard
                        </Link>
                      )}

                      {currentUser.role?.toUpperCase() === 'AUTHOR' && (
                        <Link
                          href={getDashboardUrl('AUTHOR')}
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-stone-800 hover:bg-pink-50 hover:text-pink-600 font-semibold"
                        >
                          <Shield className="w-3.5 h-3.5 text-pink-500" />
                          Dashboard
                        </Link>
                      )}

                      <Link
                        href="/account/profile"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2.5 text-stone-800 hover:bg-pink-50 hover:text-pink-600 font-semibold"
                      >
                        <UserIcon className="w-3.5 h-3.5 text-stone-500" />
                        My Account Profile
                      </Link>

                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          logout('/login');
                        }}
                        disabled={isLoggingOut}
                        className="w-full flex items-center gap-2 px-4 py-2.5 text-rose-600 hover:bg-rose-50 text-left font-semibold cursor-pointer disabled:opacity-50"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        {isLoggingOut ? 'Signing Out...' : 'Sign Out'}
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <>
                  {/* Desktop Sign In Button */}
                  <Link
                    href="/sign-in"
                    id="desktop-signin-btn"
                    className="hidden md:inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 rounded-full border border-pink-500 hover:border-pink-600 bg-white hover:bg-pink-50 text-pink-600 text-xs sm:text-[13.5px] font-bold tracking-tight transition cursor-pointer active:scale-95 shadow-2xs"
                  >
                    <UserIcon className="w-3.5 h-3.5 text-pink-600" strokeWidth={2.2} />
                    <span>Sign In</span>
                  </Link>

                  {/* Mobile Sign In Icon Button */}
                  <Link
                    href="/sign-in"
                    id="mobile-signin-btn"
                    className="md:hidden w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-pink-500 hover:border-pink-600 bg-white hover:bg-pink-50 text-pink-600 flex items-center justify-center transition cursor-pointer active:scale-95 shadow-2xs"
                    aria-label="Sign In"
                  >
                    <UserIcon className="w-4 h-4 text-pink-600" strokeWidth={2.2} />
                  </Link>
                </>
              )}
            </div>

            {/* Search Button (Desktop Pill, Mobile Circular) */}
            <button
              id="desktop-search-toggle-btn"
              onClick={() => setSearchOpen(!searchOpen)}
              className="hidden md:inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 rounded-full border border-pink-500 hover:border-pink-600 bg-white hover:bg-pink-50 text-pink-600 text-xs sm:text-[13.5px] font-bold tracking-tight transition cursor-pointer active:scale-95 shadow-2xs"
              aria-label="Toggle Search"
            >
              <Search className="w-3.5 h-3.5 text-pink-600" strokeWidth={2.2} />
              <span>Search</span>
            </button>

            <button
              id="mobile-search-toggle-btn"
              onClick={() => setSearchOpen(!searchOpen)}
              className="md:hidden w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-pink-500 hover:border-pink-600 bg-white hover:bg-pink-50 text-pink-600 flex items-center justify-center transition cursor-pointer active:scale-95 shadow-2xs"
              aria-label="Toggle Search"
            >
              <Search className="w-4 h-4 text-pink-600" strokeWidth={2.2} />
            </button>

            {/* Mobile Hamburger Menu Toggle */}
            <button
              id="mobile-drawer-toggle-btn"
              onClick={() => setMobileDrawerOpen((prev) => !prev)}
              className="md:hidden w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-pink-500 hover:border-pink-600 bg-white hover:bg-pink-50 text-pink-600 flex items-center justify-center transition cursor-pointer active:scale-95 shadow-2xs"
              aria-label={mobileDrawerOpen ? 'Close Navigation Menu' : 'Open Mobile Menu'}
              aria-expanded={mobileDrawerOpen}
              aria-controls="mobile-navigation-drawer"
            >
              {mobileDrawerOpen ? (
                <X className="w-4 h-4 text-pink-600 transition-transform duration-200" strokeWidth={2.2} />
              ) : (
                <MenuIcon className="w-4 h-4 text-pink-600 transition-transform duration-200" strokeWidth={2.2} />
              )}
            </button>
          </div>
        </div>

        {/* Expandable Inline Search Bar */}
        {searchOpen && (
          <div
            id="inline-search-container"
            className="bg-stone-50 border-t border-stone-200 px-4 py-3 animate-in fade-in slide-in-from-top-2 duration-200"
          >
            <form onSubmit={handleSearchSubmit} className="max-w-3xl mx-auto flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search articles, breaking news, categories..."
                  className="w-full bg-white border border-stone-300 text-stone-900 pl-10 pr-4 py-2 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-pink-600 focus:border-transparent transition shadow-xs"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2 bg-[#db2777] hover:bg-pink-700 text-white font-semibold rounded-full text-xs sm:text-sm transition cursor-pointer shadow-xs"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-2 text-stone-500 hover:text-stone-900 rounded-full transition"
                aria-label="Close search"
              >
                <X className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* ============================================================ */}
        {/* 3. PRIMARY NAVIGATION BAR - Clean & Minimalist Design        */}
        {/* ============================================================ */}
        <nav
          id="primary-category-navbar"
          className={`border-t border-stone-200 border-b border-stone-200 bg-white py-1.5 sm:py-2 transition-all duration-200 ${
            mobileDrawerOpen ? 'hidden md:block' : 'block'
          }`}
          aria-label="Primary Navigation"
        >
          {/* Desktop & Mobile Scrollable View */}
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-start md:justify-center overflow-x-auto no-scrollbar scrollbar-none py-1 gap-1.5 sm:gap-2.5 md:gap-3.5 lg:gap-5 text-stone-900 select-none">
              {navLinks
                .filter((item) => {
                  const isHomePage = pathname === '/';
                  const isHomeItem =
                    item.url === '/' ||
                    item.label.toLowerCase().trim() === 'home' ||
                    item.id === 'def_home';

                  if (isHomePage && isHomeItem) {
                    return false;
                  }
                  return true;
                })
                .map((item) => {
                  const itemUrl = getNavItemUrl(item);
                  const itemCatSlug = (item as any).categorySlug;
                  const isActive =
                    itemUrl === '/'
                      ? pathname === '/'
                      : pathname === itemUrl ||
                        (Boolean(itemCatSlug) && Boolean(pathname?.endsWith(`/${itemCatSlug}`)));

                  const categoryIcon = getCategoryIcon(item.label);

                  return (
                    <a
                      key={item.id || item.url}
                      href={itemUrl}
                      className={`mobile-tablet-nav-link group shrink-0 inline-flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2 py-1 text-[11.5px] sm:text-[12px] md:text-[12.5px] font-bold uppercase tracking-wider whitespace-nowrap transition-colors duration-200 ${
                        isActive ? 'text-[#db2777]' : 'text-black hover:text-[#db2777]'
                      }`}
                    >
                      <span
                        className={`mobile-tablet-nav-icon transition-colors duration-200 ${
                          isActive ? 'text-[#db2777]' : 'text-black group-hover:text-[#db2777]'
                        }`}
                      >
                        {categoryIcon}
                      </span>
                      <span>{item.label}</span>
                    </a>
                  );
                })}
            </div>
          </div>
        </nav>
      </header>

      {/* ============================================================ */}
      {/* 4. CONTENT SPACER - Prevents content jump beneath header    */}
      {/* ============================================================ */}
      <div
        id="navbar-content-spacer"
        className="h-[112px] sm:h-[126px] md:h-[136px] w-full"
        aria-hidden="true"
      />

      {/* ============================================================ */}
      {/* 5. SLIDE-DOWN DRAWER (Opens vertically below the header)     */}
      {/* Mobile Only: preserved 100% untouched for mobile devices     */}
      {/* ============================================================ */}
      <div
        id="mobile-navigation-drawer"
        style={{
          top: `${headerBottom}px`,
          height: `calc(100dvh - ${headerBottom}px)`,
        }}
        className={`fixed left-0 right-0 z-40 overflow-hidden md:hidden transition-[opacity,visibility] duration-300 ease-in-out motion-reduce:transition-none ${
          mobileDrawerOpen ? 'opacity-100 visible pointer-events-auto' : 'opacity-0 invisible pointer-events-none'
        }`}
        aria-hidden={!mobileDrawerOpen}
      >
        {/* Drawer Panel: Slides DOWN vertically from underneath the header */}
        <div
          className={`w-full h-full max-w-full bg-white flex flex-col shadow-2xl transform transition-transform duration-300 ease-out motion-reduce:transition-none ${
            mobileDrawerOpen ? 'translate-y-0' : '-translate-y-full'
          }`}
        >
          {/* Drawer Search */}
          <div className="p-4 border-b border-stone-100 bg-white shrink-0">
                <form onSubmit={handleSearchSubmit} className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search stories & topics..."
                      className="w-full bg-stone-50 border border-stone-200 text-stone-900 pl-9 pr-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-pink-600 focus:bg-white transition"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#db2777] text-white font-semibold rounded-lg text-xs hover:bg-pink-700 transition"
                  >
                    Go
                  </button>
                </form>
              </div>

              {/* Scrollable Navigation List */}
              <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4 space-y-6">
                {/* Primary Menu with Expandable Parent Categories */}
                <div>
                  <h4 className="text-[11px] font-bold uppercase tracking-widest text-[#db2777] mb-3">
                    Primary Menu
                  </h4>
                  <div className="space-y-1">
                    {/* Home Link */}
                    <a
                      href="/"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2.5 text-[13.5px] font-bold uppercase text-stone-900 hover:text-[#db2777] hover:bg-pink-50/50 rounded-lg transition"
                    >
                      <span className="text-[#db2777]">{getCategoryIcon('Home')}</span>
                      <span>HOME</span>
                    </a>

                    {/* Parent Categories with Dynamic Top 5 Trending Subcategories */}
                    {drawerParentCats.map((cat) => {
                      const subcats =
                        trendingSubcatsMap[cat.id] ||
                        trendingSubcatsMap[cat.slug] ||
                        categories.filter((c) => c.parentId === cat.id).slice(0, 5);

                      const top5Subcats = subcats.slice(0, 5);
                      const isExpanded =
                        !!expandedCategoryId &&
                        (expandedCategoryId === cat.id || (Boolean(cat.slug) && expandedCategoryId === cat.slug));
                      const hasSubcats = top5Subcats.length > 0;

                      return (
                        <div
                          key={`drawer-parent-${cat.id || cat.slug}`}
                          className="space-y-0.5 border-b border-stone-100/80 pb-1"
                        >
                          <div
                            onClick={() => {
                              if (hasSubcats) {
                                toggleCategoryExpand(cat.id, cat.slug);
                              } else {
                                window.location.href = getCategoryUrl(cat, categories);
                                setMobileDrawerOpen(false);
                              }
                            }}
                            className={`flex items-center justify-between px-3 py-2.5 rounded-lg transition cursor-pointer select-none ${
                              isExpanded
                                ? 'bg-pink-50/80 text-[#db2777] font-bold'
                                : 'hover:bg-stone-50 text-stone-900 font-bold'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 flex-1 min-w-0">
                              <span className="text-[#db2777] shrink-0">
                                {getCategoryIcon(cat.name)}
                              </span>
                              <a
                                href={getCategoryUrl(cat, categories)}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setMobileDrawerOpen(false);
                                }}
                                className="text-[13.5px] uppercase tracking-wide hover:text-[#db2777] transition truncate"
                              >
                                {cat.name}
                              </a>
                            </div>

                            {hasSubcats && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleCategoryExpand(cat.id, cat.slug);
                                }}
                                className="p-1 rounded-full text-stone-500 hover:text-[#db2777] transition cursor-pointer shrink-0 ml-1"
                                aria-label={`Toggle ${cat.name} subcategories`}
                              >
                                {isExpanded ? (
                                  <ChevronUp className="w-4 h-4 text-[#db2777]" />
                                ) : (
                                  <ChevronDown className="w-4 h-4 text-stone-500" />
                                )}
                              </button>
                            )}
                          </div>

                          {/* Subcategories Dropdown List (Max 5) */}
                          {hasSubcats && isExpanded && (
                            <div className="pl-8 pr-3 py-1.5 space-y-1.5 border-l-2 border-pink-200 ml-4 my-1 animate-in fade-in slide-in-from-top-1 duration-150">
                              {top5Subcats.map((sub) => (
                                <a
                                  key={`drawer-sub-${sub.id || sub.slug}`}
                                  href={getCategoryUrl(sub, categories)}
                                  onClick={() => setMobileDrawerOpen(false)}
                                  className="flex items-center gap-2 py-1 text-xs sm:text-[13px] font-medium text-stone-700 hover:text-[#db2777] transition"
                                >
                                  <span className="text-[#db2777] font-extrabold">•</span>
                                  <span className="truncate">{sub.name}</span>
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Editorial Information / Legal & Static Links */}
                <div>
                  <h4 className="text-xl sm:text-[22px] font-bold leading-none text-stone-900 font-sans tracking-tight">
                    Information
                  </h4>
                  <ul className="mt-6 sm:mt-7 space-y-3.5 sm:space-y-4 text-[14px] sm:text-[15px] leading-tight">
                    <li>
                      <a
                        href="/about-us"
                        onClick={() => setMobileDrawerOpen(false)}
                        className="footer-nav-link text-[#94a3b8] hover:text-[#db2777] focus-visible:text-[#db2777] active:text-[#db2777] hover:underline focus-visible:underline active:underline underline-offset-4 decoration-[#db2777] decoration-1 transition-colors inline-block font-medium"
                      >
                        About Naya Andaaz
                      </a>
                    </li>
                    <li>
                      <a
                        href="/contact-us"
                        onClick={() => setMobileDrawerOpen(false)}
                        className="footer-nav-link text-[#94a3b8] hover:text-[#db2777] focus-visible:text-[#db2777] active:text-[#db2777] hover:underline focus-visible:underline active:underline underline-offset-4 decoration-[#db2777] decoration-1 transition-colors inline-block font-medium"
                      >
                        Contact Editorial Team
                      </a>
                    </li>
                    <li>
                      <a
                        href="/privacy-policy"
                        onClick={() => setMobileDrawerOpen(false)}
                        className="footer-nav-link text-[#94a3b8] hover:text-[#db2777] focus-visible:text-[#db2777] active:text-[#db2777] hover:underline focus-visible:underline active:underline underline-offset-4 decoration-[#db2777] decoration-1 transition-colors inline-block font-medium"
                      >
                        Privacy Policy
                      </a>
                    </li>
                    <li>
                      <a
                        href="/cookie-policy"
                        onClick={() => setMobileDrawerOpen(false)}
                        className="footer-nav-link text-[#94a3b8] hover:text-[#db2777] focus-visible:text-[#db2777] active:text-[#db2777] hover:underline focus-visible:underline active:underline underline-offset-4 decoration-[#db2777] decoration-1 transition-colors inline-block font-medium"
                      >
                        Cookie Policy
                      </a>
                    </li>
                    <li>
                      <a
                        href="/terms-and-conditions"
                        onClick={() => setMobileDrawerOpen(false)}
                        className="footer-nav-link text-[#94a3b8] hover:text-[#db2777] focus-visible:text-[#db2777] active:text-[#db2777] hover:underline focus-visible:underline active:underline underline-offset-4 decoration-[#db2777] decoration-1 transition-colors inline-block font-medium"
                      >
                        Terms of Service
                      </a>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Drawer Footer / Account */}
              <div className="p-5 border-t border-stone-200 bg-stone-50 shrink-0">
                {isAuthenticated && currentUser ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-stone-950">{currentUser.name}</p>
                        <p className="text-stone-500">{currentUser.email}</p>
                      </div>
                      <span className="font-mono text-[9px] uppercase bg-pink-100 text-pink-800 px-2 py-0.5 rounded font-bold">
                        {currentUser.role}
                      </span>
                    </div>

                    {/* Role-Specific Dashboard Link */}
                    {(currentUser.role?.toUpperCase() === 'ADMIN' || currentUser.role?.toUpperCase() === 'SUPERADMIN') && (
                      <Link
                        href={getDashboardUrl('ADMIN')}
                        onClick={() => setMobileDrawerOpen(false)}
                        className="w-full flex items-center justify-center gap-2 py-2.5 bg-pink-600 hover:bg-pink-700 text-white font-bold rounded-lg text-xs transition shadow-xs"
                      >
                        <Shield className="w-3.5 h-3.5" />
                        Dashboard
                      </Link>
                    )}

                    {currentUser.role?.toUpperCase() === 'EDITOR' && (
                      <Link
                        href={getDashboardUrl('EDITOR')}
                        onClick={() => setMobileDrawerOpen(false)}
                        className="w-full flex items-center justify-center gap-2 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-lg text-xs transition shadow-xs"
                      >
                        <Shield className="w-3.5 h-3.5" />
                        Dashboard
                      </Link>
                    )}

                    {currentUser.role?.toUpperCase() === 'AUTHOR' && (
                      <Link
                        href={getDashboardUrl('AUTHOR')}
                        onClick={() => setMobileDrawerOpen(false)}
                        className="w-full flex items-center justify-center gap-2 py-2.5 bg-pink-600 hover:bg-pink-700 text-white font-bold rounded-lg text-xs transition shadow-xs"
                      >
                        <Shield className="w-3.5 h-3.5" />
                        Dashboard
                      </Link>
                    )}

                    <Link
                      href="/account/profile"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="w-full flex items-center justify-center gap-2 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold rounded-lg text-xs transition"
                    >
                      <UserIcon className="w-3.5 h-3.5 text-stone-600" />
                      My Account Profile
                    </Link>

                    <button
                      onClick={() => {
                        setMobileDrawerOpen(false);
                        logout('/login');
                      }}
                      disabled={isLoggingOut}
                      className="w-full flex items-center justify-center gap-2 py-2 bg-stone-200 hover:bg-stone-300 text-stone-800 font-semibold rounded-lg text-xs transition cursor-pointer disabled:opacity-50"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      {isLoggingOut ? 'Signing Out...' : 'Sign Out'}
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    <Link
                      href="/sign-in"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="text-center py-2.5 border border-pink-500 text-pink-600 hover:bg-pink-50 font-semibold rounded-lg text-xs transition shadow-2xs"
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/sign-up"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="text-center py-2.5 bg-[#db2777] hover:bg-pink-700 text-white font-semibold rounded-lg text-xs transition shadow-2xs"
                    >
                      Sign Up
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>

      {/* ============================================================ */}
      {/* 6. DESKTOP NAVIGATION DRAWER (Left Slide-Out, width ~480px)  */}
      {/* Active ONLY on desktop screens (hidden md:block)            */}
      {/* ============================================================ */}
      <div
        id="desktop-navigation-drawer-container"
        className="hidden md:block"
        aria-hidden={!desktopDrawerOpen}
      >
        {/* Dark Semi-Transparent Backdrop Overlay (covers screen + top bar with tint) */}
        <div
          id="desktop-drawer-backdrop-overlay"
          onClick={() => setDesktopDrawerOpen(false)}
          className={`fixed inset-0 z-[65] bg-black/60 backdrop-blur-[1px] transition-opacity duration-300 ease-in-out cursor-pointer ${
            desktopDrawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
          aria-label="Close navigation drawer"
        />

        {/* Left Side Slide-out Drawer Panel */}
        <aside
          id="desktop-navigation-drawer"
          className={`fixed top-0 bottom-0 left-0 z-[70] w-[480px] max-w-[90vw] h-screen h-dvh bg-white shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out ${
            desktopDrawerOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
          role="dialog"
          aria-modal="true"
          aria-label="Desktop Navigation Menu"
        >
          {/* Top Bar: Website Logo on left + Close (X) button on right */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100 shrink-0 bg-white">
            <a
              href="/"
              onClick={() => setDesktopDrawerOpen(false)}
              className="group flex items-center"
              aria-label="Naya Andaaz Home"
            >
              <img
                src={settings?.logoPrimary || settings?.logo || 'https://res.cloudinary.com/adstnwn7/image/upload/v1787678314/Naya_Andaaz_Logo_Header.svg'}
                alt={settings?.siteTitle || settings?.siteName || 'Naya Andaaz'}
                width={200}
                height={48}
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.src.includes('/Naya_Andaaz_Logo_Header.png')) {
                    target.src = '/Naya_Andaaz_Logo_Header.png';
                  }
                }}
                className="h-9 w-auto object-contain hover:opacity-95 transition"
              />
            </a>

            <button
              type="button"
              onClick={() => setDesktopDrawerOpen(false)}
              className="p-1.5 text-stone-500 hover:text-stone-900 rounded-lg hover:bg-stone-100 transition cursor-pointer"
              aria-label="Close navigation drawer"
            >
              <X className="w-5 h-5 text-stone-700" strokeWidth={2.2} />
            </button>
          </div>

          {/* Search Box with Search input + 'Go' Button */}
          <div className="px-6 py-3.5 border-b border-stone-100 shrink-0 bg-white">
            <form onSubmit={handleDesktopSearchSubmit} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                <input
                  ref={desktopSearchInputRef}
                  type="text"
                  value={desktopSearchQuery}
                  onChange={(e) => setDesktopSearchQuery(e.target.value)}
                  placeholder="Search stories & topics..."
                  className="w-full bg-stone-50 border border-stone-200 text-stone-900 pl-9 pr-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-pink-600 focus:bg-white transition"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-[#db2777] text-white font-semibold rounded-lg text-xs hover:bg-pink-700 transition cursor-pointer shrink-0"
              >
                Go
              </button>
            </form>
          </div>

          {/* Scrollable Navigation List (independently scrollable) */}
          <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-4 space-y-6">
            {/* Primary Menu */}
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-widest text-[#db2777] mb-3">
                PRIMARY MENU
              </h4>
              <div className="space-y-1">
                {/* Home Link */}
                <a
                  href="/"
                  onClick={() => setDesktopDrawerOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 text-[13.5px] font-bold uppercase text-stone-900 hover:text-[#db2777] hover:bg-pink-50/50 rounded-lg transition"
                >
                  <span className="text-[#db2777]">{getCategoryIcon('Home')}</span>
                  <span>HOME</span>
                </a>

                {/* Categories */}
                {drawerParentCats.map((cat) => {
                  const subcats =
                    trendingSubcatsMap[cat.id] ||
                    trendingSubcatsMap[cat.slug] ||
                    categories.filter((c) => c.parentId === cat.id).slice(0, 5);

                  const top5Subcats = subcats.slice(0, 5);
                  const isExpanded =
                    !!desktopExpandedCategoryId &&
                    (desktopExpandedCategoryId === cat.id || (Boolean(cat.slug) && desktopExpandedCategoryId === cat.slug));
                  const hasSubcats = top5Subcats.length > 0;

                  return (
                    <div
                      key={`desktop-drawer-parent-${cat.id || cat.slug}`}
                      className="space-y-0.5 border-b border-stone-100/80 pb-1"
                    >
                      <div
                        onClick={() => {
                          if (hasSubcats) {
                            toggleDesktopCategoryExpand(cat.id, cat.slug);
                          } else {
                            window.location.href = getCategoryUrl(cat, categories);
                            setDesktopDrawerOpen(false);
                          }
                        }}
                        className={`flex items-center justify-between px-3 py-2.5 rounded-lg transition cursor-pointer select-none ${
                          isExpanded
                            ? 'bg-pink-50/80 text-[#db2777] font-bold'
                            : 'hover:bg-stone-50 text-stone-900 font-bold'
                        }`}
                      >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <span className="text-[#db2777] shrink-0">
                            {getCategoryIcon(cat.name)}
                          </span>
                          <a
                            href={getCategoryUrl(cat, categories)}
                            onClick={(e) => {
                              e.stopPropagation();
                              setDesktopDrawerOpen(false);
                            }}
                            className="text-[13.5px] uppercase tracking-wide hover:text-[#db2777] transition truncate"
                          >
                            {cat.name}
                          </a>
                        </div>

                        {hasSubcats && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleDesktopCategoryExpand(cat.id, cat.slug);
                            }}
                            className="p-1 rounded-full text-stone-500 hover:text-[#db2777] transition cursor-pointer shrink-0 ml-1"
                            aria-label={`Toggle ${cat.name} subcategories`}
                          >
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4 text-[#db2777]" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-stone-500" />
                            )}
                          </button>
                        )}
                      </div>

                      {/* Subcategories Dropdown List */}
                      {hasSubcats && isExpanded && (
                        <div className="pl-9 pr-3 py-1.5 space-y-1.5 border-l-2 border-pink-200 ml-4 my-1 animate-in fade-in slide-in-from-top-1 duration-150">
                          {top5Subcats.map((sub) => (
                            <a
                              key={`desktop-drawer-sub-${sub.id || sub.slug}`}
                              href={getCategoryUrl(sub, categories)}
                              onClick={() => setDesktopDrawerOpen(false)}
                              className="flex items-center gap-2 py-1 text-xs sm:text-[13px] font-medium text-stone-700 hover:text-[#db2777] transition"
                            >
                              <span className="text-[#db2777] font-extrabold">•</span>
                              <span className="truncate">{sub.name}</span>
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Editorial Information */}
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-widest text-stone-400 mb-2">
                INFORMATION
              </h4>
              <div className="space-y-1 text-sm text-stone-600">
                <a
                  href="/about-us"
                  onClick={() => setDesktopDrawerOpen(false)}
                  className="block py-1 hover:text-stone-950 transition"
                >
                  About Naya Andaaz
                </a>
                <a
                  href="/contact-us"
                  onClick={() => setDesktopDrawerOpen(false)}
                  className="block py-1 hover:text-stone-950 transition"
                >
                  Contact Editorial Team
                </a>
                <a
                  href="/privacy-policy"
                  onClick={() => setDesktopDrawerOpen(false)}
                  className="block py-1 hover:text-stone-950 transition"
                >
                  Privacy Policy
                </a>
                <a
                  href="/cookie-policy"
                  onClick={() => setDesktopDrawerOpen(false)}
                  className="block py-1 hover:text-stone-950 transition"
                >
                  Cookie Policy
                </a>
                <a
                  href="/terms-and-conditions"
                  onClick={() => setDesktopDrawerOpen(false)}
                  className="block py-1 hover:text-stone-950 transition"
                >
                  Terms of Service
                </a>
              </div>
            </div>
          </div>

          {/* Bottom Fixed Auth Buttons / Profile */}
          <div className="p-5 border-t border-stone-200 bg-white shrink-0">
            {isAuthenticated && currentUser ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-stone-950">{currentUser.name}</p>
                    <p className="text-stone-500">{currentUser.email}</p>
                  </div>
                  <span className="font-mono text-[9px] uppercase bg-pink-100 text-pink-800 px-2 py-0.5 rounded font-bold">
                    {currentUser.role}
                  </span>
                </div>

                {(currentUser.role?.toUpperCase() === 'ADMIN' || currentUser.role?.toUpperCase() === 'SUPERADMIN') && (
                  <Link
                    href={getDashboardUrl('ADMIN')}
                    onClick={() => setDesktopDrawerOpen(false)}
                    className="w-full flex items-center justify-center gap-2 py-2.5 bg-pink-600 hover:bg-pink-700 text-white font-bold rounded-lg text-xs transition shadow-xs"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    Dashboard
                  </Link>
                )}

                {currentUser.role?.toUpperCase() === 'EDITOR' && (
                  <Link
                    href={getDashboardUrl('EDITOR')}
                    onClick={() => setDesktopDrawerOpen(false)}
                    className="w-full flex items-center justify-center gap-2 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-lg text-xs transition shadow-xs"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    Dashboard
                  </Link>
                )}

                {currentUser.role?.toUpperCase() === 'AUTHOR' && (
                  <Link
                    href={getDashboardUrl('AUTHOR')}
                    onClick={() => setDesktopDrawerOpen(false)}
                    className="w-full flex items-center justify-center gap-2 py-2.5 bg-pink-600 hover:bg-pink-700 text-white font-bold rounded-lg text-xs transition shadow-xs"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    Dashboard
                  </Link>
                )}

                <Link
                  href="/account/profile"
                  onClick={() => setDesktopDrawerOpen(false)}
                  className="w-full flex items-center justify-center gap-2 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold rounded-lg text-xs transition"
                >
                  <UserIcon className="w-3.5 h-3.5 text-stone-600" />
                  My Account Profile
                </Link>

                <button
                  onClick={() => {
                    setDesktopDrawerOpen(false);
                    logout('/login');
                  }}
                  disabled={isLoggingOut}
                  className="w-full flex items-center justify-center gap-2 py-2 bg-stone-200 hover:bg-stone-300 text-stone-800 font-semibold rounded-lg text-xs transition cursor-pointer disabled:opacity-50"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  {isLoggingOut ? 'Signing Out...' : 'Sign Out'}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/sign-in"
                  onClick={() => setDesktopDrawerOpen(false)}
                  className="text-center py-2.5 border border-pink-500 text-pink-600 hover:bg-pink-50 font-semibold rounded-lg text-sm transition shadow-2xs"
                >
                  Sign In
                </Link>
                <Link
                  href="/sign-up"
                  onClick={() => setDesktopDrawerOpen(false)}
                  className="text-center py-2.5 bg-[#db2777] hover:bg-pink-700 text-white font-semibold rounded-lg text-sm transition shadow-2xs"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </aside>
      </div>
    </>
  );
};
