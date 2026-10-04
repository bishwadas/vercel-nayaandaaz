import { Category, Post } from '@/types';

/**
 * Resolves the parent category for a given category based on actual parentCategoryId / parent-child relationship.
 * Resolves direct parentId match, parent slug, or parentId alias (e.g. cat_women_lifestyle -> cat_lifestyle).
 */
export function findParentCategory<T extends { id: string; parentId?: string | null; slug?: string; name?: string }>(
  child: T,
  categories: T[]
): T | undefined {
  if (!child.parentId || child.parentId === child.id) return undefined;

  // 1. Direct ID match
  let parent = categories.find((candidate) => candidate.id === child.parentId && candidate.id !== child.id);
  if (parent) return parent;

  // 2. Direct slug match
  const cleanPId = child.parentId.trim().toLowerCase();
  parent = categories.find((candidate) => candidate.id !== child.id && candidate.slug?.toLowerCase() === cleanPId);
  if (parent) return parent;

  // 3. Normalized slug / ID alias match (e.g. 'cat_women_lifestyle' -> 'women-lifestyle')
  const strippedPId = cleanPId.replace(/^cat_/, '').replace(/_/g, '-');
  parent = categories.find((candidate) => {
    if (candidate.id === child.id || !candidate.slug) return false;
    const s = candidate.slug.toLowerCase().replace(/_/g, '-');
    return s === strippedPId || ('cat_' + s.replace(/-/g, '_')) === cleanPId;
  });
  if (parent) return parent;

  // 4. Known aliases for canonical root categories
  parent = categories.find((candidate) => {
    if (candidate.id === child.id) return false;
    if (cleanPId === 'cat_women_lifestyle' && (candidate.slug === 'women-lifestyle' || candidate.id === 'cat_lifestyle')) return true;
    if (cleanPId === 'cat_food_wine' && (candidate.slug === 'food-wine' || candidate.id === 'cat_food')) return true;
    if (cleanPId === 'cat_career_finance' && (candidate.slug === 'career-finance' || candidate.id === 'cat_career')) return true;
    return false;
  });

  return parent;
}

/** Build the canonical public URL for a category or subcategory. */
export function getCategoryUrl(category: Pick<Category, 'slug' | 'parentId'> & { id?: string; name?: string }, categories: Category[]): string {
  if (!category || !category.slug) return '/';
  
  let cleanSlug = category.slug.replace(/^\/+|\/+$/g, '').trim();
  const lowerSlug = cleanSlug.toLowerCase();
  if (lowerSlug === 'food' || lowerSlug === 'food-wine' || (category.id === 'cat_food' && !category.parentId)) {
    cleanSlug = 'food-wine';
  } else if (lowerSlug === 'relationship' || lowerSlug === 'relationships' || (category.id === 'cat_relationship' && !category.parentId)) {
    cleanSlug = 'relationships';
  }
  const catId = category.id;
  
  const parent = category.parentId && category.parentId !== catId
    ? findParentCategory(category as Category, categories)
    : undefined;

  if (parent && parent.slug) {
    let cleanParentSlug = parent.slug.replace(/^\/+|\/+$/g, '').trim();
    if (cleanParentSlug.toLowerCase() === 'food' || cleanParentSlug.toLowerCase() === 'food-wine' || (parent.id === 'cat_food' && !parent.parentId)) {
      cleanParentSlug = 'food-wine';
    }
    if (cleanParentSlug && cleanParentSlug.toLowerCase() !== cleanSlug.toLowerCase()) {
      return `/${cleanParentSlug}/${cleanSlug}`;
    }
  }

  return `/${cleanSlug}`;
}

/** Build a canonical archive URL for a post's displayed category. */
export function getPostCategoryUrl(post: Post, categories: Category[]): string {
  const category = post.subCategory || post.category;
  const knownCategory = categories.find((candidate) => candidate.id === category.id);
  return getCategoryUrl(knownCategory || category, categories);
}

/**
 * Recursively collect all descendant category IDs for a given category ID.
 * Supports unlimited category nesting depth (Parent -> Child -> Grandchild -> Great Grandchild, etc.).
 */
export function getDescendantCategoryIds(
  categoryId: string,
  categories: { id: string; parentId?: string | null; slug?: string; name?: string }[]
): string[] {
  const descendants: string[] = [];
  const visited = new Set<string>([categoryId]);

  function collect(parentCatId: string) {
    for (const cat of categories) {
      const parent = findParentCategory(cat, categories);
      if (parent?.id === parentCatId && !visited.has(cat.id)) {
        visited.add(cat.id);
        descendants.push(cat.id);
        collect(cat.id);
      }
    }
  }

  collect(categoryId);
  return descendants;
}

/**
 * Get all category IDs in a category hierarchy branch (current category ID + all descendant category IDs).
 */
export function getCategoryTreeIds(
  categoryId: string,
  categories: { id: string; parentId?: string | null }[]
): string[] {
  return [categoryId, ...getDescendantCategoryIds(categoryId, categories)];
}

/**
 * Filter and deduplicate posts belonging to a category or any of its descendant categories.
 * Works dynamically for any parent/main category without hard-coding category names.
 */
export function filterPostsForCategoryTree(
  currentCategory: Category | { id: string; slug?: string },
  categories: Category[],
  allPosts: Post[]
): Post[] {
  const treeIds = new Set(getCategoryTreeIds(currentCategory.id, categories));

  // Collect all category slugs in this hierarchy branch for robust slug-based matching
  const treeSlugs = new Set<string>();
  if (currentCategory.slug) {
    const s = currentCategory.slug.toLowerCase().trim();
    treeSlugs.add(s);
    if (s === 'food' || s === 'food-wine') {
      treeSlugs.add('food');
      treeSlugs.add('food-wine');
    }
  }
  for (const catId of treeIds) {
    const found = categories.find((c) => c.id === catId);
    if (found?.slug) {
      const s = found.slug.toLowerCase().trim();
      treeSlugs.add(s);
      if (s === 'food' || s === 'food-wine') {
        treeSlugs.add('food');
        treeSlugs.add('food-wine');
      }
    }
  }

  const seenPostIds = new Set<string>();
  const result: Post[] = [];

  for (const post of allPosts) {
    if (seenPostIds.has(post.id)) continue;

    const matchesId =
      (post.categoryId && treeIds.has(post.categoryId)) ||
      (post.subCategoryId && treeIds.has(post.subCategoryId)) ||
      (post.category?.id && treeIds.has(post.category.id)) ||
      (post.subCategory?.id && treeIds.has(post.subCategory.id));

    const pCatSlug = post.category?.slug?.toLowerCase().trim();
    const pSubCatSlug = post.subCategory?.slug?.toLowerCase().trim();

    const matchesSlug =
      (pCatSlug && treeSlugs.has(pCatSlug)) ||
      (pSubCatSlug && treeSlugs.has(pSubCatSlug));

    if (matchesId || matchesSlug) {
      seenPostIds.add(post.id);
      result.push(post);
    }
  }

  return result;
}
