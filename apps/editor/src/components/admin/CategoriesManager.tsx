'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence, useReducedMotion, type Transition } from 'motion/react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  AlertCircle,
  CheckCircle2,
  CornerDownRight,
  RefreshCw,
  Tag,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Check,
  ChevronDown,
  Info,
  MoreVertical,
} from 'lucide-react';
import { Category } from '@/types';
import { parseApiResponse } from '@/lib/api';
import { findParentCategory } from '@/lib/categories';

interface CategoriesManagerProps {
  categories: Category[];
  onCategoriesUpdated: () => void;
}

const PRESET_COLORS = [
  '#E11D48', // Rose / Magenta
  '#8B5CF6', // Purple
  '#0EA5E9', // Sky Blue
  '#10B981', // Emerald Green
  '#F97316', // Orange
  '#EF4444', // Red
  '#F59E0B', // Amber / Yellow
];

type SortField = 'name' | 'slug' | 'posts' | 'order' | 'created';
type SortDirection = 'asc' | 'desc';

export const CategoriesManager: React.FC<CategoriesManagerProps> = ({
  categories,
  onCategoriesUpdated,
}) => {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const formRef = useRef<HTMLDivElement>(null);
  const colorInputRef = useRef<HTMLInputElement>(null);

  // Form states
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    parentId: '',
    metaDescription: '',
    color: '#E11D48',
    order: 0,
  });
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(false);

  // Table states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkAction, setBulkAction] = useState<'none' | 'delete'>('none');
  const [sortField, setSortField] = useState<SortField>('order');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(12);
  const [isRowsPerPageOpen, setIsRowsPerPageOpen] = useState(false);
  const rowsPerPageRef = useRef<HTMLDivElement>(null);
  const ROWS_PER_PAGE_OPTIONS = [5, 10, 25, 50, 100, 250, 500] as const;

  // Status & Feedback states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Delete modal state
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  // Side drawer states (Add / Edit Category)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<'add' | 'edit'>('add');

  // Three-dot menu and Details modal states
  const [mounted, setMounted] = useState(false);
  const [activeMenu, setActiveMenu] = useState<{
    categoryId: string;
    category: Category;
    parentName?: string;
    level: number;
    top: number;
    left: number;
  } | null>(null);
  const [detailsCategory, setDetailsCategory] = useState<{
    category: Category;
    parentName?: string;
    level?: number;
  } | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Close three-dot menu on outside click, Escape key, window scroll, or window resize
  useEffect(() => {
    if (!activeMenu) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setActiveMenu(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveMenu(null);
      }
    };

    const handleScrollOrResize = () => {
      setActiveMenu(null);
    };

    document.addEventListener('click', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);

    return () => {
      document.removeEventListener('click', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [activeMenu]);

  // Close Details modal on Escape key
  useEffect(() => {
    if (!detailsCategory) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDetailsCategory(null);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [detailsCategory]);

  // Close Rows Per Page dropdown on outside click or Escape key
  useEffect(() => {
    if (!isRowsPerPageOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (rowsPerPageRef.current && !rowsPerPageRef.current.contains(event.target as Node)) {
        setIsRowsPerPageOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsRowsPerPageOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isRowsPerPageOpen]);

  // Lock body scroll when side drawer is open
  useEffect(() => {
    if (isDrawerOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isDrawerOpen]);

  // Close Side Drawer on Escape key
  useEffect(() => {
    if (!isDrawerOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsDrawerOpen(false);
        setFormError('');
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDrawerOpen]);

  const handleOpenAddDrawer = () => {
    handleResetForm();
    setDrawerMode('add');
    setFormError('');
    setIsDrawerOpen(true);
  };

  const handleOpenEditDrawer = (category: Category) => {
    handleSelectEdit(category);
    setDrawerMode('edit');
    setFormError('');
    setIsDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
    setFormError('');
  };

  const handleToggleMenu = (
    e: React.MouseEvent<HTMLButtonElement>,
    category: Category,
    parentName?: string,
    level: number = 0
  ) => {
    e.stopPropagation();
    if (activeMenu?.categoryId === category.id) {
      setActiveMenu(null);
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const menuWidth = 140;
    const menuHeight = 126;

    // Position menu: flip upwards if near bottom of viewport
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpwards = spaceBelow < menuHeight && rect.top > menuHeight;
    const top = openUpwards ? rect.top - menuHeight - 4 : rect.bottom + 4;

    // Align right edge of menu with right edge of button
    let left = rect.right - menuWidth;
    if (left < 8) left = 8;
    if (left + menuWidth > window.innerWidth - 8) {
      left = window.innerWidth - menuWidth - 8;
    }

    setActiveMenu({
      categoryId: category.id,
      category,
      parentName,
      level,
      top,
      left,
    });
  };

  // Build tree structure for categories
  const hierarchicalCategories = useMemo(() => {
    const parentOf = new Map<string, Category>();
    const childrenOf = new Map<string, Category[]>();

    categories.forEach((cat) => {
      const parent = findParentCategory(cat, categories);
      if (parent) {
        parentOf.set(cat.id, parent);
        if (!childrenOf.has(parent.id)) childrenOf.set(parent.id, []);
        childrenOf.get(parent.id)!.push(cat);
      }
    });

    const result: { category: Category; level: number; parentName?: string; parentSlug?: string }[] = [];

    // Top-level categories: categories that have no parent
    const topLevel = categories.filter((c) => !parentOf.has(c.id));
    topLevel.sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.name.localeCompare(b.name));

    const traverse = (cat: Category, level: number) => {
      const parent = parentOf.get(cat.id);
      result.push({
        category: cat,
        level,
        parentName: parent?.name,
        parentSlug: parent?.slug,
      });

      const children = childrenOf.get(cat.id) || [];
      children.sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.name.localeCompare(b.name));
      children.forEach((child) => {
        traverse(child, level + 1);
      });
    };

    topLevel.forEach((top) => traverse(top, 0));

    // If any orphaned categories exist, append them safely
    const addedIds = new Set(result.map((r) => r.category.id));
    categories.forEach((cat) => {
      if (!addedIds.has(cat.id)) {
        const parent = parentOf.get(cat.id);
        result.push({
          category: cat,
          level: 0,
          parentName: parent?.name,
          parentSlug: parent?.slug,
        });
      }
    });

    return result;
  }, [categories]);

  // Filter categories by search term according to Parent-Child hierarchy rules:
  // 1. When searching for a PARENT CATEGORY:
  //    Show ONLY: The matching Parent Category and ALL of its direct Child Categories.
  // 2. When searching for a CHILD CATEGORY:
  //    Show ONLY: Its Parent Category and the searched Child Category itself (no siblings).
  // 3. Filtering happens based on actual parent-child relationships in the database.
  // 4. Searching works with category name, slug, partial matches, and case-insensitivity.
  // 5. Normal state (empty search) returns all categories in full hierarchy.
  const filteredCategories = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return hierarchicalCategories;

    // Map parent and children relationships
    const parentOf = new Map<string, Category>();
    const childrenOf = new Map<string, Category[]>();

    categories.forEach((cat) => {
      const parent = findParentCategory(cat, categories);
      if (parent) {
        parentOf.set(cat.id, parent);
        if (!childrenOf.has(parent.id)) childrenOf.set(parent.id, []);
        childrenOf.get(parent.id)!.push(cat);
      }
    });

    // Directly matching categories by name or slug (partial, case-insensitive)
    const matchesSearch = (c: Category) => {
      return (
        c.name.toLowerCase().includes(term) ||
        c.slug.toLowerCase().includes(term)
      );
    };

    const directlyMatchedCategories = categories.filter(matchesSearch);
    const directlyMatchedIds = new Set(directlyMatchedCategories.map((c) => c.id));

    if (directlyMatchedIds.size === 0) {
      return [];
    }

    const allowedChildrenByParent = new Map<string, Set<string>>();
    const visibleParents = new Set<string>();

    categories.forEach((cat) => {
      if (directlyMatchedIds.has(cat.id)) {
        const parent = parentOf.get(cat.id);
        const directChildren = childrenOf.get(cat.id) || [];

        // If cat matched as a parent (has direct children):
        // Show ONLY the matching Parent Category and ALL of its direct Child Categories
        if (directChildren.length > 0) {
          if (!allowedChildrenByParent.has(cat.id)) {
            allowedChildrenByParent.set(cat.id, new Set());
          }
          directChildren.forEach((ch) => allowedChildrenByParent.get(cat.id)!.add(ch.id));
        }

        // If cat matched as a child (has parent):
        // Show ONLY its Parent Category and the searched Child Category itself
        if (parent) {
          visibleParents.add(parent.id);
          if (!allowedChildrenByParent.has(parent.id)) {
            allowedChildrenByParent.set(parent.id, new Set());
          }
          allowedChildrenByParent.get(parent.id)!.add(cat.id);
        } else {
          visibleParents.add(cat.id);
        }
      }
    });

    // Identify roots for the filtered tree:
    // A visible node is a root if it is not rendered as a child of another visible parent
    const allVisibleNodeIds = new Set<string>([...visibleParents, ...directlyMatchedIds]);
    for (const childSet of allowedChildrenByParent.values()) {
      for (const chId of childSet) {
        allVisibleNodeIds.add(chId);
      }
    }

    const roots: Category[] = [];
    categories.forEach((cat) => {
      if (allVisibleNodeIds.has(cat.id)) {
        const parent = parentOf.get(cat.id);
        const isRenderedAsChildOfSomeone = parent && allowedChildrenByParent.get(parent.id)?.has(cat.id);
        if (!isRenderedAsChildOfSomeone) {
          roots.push(cat);
        }
      }
    });

    roots.sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.name.localeCompare(b.name));

    const result: { category: Category; level: number; parentName?: string; parentSlug?: string }[] = [];
    const visited = new Set<string>();

    const traverseVisible = (cat: Category, level: number) => {
      if (visited.has(cat.id)) return;
      visited.add(cat.id);

      const parent = parentOf.get(cat.id);
      result.push({
        category: cat,
        level,
        parentName: parent?.name,
        parentSlug: parent?.slug,
      });

      const allowedChildIds = allowedChildrenByParent.get(cat.id) || new Set();
      const allChildren = childrenOf.get(cat.id) || [];
      const childrenToRender = allChildren.filter((ch) => allowedChildIds.has(ch.id));
      childrenToRender.sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.name.localeCompare(b.name));

      childrenToRender.forEach((ch) => traverseVisible(ch, level + 1));
    };

    roots.forEach((root) => traverseVisible(root, 0));

    return result;
  }, [categories, hierarchicalCategories, searchTerm]);

  // Apply sorting if user clicks column headers
  const sortedCategories = useMemo(() => {
    // If user hasn't explicitly clicked a sorting column other than default, keep hierarchy
    if (sortField === 'order' && sortDirection === 'asc') {
      return filteredCategories;
    }

    const list = [...filteredCategories];
    list.sort((a, b) => {
      let valA: any;
      let valB: any;

      switch (sortField) {
        case 'name':
          valA = a.category.name.toLowerCase();
          valB = b.category.name.toLowerCase();
          break;
        case 'slug':
          valA = a.category.slug.toLowerCase();
          valB = b.category.slug.toLowerCase();
          break;
        case 'posts':
          valA = a.category.postCount ?? 0;
          valB = b.category.postCount ?? 0;
          break;
        case 'order':
          valA = a.category.order ?? 0;
          valB = b.category.order ?? 0;
          break;
        case 'created':
          valA = new Date(a.category.createdAt || 0).getTime();
          valB = new Date(b.category.createdAt || 0).getTime();
          break;
        default:
          return 0;
      }

      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return list;
  }, [filteredCategories, sortField, sortDirection]);

  // Pagination calculation
  const totalItems = sortedCategories.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const validCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (validCurrentPage - 1) * pageSize;
  const paginatedCategories = sortedCategories.slice(startIndex, startIndex + pageSize);

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setCurrentPage(1);
    setIsRowsPerPageOpen(false);
  };

  const getPaginationRange = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    if (validCurrentPage <= 4) {
      return [1, 2, 3, 4, 5, '...', totalPages];
    }
    if (validCurrentPage >= totalPages - 3) {
      return [1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    }
    return [1, '...', validCurrentPage - 1, validCurrentPage, validCurrentPage + 1, '...', totalPages];
  };

  // Calculate invalid parent IDs for circular dependency prevention
  const getInvalidParentIds = (catId: string): Set<string> => {
    const invalidSet = new Set<string>([catId]);
    const findDescendants = (parentId: string) => {
      categories.forEach((c) => {
        const p = findParentCategory(c, categories);
        if (p?.id === parentId && !invalidSet.has(c.id)) {
          invalidSet.add(c.id);
          findDescendants(c.id);
        }
      });
    };
    findDescendants(catId);
    return invalidSet;
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value;
    setFormData((prev) => {
      const updated = { ...prev, name: newName };
      if (!isSlugManuallyEdited && !editingCategory) {
        updated.slug = newName
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9\s-]/g, '')
          .replace(/\s+/g, '-');
      }
      return updated;
    });
  };

  const handleSlugChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setIsSlugManuallyEdited(true);
    setFormData((prev) => ({ ...prev, slug: e.target.value }));
  };

  const handleSelectEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name || '',
      slug: category.slug || '',
      parentId: category.parentId || '',
      metaDescription: category.metaDescription || category.description || '',
      color: category.color || '#E11D48',
      order: category.order ?? 0,
    });
    setIsSlugManuallyEdited(true);
    setFormError('');

    // Scroll to form smoothly
    if (formRef.current) {
      formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleResetForm = () => {
    setEditingCategory(null);
    setFormData({
      name: '',
      slug: '',
      parentId: '',
      metaDescription: '',
      color: '#E11D48',
      order: 0,
    });
    setIsSlugManuallyEdited(false);
    setFormError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formData.name.trim()) {
      setFormError('Category Name is required.');
      return;
    }
    if (!formData.slug.trim()) {
      setFormError('Category Slug is required.');
      return;
    }
    if (!/^[a-z0-9-_]+$/i.test(formData.slug.trim())) {
      setFormError('Slug can only contain letters, numbers, hyphens, and underscores.');
      return;
    }

    if (editingCategory && formData.parentId === editingCategory.id) {
      setFormError('A category cannot be its own parent.');
      return;
    }

    if (editingCategory) {
      const invalidParents = getInvalidParentIds(editingCategory.id);
      if (formData.parentId && invalidParents.has(formData.parentId)) {
        setFormError('Cannot select a descendant category as parent (circular dependency).');
        return;
      }
    }

    // Client-side pre-validation for existing category duplicates
    const cleanSlug = formData.slug.trim().toLowerCase();
    const cleanName = formData.name.trim().toLowerCase();
    const existingDuplicate = categories.find(
      (c) =>
        (!editingCategory || c.id !== editingCategory.id) &&
        (c.slug.toLowerCase() === cleanSlug || c.name.toLowerCase() === cleanName)
    );

    if (existingDuplicate) {
      setFormError(
        `A category named "${existingDuplicate.name}" with slug "${existingDuplicate.slug}" already exists.`
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const metaDesc = formData.metaDescription.trim() ? formData.metaDescription.trim() : null;
      const payload = {
        name: formData.name.trim(),
        slug: formData.slug.trim().toLowerCase(),
        description: metaDesc,
        metaDescription: metaDesc,
        parentId: formData.parentId || null,
        color: formData.color || '#E11D48',
        order: Number(formData.order) || 0,
      };

      const url = editingCategory
        ? `/api/categories/${editingCategory.id}`
        : '/api/categories';
      const method = editingCategory ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      await parseApiResponse<any>(res);

      setSuccessMessage(
        editingCategory ? 'Category updated successfully!' : 'Category created successfully!'
      );
      setTimeout(() => setSuccessMessage(''), 4000);

      setIsDrawerOpen(false);
      onCategoriesUpdated();
      router.refresh();
    } catch (err: any) {
      setFormError(err.message || 'An error occurred while saving the category.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (isBulkDeleting) {
      if (selectedIds.length === 0) return;
      setIsDeleting(true);
      setDeleteError('');

      try {
        for (const id of selectedIds) {
          await fetch(`/api/categories/${id}`, { method: 'DELETE' });
        }

        setSuccessMessage(`Deleted ${selectedIds.length} categories successfully.`);
        setTimeout(() => setSuccessMessage(''), 4000);

        setSelectedIds([]);
        setIsBulkDeleting(false);
        onCategoriesUpdated();
        router.refresh();
      } catch (err: any) {
        setDeleteError(err.message || 'Failed to delete selected categories.');
      } finally {
        setIsDeleting(false);
      }
      return;
    }

    if (!deletingCategory) return;
    setIsDeleting(true);
    setDeleteError('');

    try {
      const res = await fetch(`/api/categories/${deletingCategory.id}`, {
        method: 'DELETE',
      });

      await parseApiResponse<any>(res);

      setSuccessMessage(`Category "${deletingCategory.name}" was deleted successfully.`);
      setTimeout(() => setSuccessMessage(''), 4000);

      if (editingCategory?.id === deletingCategory.id) {
        handleResetForm();
      }
      setDeletingCategory(null);
      onCategoriesUpdated();
      router.refresh();
    } catch (err: any) {
      setDeleteError(err.message || 'Failed to delete category.');
    } finally {
      setIsDeleting(false);
    }
  };

  // Toggle selection
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(paginatedCategories.map((c) => c.category.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleApplyBulkAction = () => {
    if (bulkAction === 'delete' && selectedIds.length > 0) {
      setIsBulkDeleting(true);
      setDeleteError('');
    }
  };

  const invalidParentsForCurrentEdit = editingCategory
    ? getInvalidParentIds(editingCategory.id)
    : new Set<string>();

  const drawerTransition: Transition = useMemo(
    () => ({
      duration: shouldReduceMotion ? 0.15 : 0.35,
      ease: [0.16, 1, 0.3, 1] as const,
    }),
    [shouldReduceMotion]
  );

  const backdropTransition: Transition = useMemo(
    () => ({
      duration: shouldReduceMotion ? 0.15 : 0.35,
      ease: [0.16, 1, 0.3, 1] as const,
    }),
    [shouldReduceMotion]
  );

  return (
    <div className="space-y-6">
      {/* 1. Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs text-stone-500 font-medium">
        <Link href="/admin" className="hover:text-pink-600 transition">
          Dashboard
        </Link>
        <span className="text-stone-300">›</span>
        <Link href="/admin/posts" className="hover:text-pink-600 transition">
          Posts
        </Link>
        <span className="text-stone-300">›</span>
        <span className="text-stone-900 font-semibold">Categories</span>
      </nav>

      {/* Toast Notification */}
      {successMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center justify-between shadow-xs animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold">{successMessage}</span>
          </div>
          <button
            onClick={() => setSuccessMessage('')}
            className="text-emerald-600 hover:text-emerald-900 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Page Title & Subtitle */}
      <div>
        <h1 className="text-2xl font-bold text-stone-900 tracking-tight">Categories</h1>
        <p className="text-xs text-stone-500 mt-1">
          Manage your categories and subcategories.
        </p>
      </div>

      {/* Main Categories Card */}
      <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs p-6 space-y-4">
        {/* Top Controls: Search, Add New Button & Bulk Actions */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search categories..."
              className="w-full pl-9 pr-8 py-2 bg-stone-50/50 border border-stone-200 rounded-xl text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setCurrentPage(1);
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Right: Add New Button & Bulk Actions */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* + Add New Button */}
            <button
              type="button"
              onClick={handleOpenAddDrawer}
              className="px-4 py-2 bg-pink-600 hover:bg-pink-700 active:bg-pink-800 text-white font-bold rounded-xl text-xs transition flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Add New</span>
            </button>

            {/* Bulk Actions Dropdown */}
            <div className="relative">
              <select
                value={bulkAction}
                onChange={(e) => setBulkAction(e.target.value as any)}
                className="appearance-none px-3.5 py-2 bg-stone-50/50 border border-stone-200 rounded-xl text-xs text-stone-700 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 pr-8 cursor-pointer"
              >
                <option value="none">Bulk actions</option>
                <option value="delete">Delete selected</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-stone-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Apply Button */}
            <button
              type="button"
              onClick={handleApplyBulkAction}
              disabled={bulkAction === 'none' || selectedIds.length === 0}
              className="px-4 py-2 bg-pink-50 hover:bg-pink-100 text-pink-600 font-bold rounded-xl text-xs transition border border-pink-200/80 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Apply
            </button>
          </div>
        </div>

          {/* Table Container */}
          <div className="overflow-x-auto rounded-xl border border-stone-200/80">
            <table className="w-full text-left text-xs text-stone-700">
              <thead className="bg-stone-50/75 text-stone-500 font-bold uppercase text-[10px] tracking-wider border-b border-stone-200/80">
                <tr>
                  <th className="p-3.5 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={
                        paginatedCategories.length > 0 &&
                        paginatedCategories.every((c) => selectedIds.includes(c.category.id))
                      }
                      onChange={handleSelectAll}
                      className="w-3.5 h-3.5 rounded text-pink-600 focus:ring-pink-500 border-stone-300 cursor-pointer"
                    />
                  </th>
                  <th className="p-3.5">
                    <button
                      onClick={() => handleSort('name')}
                      className="flex items-center gap-1 hover:text-stone-800 transition font-bold"
                    >
                      NAME <ArrowUpDown className="w-3 h-3 text-stone-400" />
                    </button>
                  </th>
                  <th className="p-3.5">
                    <button
                      onClick={() => handleSort('slug')}
                      className="flex items-center gap-1 hover:text-stone-800 transition font-bold"
                    >
                      SLUG <ArrowUpDown className="w-3 h-3 text-stone-400" />
                    </button>
                  </th>
                  <th className="p-3.5">PARENT CATEGORY</th>
                  <th className="p-3.5 text-center">
                    <button
                      onClick={() => handleSort('posts')}
                      className="flex items-center justify-center gap-1 hover:text-stone-800 transition font-bold mx-auto"
                    >
                      POSTS <ArrowUpDown className="w-3 h-3 text-stone-400" />
                    </button>
                  </th>
                  <th className="p-3.5 text-center">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200/70 bg-white">
                {paginatedCategories.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-10 text-center text-stone-400 space-y-2">
                      <p className="text-sm font-semibold text-stone-600">No categories found.</p>
                      {searchTerm && (
                        <button
                          onClick={() => setSearchTerm('')}
                          className="px-3 py-1 bg-stone-100 text-stone-700 rounded-lg text-xs hover:bg-stone-200 transition font-medium"
                        >
                          Clear search filter
                        </button>
                      )}
                    </td>
                  </tr>
                ) : (
                  paginatedCategories.map(({ category, level, parentName }) => {
                    const isSelected = selectedIds.includes(category.id);
                    const isSub = level > 0;

                    return (
                      <tr
                        key={category.id}
                        className={`hover:bg-stone-50/60 transition ${
                          isSelected ? 'bg-pink-50/30' : ''
                        }`}
                      >
                        {/* Checkbox */}
                        <td className="p-3.5 text-center">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleToggleSelect(category.id)}
                            className="w-3.5 h-3.5 rounded text-pink-600 focus:ring-pink-500 border-stone-300 cursor-pointer"
                          />
                        </td>

                        {/* Name & Hierarchy */}
                        <td className="p-3.5">
                          <div className="flex items-center gap-2 min-w-0">
                            {isSub && (
                              <div
                                className="flex items-center text-stone-400 shrink-0"
                                style={{ paddingLeft: `${Math.max(0, (level - 1) * 14)}px` }}
                              >
                                <CornerDownRight className="w-3.5 h-3.5" />
                              </div>
                            )}
                            <span
                              className="w-3 h-3 rounded-full shrink-0 shadow-2xs"
                              style={{ backgroundColor: category.color || '#E11D48' }}
                            />
                            <span className="font-bold text-stone-900 truncate">
                              {category.name}
                            </span>
                            <span className="text-[10px] font-semibold px-2 py-0.5 bg-stone-100 text-stone-600 rounded-md border border-stone-200/50 shrink-0">
                              {isSub ? 'Sub' : 'Main'}
                            </span>
                          </div>
                        </td>

                        {/* Slug */}
                        <td className="p-3.5 font-mono text-stone-500 text-xs">
                          /{category.slug}
                        </td>

                        {/* Parent Category */}
                        <td className="p-3.5 text-stone-600">
                          {parentName ? (
                            <span className="font-medium text-stone-800">{parentName}</span>
                          ) : (
                            <span className="text-stone-400">—</span>
                          )}
                        </td>

                        {/* Posts Count Badge */}
                        <td className="p-3.5 text-center">
                          <span className="inline-flex items-center justify-center font-bold text-pink-600 bg-pink-50 px-2.5 py-0.5 rounded-full text-xs min-w-[24px]">
                            {category.postCount ?? 0}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="p-3.5 text-center">
                          <button
                            type="button"
                            onClick={(e) => handleToggleMenu(e, category, parentName, level)}
                            className={`p-1.5 rounded-lg border transition cursor-pointer mx-auto flex items-center justify-center ${
                              activeMenu?.categoryId === category.id
                                ? 'bg-stone-100 text-stone-900 border-stone-300 shadow-2xs'
                                : 'text-stone-500 hover:text-stone-800 hover:bg-stone-100 border-stone-200/80'
                            }`}
                            title="Category Actions"
                            aria-label="Category Actions"
                            aria-haspopup="true"
                            aria-expanded={activeMenu?.categoryId === category.id}
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Table Footer: Summary, Rows per page & Pagination */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-3 border-t border-stone-100">
            <div className="text-xs text-stone-500 order-2 md:order-1">
              Showing{' '}
              <strong className="font-semibold text-stone-800">
                {totalItems === 0 ? 0 : startIndex + 1}
              </strong>{' '}
              to{' '}
              <strong className="font-semibold text-stone-800">
                {Math.min(startIndex + pageSize, totalItems)}
              </strong>{' '}
              of <strong className="font-semibold text-stone-800">{totalItems}</strong> categories
            </div>

            <div className="flex flex-wrap items-center justify-center md:justify-end gap-4 order-1 md:order-2 w-full md:w-auto">
              {/* Rows Per Page Control */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-stone-500 font-normal whitespace-nowrap">
                  Rows per page:
                </span>
                <div className="relative inline-block text-left" ref={rowsPerPageRef}>
                  <button
                    type="button"
                    id="rows-per-page-button"
                    onClick={() => setIsRowsPerPageOpen((prev) => !prev)}
                    className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-stone-700 bg-white border border-stone-200 rounded-lg hover:bg-stone-50 hover:border-stone-300 transition shadow-2xs cursor-pointer min-w-[52px] justify-between"
                    aria-haspopup="listbox"
                    aria-expanded={isRowsPerPageOpen}
                    title="Select rows per page"
                  >
                    <span>{pageSize}</span>
                    <ChevronDown className={`w-3.5 h-3.5 text-stone-400 transition-transform ${isRowsPerPageOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isRowsPerPageOpen && (
                    <div
                      id="rows-per-page-dropdown"
                      role="listbox"
                      className="absolute bottom-full mb-1.5 left-0 z-40 min-w-[76px] bg-white border border-stone-200/90 rounded-md shadow-xl py-1 overflow-hidden animate-in fade-in zoom-in-95 duration-100"
                    >
                      {ROWS_PER_PAGE_OPTIONS.map((option) => {
                        const isSelected = pageSize === option;
                        return (
                          <button
                            key={option}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => handlePageSizeChange(option)}
                            className={`w-full py-1.5 px-3 text-xs text-center transition-colors cursor-pointer block ${
                              isSelected
                                ? 'bg-stone-100 text-stone-900 font-semibold'
                                : 'text-stone-700 hover:bg-stone-50 hover:text-stone-900 font-normal'
                            }`}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Pagination Page Controls */}
              {totalPages > 1 && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={validCurrentPage === 1}
                    className="p-1.5 border border-stone-200 rounded-lg text-stone-600 hover:bg-stone-50 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
                    title="Previous Page"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  {getPaginationRange().map((pageItem, idx) => {
                    if (pageItem === '...') {
                      return (
                        <span key={`ellipsis-${idx}`} className="px-1 text-xs text-stone-400 select-none">
                          ...
                        </span>
                      );
                    }
                    const pageNum = pageItem as number;
                    return (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => setCurrentPage(pageNum)}
                        className={`min-w-[32px] h-8 px-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                          validCurrentPage === pageNum
                            ? 'bg-pink-600 text-white shadow-xs'
                            : 'border border-stone-200 text-stone-700 hover:bg-stone-50'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={validCurrentPage === totalPages}
                    className="p-1.5 border border-stone-200 rounded-lg text-stone-600 hover:bg-stone-50 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
                    title="Next Page"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

      {/* Delete Confirmation Modal */}
      {(deletingCategory || isBulkDeleting) && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-stone-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3 text-red-600">
              <div className="w-10 h-10 bg-red-50 border border-red-200 rounded-xl flex items-center justify-center shrink-0">
                <AlertCircle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h3 className="font-bold text-base text-stone-900">
                  {isBulkDeleting ? 'Delete Selected Categories' : 'Delete Category'}
                </h3>
                <p className="text-xs text-stone-500">Confirm taxonomy removal</p>
              </div>
            </div>

            {deleteError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{deleteError}</span>
              </div>
            )}

            <p className="text-xs text-stone-600 leading-relaxed">
              {isBulkDeleting ? (
                <>
                  Are you sure you want to delete{' '}
                  <strong className="text-stone-900">{selectedIds.length}</strong> selected categories?
                </>
              ) : (
                <>
                  Are you sure you want to delete{' '}
                  <strong className="text-stone-900">&quot;{deletingCategory?.name}&quot;</strong>?
                </>
              )}
            </p>

            <div className="p-3 bg-stone-50 border border-stone-200 rounded-xl space-y-1 text-[11px] text-stone-600">
              <div className="flex items-center gap-1.5 text-amber-700 font-semibold">
                <Info className="w-3.5 h-3.5 text-amber-600" /> Safety Notice
              </div>
              <ul className="list-disc list-inside space-y-0.5 pt-0.5">
                <li>Subcategories linked to deleted categories will become main categories.</li>
                <li>Posts will remain safe and retained.</li>
              </ul>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  setDeletingCategory(null);
                  setIsBulkDeleting(false);
                }}
                className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl text-xs font-semibold transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={isDeleting}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs transition flex items-center gap-2 disabled:opacity-50 cursor-pointer shadow-xs"
              >
                {isDeleting && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                <span>{isBulkDeleting ? 'Delete Selected' : 'Delete Category'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Three-dot Dropdown Menu */}
      {mounted &&
        activeMenu &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            style={{ top: activeMenu.top, left: activeMenu.left }}
            className="fixed w-36 bg-white rounded-xl shadow-xl border border-stone-200/90 p-1.5 z-50 animate-in fade-in zoom-in-95 select-none space-y-0.5"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => {
                const cat = activeMenu.category;
                setActiveMenu(null);
                handleOpenEditDrawer(cat);
              }}
              className="w-full px-3 py-2 text-left flex items-center gap-2.5 text-xs text-stone-700 hover:text-stone-900 hover:bg-stone-100/80 rounded-lg transition cursor-pointer"
            >
              <Pencil className="w-4 h-4 text-stone-600 shrink-0" />
              <span className="font-medium">Edit</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const cat = activeMenu.category;
                setActiveMenu(null);
                setDeleteError('');
                setIsBulkDeleting(false);
                setDeletingCategory(cat);
              }}
              className="w-full px-3 py-2 text-left flex items-center gap-2.5 text-xs text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition cursor-pointer"
            >
              <Trash2 className="w-4 h-4 text-red-500 shrink-0" />
              <span className="font-medium">Delete</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const item = activeMenu;
                setActiveMenu(null);
                setDetailsCategory({
                  category: item.category,
                  parentName: item.parentName,
                  level: item.level,
                });
              }}
              className="w-full px-3 py-2 text-left flex items-center gap-2.5 text-xs text-stone-700 hover:text-stone-900 hover:bg-stone-100/80 rounded-lg transition cursor-pointer"
            >
              <Info className="w-4 h-4 text-stone-600 shrink-0" />
              <span className="font-medium">Details</span>
            </button>
          </div>,
          document.body
        )}

      {/* Category Details Modal */}
      {detailsCategory && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setDetailsCategory(null)}
        >
          <div
            className="bg-white border border-stone-200 rounded-2xl max-w-md w-full p-6 space-y-5 shadow-xl animate-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-3.5 h-3.5 rounded-full shrink-0 shadow-2xs"
                  style={{ backgroundColor: detailsCategory.category.color || '#E11D48' }}
                />
                <h3 className="font-bold text-base text-stone-900">Category Details</h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailsCategory(null)}
                className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-lg transition cursor-pointer"
                title="Close details"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body / Information List */}
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between py-2 border-b border-stone-100">
                <span className="text-stone-500 font-medium">Name</span>
                <span className="font-bold text-stone-900 text-right max-w-[65%] truncate">
                  {detailsCategory.category.name}
                </span>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-stone-100">
                <span className="text-stone-500 font-medium">Slug</span>
                <span className="font-mono text-stone-600 bg-stone-50 px-2 py-0.5 rounded border border-stone-200/60 text-right max-w-[65%] truncate">
                  /{detailsCategory.category.slug}
                </span>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-stone-100">
                <span className="text-stone-500 font-medium">Parent Category</span>
                <span className="font-medium text-stone-800 text-right">
                  {detailsCategory.parentName ? detailsCategory.parentName : 'None / —'}
                </span>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-stone-100">
                <span className="text-stone-500 font-medium">Posts Count</span>
                <span className="inline-flex items-center justify-center font-bold text-pink-600 bg-pink-50 px-2.5 py-0.5 rounded-full text-xs min-w-[24px]">
                  {detailsCategory.category.postCount ?? 0}
                </span>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-stone-100">
                <span className="text-stone-500 font-medium">Order</span>
                <span className="font-mono text-stone-700 font-medium">
                  {detailsCategory.category.order ?? 0}
                </span>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-stone-100">
                <span className="text-stone-500 font-medium">Created</span>
                <span className="font-mono text-stone-600">
                  {detailsCategory.category.createdAt
                    ? new Date(detailsCategory.category.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })
                    : '—'}
                </span>
              </div>

              {detailsCategory.category.metaDescription && (
                <div className="pt-1">
                  <span className="text-stone-500 font-medium block mb-1">Meta Description</span>
                  <p className="text-stone-700 bg-stone-50 p-2.5 rounded-xl border border-stone-200/60 text-[11px] leading-relaxed">
                    {detailsCategory.category.metaDescription}
                  </p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end pt-2">
              <button
                type="button"
                onClick={() => setDetailsCategory(null)}
                className="px-5 py-2.5 bg-pink-600 hover:bg-pink-700 active:bg-pink-800 text-white font-bold rounded-xl text-xs transition shadow-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Side Drawer for Add / Edit Category */}
      {mounted &&
        typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence onExitComplete={handleResetForm}>
            {isDrawerOpen && (
              <motion.div
                key="category-drawer-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={backdropTransition}
                className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs"
                onClick={handleCloseDrawer}
                aria-hidden="true"
              />
            )}

            {isDrawerOpen && (
              <motion.div
                key="category-drawer-panel"
                role="dialog"
                aria-modal="true"
                aria-labelledby="drawer-category-title"
                initial={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { x: '100%' }
                }
                animate={
                  shouldReduceMotion
                    ? { opacity: 1 }
                    : { x: 0 }
                }
                exit={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { x: '100%' }
                }
                transition={drawerTransition}
                className="fixed inset-y-0 right-0 z-[55] w-full max-w-md sm:max-w-lg bg-white shadow-2xl flex flex-col h-full border-l border-stone-200 will-change-transform"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Drawer Header */}
                <div className="p-5 sm:p-6 border-b border-stone-200/80 flex items-center justify-between bg-stone-50/50 shrink-0">
                  <div>
                    <h2
                      id="drawer-category-title"
                      className="text-lg font-bold text-stone-900 tracking-tight"
                    >
                      {drawerMode === 'edit' ? 'Edit Category' : 'Add Category'}
                    </h2>
                    <p className="text-xs text-stone-500 mt-0.5">
                      {drawerMode === 'edit'
                        ? 'Update category details and taxonomy.'
                        : 'Create a new category for your site.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCloseDrawer}
                    className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-xl transition cursor-pointer"
                    title="Close (Esc)"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Drawer Form Body */}
                <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
                  <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
                    {formError && (
                      <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex items-center gap-2.5">
                        <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                        <span className="font-medium">{formError}</span>
                      </div>
                    )}

                    {/* Category Name */}
                    <div>
                      <label className="block text-xs font-bold text-stone-800 mb-1.5">
                        Category Name <span className="text-pink-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={handleNameChange}
                        placeholder="e.g. Entertainment"
                        className="w-full px-3.5 py-2.5 bg-white border border-stone-200 rounded-xl text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition"
                        autoFocus
                      />
                      <p className="text-[11px] text-stone-500 mt-1.5">
                        The name is how it appears on your site.
                      </p>
                    </div>

                    {/* Slug */}
                    <div>
                      <label className="block text-xs font-bold text-stone-800 mb-1.5">
                        Slug <span className="text-pink-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.slug}
                        onChange={handleSlugChange}
                        placeholder="e.g. entertainment"
                        className="w-full px-3.5 py-2.5 bg-white border border-stone-200 rounded-xl text-xs font-mono text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition"
                      />
                      <p className="text-[11px] text-stone-500 mt-1.5 leading-normal">
                        The &quot;slug&quot; is the URL-friendly version of the name. Usually lowercase and contains only letters, numbers, and hyphens.
                      </p>
                    </div>

                    {/* Parent Category */}
                    <div>
                      <label className="block text-xs font-bold text-stone-800 mb-1.5">
                        Parent Category
                      </label>
                      <div className="relative">
                        <select
                          value={formData.parentId}
                          onChange={(e) => setFormData((p) => ({ ...p, parentId: e.target.value }))}
                          className="w-full appearance-none px-3.5 py-2.5 bg-white border border-stone-200 rounded-xl text-xs text-stone-800 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition cursor-pointer pr-9"
                        >
                          <option value="">— No Parent (Main Category) —</option>
                          {hierarchicalCategories.map(({ category: cat, level }) => {
                            const isDisabled =
                              editingCategory &&
                              (cat.id === editingCategory.id || invalidParentsForCurrentEdit.has(cat.id));
                            const prefix = level > 0 ? `${'\u00A0\u00A0'.repeat(level - 1)}└─ ` : '';
                            return (
                              <option key={cat.id} value={cat.id} disabled={Boolean(isDisabled)}>
                                {prefix}
                                {cat.name} {isDisabled ? '(Invalid - Circular)' : ''}
                              </option>
                            );
                          })}
                        </select>
                        <ChevronDown className="w-4 h-4 text-stone-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                      <p className="text-[11px] text-stone-500 mt-1.5 leading-normal">
                        Choose a parent category to create a subcategory. Leave empty for main category.
                      </p>
                    </div>

                    {/* Meta Description */}
                    <div>
                      <label className="block text-xs font-bold text-stone-800 mb-1.5">
                        Meta Description
                      </label>
                      <textarea
                        rows={3}
                        value={formData.metaDescription}
                        onChange={(e) => setFormData((p) => ({ ...p, metaDescription: e.target.value }))}
                        placeholder="Briefly describe this category..."
                        className="w-full px-3.5 py-2.5 bg-white border border-stone-200 rounded-xl text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition resize-y leading-relaxed"
                      />
                      <p className="text-[11px] text-stone-500 mt-1.5 leading-normal">
                        The description is not prominent by default, but some themes may show it.
                      </p>
                    </div>

                    {/* Category Color */}
                    <div>
                      <label className="block text-xs font-bold text-stone-800 mb-2">
                        Category Color
                      </label>
                      <div className="flex items-center gap-2.5 flex-wrap">
                        {PRESET_COLORS.map((color) => {
                          const isSelected = formData.color.toLowerCase() === color.toLowerCase();
                          return (
                            <button
                              key={color}
                              type="button"
                              onClick={() => setFormData((p) => ({ ...p, color }))}
                              className={`w-7 h-7 rounded-full flex items-center justify-center transition-all duration-150 relative cursor-pointer ${
                                isSelected
                                  ? 'ring-2 ring-offset-2 ring-pink-500 scale-105 shadow-xs'
                                  : 'opacity-90 hover:opacity-100 hover:scale-105'
                              }`}
                              style={{ backgroundColor: color }}
                              title={color}
                            >
                              {isSelected && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
                            </button>
                          );
                        })}

                        {/* Custom Color Input Trigger */}
                        <div className="relative">
                          <input
                            ref={colorInputRef}
                            type="color"
                            value={formData.color}
                            onChange={(e) => setFormData((p) => ({ ...p, color: e.target.value }))}
                            className="sr-only"
                            id="drawer-custom-category-color-picker"
                          />
                          <button
                            type="button"
                            onClick={() => colorInputRef.current?.click()}
                            className={`w-7 h-7 rounded-full border border-stone-300 bg-stone-50 hover:bg-stone-100 flex items-center justify-center text-stone-600 transition cursor-pointer ${
                              !PRESET_COLORS.some((c) => c.toLowerCase() === formData.color.toLowerCase())
                                ? 'ring-2 ring-offset-2 ring-pink-500'
                                : ''
                            }`}
                            title="Choose custom color"
                          >
                            <Plus className="w-3.5 h-3.5 text-stone-600" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Drawer Footer */}
                  <div className="p-4 sm:p-5 bg-stone-50/80 border-t border-stone-200/80 flex items-center justify-end gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={handleCloseDrawer}
                      className="px-4 py-2.5 bg-white border border-stone-200 rounded-xl text-xs font-semibold text-stone-700 hover:bg-stone-100 transition cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-5 py-2.5 bg-pink-600 hover:bg-pink-700 active:bg-pink-800 text-white font-bold rounded-xl text-xs transition flex items-center justify-center gap-2 shadow-xs cursor-pointer disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <Tag className="w-4 h-4" />
                      )}
                      <span>{drawerMode === 'edit' ? 'Update Category' : 'Add Category'}</span>
                    </button>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
};
