'use client';

import React, { useState, useEffect, useTransition, useMemo } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  User as UserIcon,
  Lock,
  Mail,
  Bookmark,
  Clock,
  Camera,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
  Save,
  Trash2,
  MoreVertical,
  ExternalLink,
  Share2,
  ChevronRight,
  Sparkles,
  ArrowRight,
  Film,
  Heart,
  Activity,
  MapPin,
  Utensils,
  TrendingUp,
  HeartHandshake,
  Check,
  Newspaper
} from 'lucide-react';
import { User, Post, Category, SiteSettings } from '@/types';
import { UserNewsletterPreferences } from '@/db/repository';
import { getDashboardUrl, getDashboardLabel } from '@/lib/urls';
import { getPostCategoryUrl, getCategoryUrl } from '@/lib/categories';

export type AccountTabKey =
  | 'profile'
  | 'security-password'
  | 'newsletter'
  | 'saved-articles'
  | 'reading-history';

interface UnifiedAccountClientProps {
  user: User;
  initialNewsletterPreferences: UserNewsletterPreferences;
  initialBookmarks: Post[];
  initialHistory: Array<{ post: Post; readAt: string }>;
  categories?: Category[];
}

export function UnifiedAccountClient({
  user: initialUser,
  initialNewsletterPreferences,
  initialBookmarks,
  initialHistory,
  categories = [],
}: UnifiedAccountClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  // Read active tab from query parameter with fallback to 'profile'
  const rawTab = searchParams.get('tab');
  const activeTab: AccountTabKey = useMemo(() => {
    if (
      rawTab === 'security-password' ||
      rawTab === 'newsletter' ||
      rawTab === 'saved-articles' ||
      rawTab === 'reading-history'
    ) {
      return rawTab;
    }
    return 'profile';
  }, [rawTab]);

  const handleTabChange = (tab: AccountTabKey) => {
    const params = new URLSearchParams(searchParams.toString());
    if (tab === 'profile') {
      params.delete('tab');
    } else {
      params.set('tab', tab);
    }
    const queryStr = params.toString();
    const targetUrl = queryStr ? `/account?${queryStr}` : '/account';

    startTransition(() => {
      router.push(targetUrl, { scroll: false });
    });
  };

  // ----------------------------------------------------
  // 1. PROFILE STATE
  // ----------------------------------------------------
  const [user, setUser] = useState<User>(initialUser);
  const [displayName, setDisplayName] = useState(initialUser.name || '');
  const [avatar, setAvatar] = useState(initialUser.avatar || '');
  const [bio, setBio] = useState(initialUser.bio || '');
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setProfileMessage({ type: 'error', text: 'Image size exceeds 2MB limit.' });
      return;
    }

    setIsUploadingPhoto(true);
    setProfileMessage(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', 'avatars');

      const res = await fetch('/api/media/upload', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        // Fallback to Data URL for instant rendering if media upload is not configured
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            setAvatar(reader.result);
            setIsUploadingPhoto(false);
          }
        };
        reader.readAsDataURL(file);
        return;
      }

      const data = await res.json();
      if (data?.url) {
        setAvatar(data.url);
      }
    } catch (err: any) {
      // Data URL fallback
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setAvatar(reader.result);
        }
        setIsUploadingPhoto(false);
      };
      reader.readAsDataURL(file);
      return;
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      setProfileMessage({ type: 'error', text: 'Display Name is required.' });
      return;
    }

    setIsSavingProfile(true);
    setProfileMessage(null);

    try {
      const res = await fetch(`/api/users/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: displayName.trim(),
          avatar: avatar.trim() || null,
          bio: bio.trim() || null,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to update profile information.');
      }

      const updatedUser = await res.json();
      setUser((prev) => ({ ...prev, ...updatedUser }));
      setProfileMessage({ type: 'success', text: 'Profile information saved successfully!' });
      router.refresh();
    } catch (err: any) {
      setProfileMessage({ type: 'error', text: err.message || 'An error occurred while saving profile.' });
    } finally {
      setIsSavingProfile(false);
    }
  };

  // ----------------------------------------------------
  // 2. SECURITY & PASSWORD STATE
  // ----------------------------------------------------
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword) {
      setPasswordMessage({ type: 'error', text: 'New password is required.' });
      return;
    }
    if (newPassword.length < 6) {
      setPasswordMessage({ type: 'error', text: 'New password must be at least 6 characters long.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMessage({ type: 'error', text: 'New password and confirm password do not match.' });
      return;
    }

    setIsUpdatingPassword(true);
    setPasswordMessage(null);

    try {
      const res = await fetch('/api/account/password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update password.');
      }

      setPasswordMessage({ type: 'success', text: 'Password changed successfully!' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setPasswordMessage({ type: 'error', text: err.message || 'Failed to update password.' });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  // ----------------------------------------------------
  // 3. NEWSLETTER PREFERENCES STATE
  // ----------------------------------------------------
  const [newsletterPrefs, setNewsletterPrefs] = useState<UserNewsletterPreferences>(
    initialNewsletterPreferences
  );
  const [isSavingNewsletter, setIsSavingNewsletter] = useState(false);
  const [newsletterMessage, setNewsletterMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const toggleNewsletterKey = (key: keyof UserNewsletterPreferences) => {
    setNewsletterPrefs((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSaveNewsletter = async () => {
    setIsSavingNewsletter(true);
    setNewsletterMessage(null);

    try {
      const res = await fetch('/api/account/newsletter', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preferences: newsletterPrefs }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save newsletter preferences.');
      }

      setNewsletterMessage({ type: 'success', text: 'Newsletter preferences saved successfully!' });
    } catch (err: any) {
      setNewsletterMessage({ type: 'error', text: err.message || 'Failed to save newsletter preferences.' });
    } finally {
      setIsSavingNewsletter(false);
    }
  };

  // ----------------------------------------------------
  // 4. SAVED ARTICLES STATE
  // ----------------------------------------------------
  const [bookmarks, setBookmarks] = useState<Post[]>(initialBookmarks);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [activeBookmarkActionMenu, setActiveBookmarkActionMenu] = useState<string | null>(null);

  const handleUnsaveArticle = async (postId: string) => {
    setBookmarks((prev) => prev.filter((p) => p.id !== postId));
    try {
      await fetch(`/api/account/bookmarks?postId=${postId}`, {
        method: 'DELETE',
      });
    } catch (e) {
      console.error('Failed to unsave article:', e);
    }
  };

  const bookmarkCategoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: bookmarks.length };
    for (const b of bookmarks) {
      const catSlug = b.subCategory?.slug || b.category?.slug || 'other';
      counts[catSlug] = (counts[catSlug] || 0) + 1;
    }
    return counts;
  }, [bookmarks]);

  const filteredBookmarks = useMemo(() => {
    if (selectedCategoryFilter === 'all') return bookmarks;
    return bookmarks.filter((b) => {
      const slug = b.subCategory?.slug || b.category?.slug;
      return slug === selectedCategoryFilter;
    });
  }, [bookmarks, selectedCategoryFilter]);

  // ----------------------------------------------------
  // 5. READING HISTORY STATE
  // ----------------------------------------------------
  const [history, setHistory] = useState<Array<{ post: Post; readAt: string }>>(initialHistory);
  const [activeHistoryActionMenu, setActiveHistoryActionMenu] = useState<string | null>(null);

  const handleRemoveHistoryItem = async (postId: string) => {
    setHistory((prev) => prev.filter((item) => item.post.id !== postId));
    try {
      await fetch(`/api/account/history?postId=${postId}`, {
        method: 'DELETE',
      });
    } catch (e) {
      console.error('Failed to remove history item:', e);
    }
  };

  const handleClearAllHistory = async () => {
    if (!window.confirm('Are you sure you want to clear your entire reading history?')) {
      return;
    }
    setHistory([]);
    try {
      await fetch('/api/account/history', {
        method: 'DELETE',
      });
    } catch (e) {
      console.error('Failed to clear history:', e);
    }
  };

  const groupedHistory = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const groups: {
      today: Array<{ post: Post; readAt: string }>;
      yesterday: Array<{ post: Post; readAt: string }>;
      earlier: Array<{ post: Post; readAt: string }>;
    } = { today: [], yesterday: [], earlier: [] };

    for (const item of history) {
      const date = new Date(item.readAt);
      if (date >= today) {
        groups.today.push(item);
      } else if (date >= yesterday) {
        groups.yesterday.push(item);
      } else {
        groups.earlier.push(item);
      }
    }

    return groups;
  }, [history]);

  // Format member joined date
  const memberSinceStr = useMemo(() => {
    if (!user.createdAt) return 'Member since 2026';
    const d = new Date(user.createdAt);
    return `Member since ${d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })}`;
  }, [user.createdAt]);

  const isStaff =
    user.role?.toUpperCase() === 'ADMIN' ||
    user.role?.toUpperCase() === 'SUPERADMIN' ||
    user.role?.toUpperCase() === 'EDITOR' ||
    user.role?.toUpperCase() === 'AUTHOR';

  const dashboardUrl = isStaff ? getDashboardUrl(user.role) : null;
  const dashboardLabel = isStaff ? getDashboardLabel(user.role) : '';

  // Helper for article link
  const getArticleHref = (post: Post) => {
    const cat = post.subCategory?.slug || post.category?.slug || 'uncategorized';
    return `/${cat}/${post.slug}`;
  };

  // Helper for date formatting
  const formatArticleDate = (dateStr?: string) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatHistoryTime = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  // Newsletter items specification
  const newsletterOptions = [
    {
      key: 'generalUpdates' as const,
      title: 'General Updates',
      desc: 'Latest news, featured stories and site updates.',
      icon: Newspaper,
    },
    {
      key: 'entertainment' as const,
      title: 'Entertainment',
      desc: 'Movies, TV and celebrity news.',
      icon: Film,
    },
    {
      key: 'womenLifestyle' as const,
      title: 'Women Lifestyle',
      desc: 'Fashion, beauty and lifestyle tips.',
      icon: Heart,
    },
    {
      key: 'healthWellness' as const,
      title: 'Health & Wellness',
      desc: 'Wellness tips and healthy living.',
      icon: Activity,
    },
    {
      key: 'travel' as const,
      title: 'Travel',
      desc: 'Travel guides and destination stories.',
      icon: MapPin,
    },
    {
      key: 'foodWine' as const,
      title: 'Food & Wine',
      desc: 'Recipes, food trends and restaurant guides.',
      icon: Utensils,
    },
    {
      key: 'careerFinance' as const,
      title: 'Career & Finance',
      desc: 'Career advice, finance tips and job updates.',
      icon: TrendingUp,
    },
    {
      key: 'relationships' as const,
      title: 'Relationships',
      desc: 'Relationship advice and family life.',
      icon: HeartHandshake,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Staff Workspace Banner if Privileged Role */}
      {isStaff && dashboardUrl && (
        <div className="bg-gradient-to-r from-stone-900 to-purple-950 text-white rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md border border-stone-800">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-pink-500/20 text-pink-300 border border-pink-500/30">
              <Sparkles className="w-3 h-3" />
              <span>Staff Access</span>
            </div>
            <p className="text-sm font-serif font-bold text-stone-100">
              Signed in with <span className="text-pink-400 capitalize">{user.role?.toLowerCase()}</span> privileges.
            </p>
            <p className="text-xs text-stone-400">
              Access your editorial workstation to create, edit, and publish stories.
            </p>
          </div>

          <Link
            href={dashboardUrl}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#d80064] hover:bg-[#be0058] text-white text-xs font-bold rounded-full shadow-xs transition shrink-0"
          >
            <span>Go to {dashboardLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* Main Account 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ==================================================== */}
        {/* LEFT COLUMN: USER PROFILE & SIDEBAR NAVIGATION       */}
        {/* ==================================================== */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-stone-200/90 rounded-3xl p-6 shadow-xs flex flex-col items-center text-center">
            {/* User Avatar with Badge */}
            <div className="relative mb-3">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-2 border-stone-100 bg-pink-50 shadow-inner flex items-center justify-center">
                {avatar ? (
                  <img
                    src={avatar}
                    alt={user.name || 'User'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-pink-100 text-[#d80064] font-bold text-2xl">
                    {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                )}
              </div>
              <label
                htmlFor="sidebar-avatar-input"
                className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-[#d80064] text-white flex items-center justify-center shadow-md cursor-pointer hover:bg-[#be0058] transition"
                title="Change Avatar"
              >
                <Camera className="w-3.5 h-3.5" />
                <input
                  id="sidebar-avatar-input"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarUpload}
                  disabled={isUploadingPhoto}
                />
              </label>
            </div>

            {/* Name & Role Badge */}
            <h2 className="text-lg font-bold text-stone-900 leading-tight">
              {displayName || user.name || 'User'}
            </h2>
            <div className="mt-1.5 inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#d80064] text-white shadow-2xs capitalize">
              {user.role?.toLowerCase() || 'subscriber'}
            </div>
            <p className="text-xs text-stone-400 mt-1.5 font-medium">{memberSinceStr}</p>
          </div>

          {/* Navigation Menu */}
          <div className="bg-white border border-stone-200/90 rounded-3xl p-3 shadow-xs space-y-1">
            <button
              type="button"
              onClick={() => handleTabChange('profile')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs sm:text-sm font-semibold transition text-left ${
                activeTab === 'profile'
                  ? 'bg-pink-50 text-[#d80064] font-bold'
                  : 'text-stone-700 hover:text-stone-900 hover:bg-stone-50'
              }`}
            >
              <UserIcon
                className={`w-4 h-4 shrink-0 ${
                  activeTab === 'profile' ? 'text-[#d80064]' : 'text-stone-400'
                }`}
              />
              <span>Profile Information</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange('security-password')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs sm:text-sm font-semibold transition text-left ${
                activeTab === 'security-password'
                  ? 'bg-pink-50 text-[#d80064] font-bold'
                  : 'text-stone-700 hover:text-stone-900 hover:bg-stone-50'
              }`}
            >
              <Lock
                className={`w-4 h-4 shrink-0 ${
                  activeTab === 'security-password' ? 'text-[#d80064]' : 'text-stone-400'
                }`}
              />
              <span>Security & Password</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange('newsletter')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs sm:text-sm font-semibold transition text-left ${
                activeTab === 'newsletter'
                  ? 'bg-pink-50 text-[#d80064] font-bold'
                  : 'text-stone-700 hover:text-stone-900 hover:bg-stone-50'
              }`}
            >
              <Mail
                className={`w-4 h-4 shrink-0 ${
                  activeTab === 'newsletter' ? 'text-[#d80064]' : 'text-stone-400'
                }`}
              />
              <span>Newsletter Preferences</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange('saved-articles')}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs sm:text-sm font-semibold transition text-left ${
                activeTab === 'saved-articles'
                  ? 'bg-pink-50 text-[#d80064] font-bold'
                  : 'text-stone-700 hover:text-stone-900 hover:bg-stone-50'
              }`}
            >
              <div className="flex items-center gap-3">
                <Bookmark
                  className={`w-4 h-4 shrink-0 ${
                    activeTab === 'saved-articles' ? 'text-[#d80064]' : 'text-stone-400'
                  }`}
                />
                <span>Saved Articles</span>
              </div>
              {bookmarks.length > 0 && (
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${
                    activeTab === 'saved-articles'
                      ? 'bg-[#d80064] text-white'
                      : 'bg-stone-100 text-stone-600'
                  }`}
                >
                  {bookmarks.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleTabChange('reading-history')}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs sm:text-sm font-semibold transition text-left ${
                activeTab === 'reading-history'
                  ? 'bg-pink-50 text-[#d80064] font-bold'
                  : 'text-stone-700 hover:text-stone-900 hover:bg-stone-50'
              }`}
            >
              <div className="flex items-center gap-3">
                <Clock
                  className={`w-4 h-4 shrink-0 ${
                    activeTab === 'reading-history' ? 'text-[#d80064]' : 'text-stone-400'
                  }`}
                />
                <span>Reading History</span>
              </div>
              {history.length > 0 && (
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${
                    activeTab === 'reading-history'
                      ? 'bg-[#d80064] text-white'
                      : 'bg-stone-100 text-stone-600'
                  }`}
                >
                  {history.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* ==================================================== */}
        {/* RIGHT COLUMN: ACTIVE TAB CONTENT PANES               */}
        {/* ==================================================== */}
        <div className="lg:col-span-8 bg-white border border-stone-200/90 rounded-3xl p-6 sm:p-8 shadow-xs min-h-[500px]">
          {/* TAB 1: PROFILE INFORMATION */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-start gap-4 pb-4 border-b border-stone-100">
                <div className="w-10 h-10 rounded-full bg-pink-100 text-[#d80064] flex items-center justify-center shrink-0 mt-0.5">
                  <UserIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-stone-900">
                    Profile Information
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
                    Update your personal information and how it appears on Naya Andaaz.
                  </p>
                </div>
              </div>

              {/* Status Alert */}
              {profileMessage && (
                <div
                  className={`p-4 rounded-2xl text-xs flex items-center gap-2 ${
                    profileMessage.type === 'success'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border border-rose-200'
                  }`}
                >
                  {profileMessage.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  )}
                  <span>{profileMessage.text}</span>
                </div>
              )}

              <form onSubmit={handleSaveProfile} className="space-y-6">
                {/* 2-Column Name & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-stone-800">
                      Display Name <span className="text-[#d80064]">*</span>
                    </label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      required
                      placeholder="Enter your full name"
                      className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#d80064] focus:bg-white transition"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-stone-800">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={user.email || ''}
                      disabled
                      className="w-full px-3.5 py-2.5 bg-stone-100 border border-stone-200 rounded-xl text-xs sm:text-sm text-stone-500 cursor-not-allowed select-none"
                    />
                    <p className="text-[11px] text-stone-400 flex items-center gap-1">
                      <span>ⓘ</span> Email address cannot be changed.
                    </p>
                  </div>
                </div>

                {/* Avatar Image Section */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-stone-800">
                    Avatar Image
                  </label>
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full overflow-hidden border border-stone-200 bg-stone-50 shrink-0">
                      {avatar ? (
                        <img src={avatar} alt="Avatar" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-pink-100 text-[#d80064] font-bold text-xl">
                          {displayName ? displayName.charAt(0).toUpperCase() : 'U'}
                        </div>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label
                        htmlFor="profile-change-photo"
                        className="inline-flex items-center gap-2 px-4 py-2 border border-pink-300 hover:border-[#d80064] text-[#d80064] hover:bg-pink-50 text-xs font-bold rounded-xl cursor-pointer transition shadow-2xs"
                      >
                        {isUploadingPhoto ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Camera className="w-3.5 h-3.5" />
                        )}
                        <span>Change Photo</span>
                        <input
                          id="profile-change-photo"
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleAvatarUpload}
                          disabled={isUploadingPhoto}
                        />
                      </label>
                      <p className="text-[11px] text-stone-400">JPG, PNG or WebP. Max size 2MB.</p>
                    </div>
                  </div>
                </div>

                {/* About Me / Bio Section */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-stone-800">
                    About Me / Bio
                  </label>
                  <textarea
                    rows={4}
                    maxLength={300}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Tell us a little bit about yourself..."
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#d80064] focus:bg-white transition resize-none"
                  />
                  <div className="text-right text-[11px] text-stone-400 font-mono">
                    {bio.length}/300 characters
                  </div>
                </div>

                {/* Submit Button */}
                <div className="pt-4 border-t border-stone-100 flex items-center justify-end">
                  <button
                    type="submit"
                    disabled={isSavingProfile}
                    className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#d80064] hover:bg-[#be0058] text-white text-xs sm:text-sm font-bold rounded-full shadow-sm transition active:scale-95 disabled:opacity-50 cursor-pointer"
                  >
                    {isSavingProfile ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    <span>Save Changes</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 2: SECURITY & PASSWORD */}
          {activeTab === 'security-password' && (
            <div className="space-y-8">
              {/* Header */}
              <div className="flex items-start gap-4 pb-4 border-b border-stone-100">
                <div className="w-10 h-10 rounded-full bg-pink-100 text-[#d80064] flex items-center justify-center shrink-0 mt-0.5">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-stone-900">
                    Security & Password
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
                    Manage your password and keep your account secure.
                  </p>
                </div>
              </div>

              {/* Status Alert */}
              {passwordMessage && (
                <div
                  className={`p-4 rounded-2xl text-xs flex items-center gap-2 ${
                    passwordMessage.type === 'success'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border border-rose-200'
                  }`}
                >
                  {passwordMessage.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  )}
                  <span>{passwordMessage.text}</span>
                </div>
              )}

              {/* Change Password Form */}
              <form onSubmit={handleUpdatePassword} className="space-y-4 max-w-lg">
                <h4 className="text-xs font-bold text-stone-900 uppercase tracking-wider">
                  Change Password
                </h4>

                {/* Current Password */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-stone-800">
                    Current Password
                  </label>
                  <div className="relative">
                    <input
                      type={showCurrentPass ? 'text' : 'password'}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Enter current password"
                      className="w-full px-3.5 py-2.5 pr-10 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#d80064] focus:bg-white transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPass(!showCurrentPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 transition"
                      tabIndex={-1}
                    >
                      {showCurrentPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* New Password */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-stone-800">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPass ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      placeholder="Enter new password"
                      className="w-full px-3.5 py-2.5 pr-10 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#d80064] focus:bg-white transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPass(!showNewPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 transition"
                      tabIndex={-1}
                    >
                      {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Confirm New Password */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-stone-800">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPass ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      placeholder="Confirm new password"
                      className="w-full px-3.5 py-2.5 pr-10 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#d80064] focus:bg-white transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPass(!showConfirmPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 transition"
                      tabIndex={-1}
                    >
                      {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-end">
                  <button
                    type="submit"
                    disabled={isUpdatingPassword}
                    className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#d80064] hover:bg-[#be0058] text-white text-xs sm:text-sm font-bold rounded-full shadow-sm transition active:scale-95 disabled:opacity-50 cursor-pointer"
                  >
                    {isUpdatingPassword ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Lock className="w-4 h-4" />
                    )}
                    <span>Update Password</span>
                  </button>
                </div>
              </form>

              {/* Account Security Tips Box */}
              <div className="p-5 rounded-2xl bg-stone-50 border border-stone-200/80 flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-pink-100 text-[#d80064] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-stone-900">Account Security</h4>
                  <p className="text-xs text-stone-500">
                    Keep your account safe with these security tips.
                  </p>
                  <ul className="space-y-1.5 text-xs text-stone-600 pt-1">
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Use a strong, unique password</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Do not share your login credentials</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Log out from shared devices</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Keep your email address up to date</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: NEWSLETTER PREFERENCES */}
          {activeTab === 'newsletter' && (
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-start gap-4 pb-4 border-b border-stone-100">
                <div className="w-10 h-10 rounded-full bg-pink-100 text-[#d80064] flex items-center justify-center shrink-0 mt-0.5">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-stone-900">
                    Newsletter Preferences
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
                    Choose what updates and newsletters you want to receive.
                  </p>
                </div>
              </div>

              {/* Status Alert */}
              {newsletterMessage && (
                <div
                  className={`p-4 rounded-2xl text-xs flex items-center gap-2 ${
                    newsletterMessage.type === 'success'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border border-rose-200'
                  }`}
                >
                  {newsletterMessage.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  )}
                  <span>{newsletterMessage.text}</span>
                </div>
              )}

              {/* Preferences List */}
              <div className="divide-y divide-stone-100">
                {newsletterOptions.map((opt) => {
                  const Icon = opt.icon;
                  const isChecked = Boolean(newsletterPrefs[opt.key]);

                  return (
                    <div
                      key={opt.key}
                      className="py-4 flex items-center justify-between gap-4 group"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-9 h-9 rounded-full bg-stone-50 border border-stone-200 flex items-center justify-center text-stone-600 group-hover:text-[#d80064] group-hover:border-pink-200 transition shrink-0">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-xs sm:text-sm font-bold text-stone-900">
                            {opt.title}
                          </div>
                          <div className="text-xs text-stone-500">{opt.desc}</div>
                        </div>
                      </div>

                      {/* iOS-style toggle switch */}
                      <button
                        type="button"
                        onClick={() => toggleNewsletterKey(opt.key)}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                          isChecked ? 'bg-[#d80064]' : 'bg-stone-200'
                        }`}
                        role="switch"
                        aria-checked={isChecked}
                      >
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                            isChecked ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Save Button */}
              <div className="pt-4 border-t border-stone-100 flex items-center justify-end">
                <button
                  type="button"
                  onClick={handleSaveNewsletter}
                  disabled={isSavingNewsletter}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#d80064] hover:bg-[#be0058] text-white text-xs sm:text-sm font-bold rounded-full shadow-sm transition active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  {isSavingNewsletter ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Mail className="w-4 h-4" />
                  )}
                  <span>Save Preferences</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: SAVED ARTICLES */}
          {activeTab === 'saved-articles' && (
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-start gap-4 pb-4 border-b border-stone-100">
                <div className="w-10 h-10 rounded-full bg-pink-100 text-[#d80064] flex items-center justify-center shrink-0 mt-0.5">
                  <Bookmark className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-stone-900">
                    Saved Articles
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
                    Your collection of saved stories. You can read them anytime.
                  </p>
                </div>
              </div>

              {/* Category Filter Chips */}
              {bookmarks.length > 0 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
                  <button
                    type="button"
                    onClick={() => setSelectedCategoryFilter('all')}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                      selectedCategoryFilter === 'all'
                        ? 'bg-[#d80064] text-white'
                        : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                    }`}
                  >
                    All ({bookmarks.length})
                  </button>

                  {categories.map((cat) => {
                    const count = bookmarkCategoryCounts[cat.slug] || 0;
                    if (count === 0) return null;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedCategoryFilter(cat.slug)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                          selectedCategoryFilter === cat.slug
                            ? 'bg-[#d80064] text-white'
                            : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                        }`}
                      >
                        {cat.name} ({count})
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Saved Articles List */}
              {filteredBookmarks.length > 0 ? (
                <div className="space-y-3">
                  {filteredBookmarks.map((post) => {
                    const articleHref = getArticleHref(post);
                    const isMenuOpen = activeBookmarkActionMenu === post.id;

                    return (
                      <div
                        key={post.id}
                        className="p-3 sm:p-4 rounded-2xl border border-stone-200 hover:border-pink-300 transition flex items-center justify-between gap-4 group bg-white hover:bg-stone-50/50"
                      >
                        <Link
                          href={articleHref}
                          className="flex items-center gap-3.5 min-w-0 flex-1"
                        >
                          {/* Thumbnail */}
                          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-stone-100 shrink-0 border border-stone-200">
                            {post.featuredImage ? (
                              <img
                                src={post.featuredImage}
                                alt={post.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-pink-50 text-[#d80064]">
                                <Newspaper className="w-6 h-6" />
                              </div>
                            )}
                          </div>

                          {/* Info */}
                          <div className="min-w-0 space-y-1">
                            <h4 className="text-xs sm:text-sm font-bold text-stone-900 group-hover:text-[#d80064] transition line-clamp-2">
                              {post.title}
                            </h4>
                            <div className="text-[11px] text-stone-500 flex items-center gap-2">
                              <span className="font-semibold text-[#d80064]">
                                {post.subCategory?.name || post.category?.name || 'General'}
                              </span>
                              <span>•</span>
                              <span>{formatArticleDate(post.publishedAt || post.createdAt)}</span>
                            </div>
                          </div>
                        </Link>

                        {/* Actions */}
                        <div className="flex items-center gap-2 shrink-0">
                          {/* Bookmark toggle button */}
                          <button
                            type="button"
                            onClick={() => handleUnsaveArticle(post.id)}
                            className="w-8 h-8 rounded-full bg-pink-50 hover:bg-pink-100 text-[#d80064] flex items-center justify-center transition cursor-pointer"
                            title="Remove from saved articles"
                          >
                            <Bookmark className="w-4 h-4 fill-current" />
                          </button>

                          {/* 3 Dots Menu */}
                          <div className="relative">
                            <button
                              type="button"
                              onClick={() =>
                                setActiveBookmarkActionMenu(isMenuOpen ? null : post.id)
                              }
                              className="w-8 h-8 rounded-full hover:bg-stone-100 text-stone-500 flex items-center justify-center transition cursor-pointer"
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>

                            {isMenuOpen && (
                              <div className="absolute right-0 top-full mt-1 w-44 bg-white border border-stone-200 rounded-xl shadow-lg py-1.5 z-20 text-xs">
                                <Link
                                  href={articleHref}
                                  className="flex items-center gap-2 px-3.5 py-2 hover:bg-stone-50 text-stone-700"
                                  onClick={() => setActiveBookmarkActionMenu(null)}
                                >
                                  <ExternalLink className="w-3.5 h-3.5 text-stone-400" />
                                  <span>Read Article</span>
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => {
                                    handleUnsaveArticle(post.id);
                                    setActiveBookmarkActionMenu(null);
                                  }}
                                  className="w-full flex items-center gap-2 px-3.5 py-2 hover:bg-rose-50 text-rose-600 text-left"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Remove Saved</span>
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
                  <div className="w-14 h-14 rounded-full bg-pink-50 text-[#d80064] flex items-center justify-center">
                    <Bookmark className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-bold text-stone-900">No saved articles yet</h4>
                  <p className="text-xs text-stone-500 max-w-sm">
                    Bookmark articles while reading to build your personal reading list and access them anytime.
                  </p>
                  <Link
                    href="/"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold rounded-full transition mt-2"
                  >
                    <span>Explore Stories</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: READING HISTORY */}
          {activeTab === 'reading-history' && (
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-stone-100">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-pink-100 text-[#d80064] flex items-center justify-center shrink-0 mt-0.5">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-bold text-stone-900">
                      Reading History
                    </h3>
                    <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
                      Articles you've read recently.
                    </p>
                  </div>
                </div>

                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearAllHistory}
                    className="text-xs text-stone-500 hover:text-rose-600 font-semibold transition px-3 py-1.5 rounded-full hover:bg-rose-50 border border-stone-200 hover:border-rose-200 cursor-pointer"
                  >
                    Clear History
                  </button>
                )}
              </div>

              {history.length > 0 ? (
                <div className="space-y-6">
                  {/* Today */}
                  {groupedHistory.today.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold text-stone-900 uppercase tracking-wider">
                        Today
                      </h4>
                      <div className="space-y-2.5">
                        {groupedHistory.today.map((item) => {
                          const articleHref = getArticleHref(item.post);
                          const isMenuOpen = activeHistoryActionMenu === item.post.id;

                          return (
                            <div
                              key={item.post.id}
                              className="p-3 rounded-2xl border border-stone-200 hover:border-pink-300 transition flex items-center justify-between gap-4 group bg-white"
                            >
                              <Link
                                href={articleHref}
                                className="flex items-center gap-3.5 min-w-0 flex-1"
                              >
                                <div className="w-14 h-14 rounded-xl overflow-hidden bg-stone-100 shrink-0 border border-stone-200">
                                  {item.post.featuredImage ? (
                                    <img
                                      src={item.post.featuredImage}
                                      alt={item.post.title}
                                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                    />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center bg-pink-50 text-[#d80064]">
                                      <Newspaper className="w-5 h-5" />
                                    </div>
                                  )}
                                </div>
                                <div className="min-w-0 space-y-0.5">
                                  <h5 className="text-xs sm:text-sm font-bold text-stone-900 group-hover:text-[#d80064] transition line-clamp-1">
                                    {item.post.title}
                                  </h5>
                                  <div className="text-[11px] text-stone-500 flex items-center gap-2">
                                    <span className="font-semibold text-[#d80064]">
                                      {item.post.subCategory?.name ||
                                        item.post.category?.name ||
                                        'Article'}
                                    </span>
                                    <span>•</span>
                                    <span>{formatHistoryTime(item.readAt)}</span>
                                  </div>
                                </div>
                              </Link>

                              {/* Remove action */}
                              <div className="relative shrink-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setActiveHistoryActionMenu(
                                      isMenuOpen ? null : item.post.id
                                    )
                                  }
                                  className="w-8 h-8 rounded-full hover:bg-stone-100 text-stone-400 hover:text-stone-700 flex items-center justify-center transition cursor-pointer"
                                >
                                  <MoreVertical className="w-4 h-4" />
                                </button>

                                {isMenuOpen && (
                                  <div className="absolute right-0 top-full mt-1 w-44 bg-white border border-stone-200 rounded-xl shadow-lg py-1.5 z-20 text-xs">
                                    <Link
                                      href={articleHref}
                                      className="flex items-center gap-2 px-3.5 py-2 hover:bg-stone-50 text-stone-700"
                                      onClick={() => setActiveHistoryActionMenu(null)}
                                    >
                                      <ExternalLink className="w-3.5 h-3.5 text-stone-400" />
                                      <span>Read Again</span>
                                    </Link>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        handleRemoveHistoryItem(item.post.id);
                                        setActiveHistoryActionMenu(null);
                                      }}
                                      className="w-full flex items-center gap-2 px-3.5 py-2 hover:bg-rose-50 text-rose-600 text-left"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                      <span>Remove from History</span>
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Yesterday */}
                  {groupedHistory.yesterday.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold text-stone-900 uppercase tracking-wider">
                        Yesterday
                      </h4>
                      <div className="space-y-2.5">
                        {groupedHistory.yesterday.map((item) => {
                          const articleHref = getArticleHref(item.post);
                          const isMenuOpen = activeHistoryActionMenu === item.post.id;

                          return (
                            <div
                              key={item.post.id}
                              className="p-3 rounded-2xl border border-stone-200 hover:border-pink-300 transition flex items-center justify-between gap-4 group bg-white"
                            >
                              <Link
                                href={articleHref}
                                className="flex items-center gap-3.5 min-w-0 flex-1"
                              >
                                <div className="w-14 h-14 rounded-xl overflow-hidden bg-stone-100 shrink-0 border border-stone-200">
                                  {item.post.featuredImage ? (
                                    <img
                                      src={item.post.featuredImage}
                                      alt={item.post.title}
                                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                    />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center bg-pink-50 text-[#d80064]">
                                      <Newspaper className="w-5 h-5" />
                                    </div>
                                  )}
                                </div>
                                <div className="min-w-0 space-y-0.5">
                                  <h5 className="text-xs sm:text-sm font-bold text-stone-900 group-hover:text-[#d80064] transition line-clamp-1">
                                    {item.post.title}
                                  </h5>
                                  <div className="text-[11px] text-stone-500 flex items-center gap-2">
                                    <span className="font-semibold text-[#d80064]">
                                      {item.post.subCategory?.name ||
                                        item.post.category?.name ||
                                        'Article'}
                                    </span>
                                    <span>•</span>
                                    <span>{formatHistoryTime(item.readAt)}</span>
                                  </div>
                                </div>
                              </Link>

                              <div className="relative shrink-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setActiveHistoryActionMenu(
                                      isMenuOpen ? null : item.post.id
                                    )
                                  }
                                  className="w-8 h-8 rounded-full hover:bg-stone-100 text-stone-400 hover:text-stone-700 flex items-center justify-center transition cursor-pointer"
                                >
                                  <MoreVertical className="w-4 h-4" />
                                </button>

                                {isMenuOpen && (
                                  <div className="absolute right-0 top-full mt-1 w-44 bg-white border border-stone-200 rounded-xl shadow-lg py-1.5 z-20 text-xs">
                                    <Link
                                      href={articleHref}
                                      className="flex items-center gap-2 px-3.5 py-2 hover:bg-stone-50 text-stone-700"
                                      onClick={() => setActiveHistoryActionMenu(null)}
                                    >
                                      <ExternalLink className="w-3.5 h-3.5 text-stone-400" />
                                      <span>Read Again</span>
                                    </Link>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        handleRemoveHistoryItem(item.post.id);
                                        setActiveHistoryActionMenu(null);
                                      }}
                                      className="w-full flex items-center gap-2 px-3.5 py-2 hover:bg-rose-50 text-rose-600 text-left"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                      <span>Remove from History</span>
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Earlier */}
                  {groupedHistory.earlier.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold text-stone-900 uppercase tracking-wider">
                        Earlier
                      </h4>
                      <div className="space-y-2.5">
                        {groupedHistory.earlier.map((item) => {
                          const articleHref = getArticleHref(item.post);
                          const isMenuOpen = activeHistoryActionMenu === item.post.id;

                          return (
                            <div
                              key={item.post.id}
                              className="p-3 rounded-2xl border border-stone-200 hover:border-pink-300 transition flex items-center justify-between gap-4 group bg-white"
                            >
                              <Link
                                href={articleHref}
                                className="flex items-center gap-3.5 min-w-0 flex-1"
                              >
                                <div className="w-14 h-14 rounded-xl overflow-hidden bg-stone-100 shrink-0 border border-stone-200">
                                  {item.post.featuredImage ? (
                                    <img
                                      src={item.post.featuredImage}
                                      alt={item.post.title}
                                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                    />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center bg-pink-50 text-[#d80064]">
                                      <Newspaper className="w-5 h-5" />
                                    </div>
                                  )}
                                </div>
                                <div className="min-w-0 space-y-0.5">
                                  <h5 className="text-xs sm:text-sm font-bold text-stone-900 group-hover:text-[#d80064] transition line-clamp-1">
                                    {item.post.title}
                                  </h5>
                                  <div className="text-[11px] text-stone-500 flex items-center gap-2">
                                    <span className="font-semibold text-[#d80064]">
                                      {item.post.subCategory?.name ||
                                        item.post.category?.name ||
                                        'Article'}
                                    </span>
                                    <span>•</span>
                                    <span>{formatArticleDate(item.readAt)}</span>
                                  </div>
                                </div>
                              </Link>

                              <div className="relative shrink-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setActiveHistoryActionMenu(
                                      isMenuOpen ? null : item.post.id
                                    )
                                  }
                                  className="w-8 h-8 rounded-full hover:bg-stone-100 text-stone-400 hover:text-stone-700 flex items-center justify-center transition cursor-pointer"
                                >
                                  <MoreVertical className="w-4 h-4" />
                                </button>

                                {isMenuOpen && (
                                  <div className="absolute right-0 top-full mt-1 w-44 bg-white border border-stone-200 rounded-xl shadow-lg py-1.5 z-20 text-xs">
                                    <Link
                                      href={articleHref}
                                      className="flex items-center gap-2 px-3.5 py-2 hover:bg-stone-50 text-stone-700"
                                      onClick={() => setActiveHistoryActionMenu(null)}
                                    >
                                      <ExternalLink className="w-3.5 h-3.5 text-stone-400" />
                                      <span>Read Again</span>
                                    </Link>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        handleRemoveHistoryItem(item.post.id);
                                        setActiveHistoryActionMenu(null);
                                      }}
                                      className="w-full flex items-center gap-2 px-3.5 py-2 hover:bg-rose-50 text-rose-600 text-left"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                      <span>Remove from History</span>
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
                  <div className="w-14 h-14 rounded-full bg-pink-50 text-[#d80064] flex items-center justify-center">
                    <Clock className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-bold text-stone-900">No reading history yet</h4>
                  <p className="text-xs text-stone-500 max-w-sm">
                    Stories you read on Naya Andaaz will automatically appear here so you can easily revisit them.
                  </p>
                  <Link
                    href="/"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold rounded-full transition mt-2"
                  >
                    <span>Start Reading</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
