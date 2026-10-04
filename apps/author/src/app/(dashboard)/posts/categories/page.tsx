import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { getCategories } from '@/db/repository';
import { FolderTree, Plus, ArrowLeft, Layers, Hash } from 'lucide-react';

import { getFrontendUrl } from '@/lib/urls';

export const dynamic = 'force-dynamic';

export default async function AuthorCategoriesPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`${getFrontendUrl('/login')}?from=author`);
  }

  const categories = await getCategories();

  const rootCategories = categories.filter((c) => !c.parentId);
  const childMap = new Map<string, typeof categories>();
  categories.forEach((c) => {
    if (c.parentId) {
      const list = childMap.get(c.parentId) || [];
      list.push(c);
      childMap.set(c.parentId, list);
    }
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#FFFDFC] border border-[#E5E0DA] rounded-2xl p-5 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <Link
              href="/posts/all-posts"
              className="p-1.5 rounded-lg border border-[#DDD6D0] hover:bg-[#F3F0EC] text-[#6B625C] transition"
              title="Back to All Posts"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <h1 className="font-serif text-xl sm:text-2xl font-bold text-[#171717] tracking-tight">
              Editorial Categories & Topics
            </h1>
          </div>
          <p className="text-xs text-[#6B625C] mt-1 ml-8">
            Explore approved publishing categories and topics for your articles.
          </p>
        </div>

        <Link
          href="/posts/all-posts/add-post"
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#EC008C] hover:bg-pink-600 text-white text-xs font-bold rounded-xl shadow-xs transition"
        >
          <Plus className="w-4 h-4" />
          <span>Write Article</span>
        </Link>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {rootCategories.map((cat) => {
          const subcats = childMap.get(cat.id) || [];
          return (
            <div
              key={cat.id}
              className="bg-[#FFFDFC] border border-[#E5E0DA] rounded-2xl p-5 space-y-4 hover:border-[#EC008C]/40 transition shadow-xs flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: cat.color || '#EC008C' }}
                    />
                    <h2 className="font-bold text-sm text-[#171717]">{cat.name}</h2>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#F3F0EC] text-[#6B625C] border border-[#E5E0DA]">
                    /{cat.slug}
                  </span>
                </div>

                {cat.description && (
                  <p className="text-xs text-[#6B625C] leading-relaxed line-clamp-2">
                    {cat.description}
                  </p>
                )}

                {subcats.length > 0 && (
                  <div className="pt-2 border-t border-[#E5E0DA] space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C827A] block">
                      Subcategories ({subcats.length})
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {subcats.map((sub) => (
                        <span
                          key={sub.id}
                          className="text-[11px] px-2 py-0.5 rounded-md bg-[#F8F6F3] text-[#171717] border border-[#DDD6D0]"
                        >
                          {sub.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#E5E0DA] flex items-center justify-between text-xs">
                <Link
                  href={`/posts/all-posts?categoryId=${cat.id}`}
                  className="text-stone-600 hover:text-[#EC008C] font-medium"
                >
                  View My Posts
                </Link>
                <Link
                  href={`/posts/all-posts/add-post?categoryId=${cat.id}`}
                  className="text-[#EC008C] hover:underline font-bold"
                >
                  Write in this +
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
