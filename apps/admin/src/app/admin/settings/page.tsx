'use client';

import React, { Suspense } from 'react';
import { SettingsManager } from '@/components/admin/SettingsManager';
import { RefreshCw } from 'lucide-react';

export default function AdminSettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-[#FFFDFC] border border-[#E5E0DA] rounded-xl p-12 text-center text-[#6B625C] text-xs flex items-center justify-center gap-2">
          <RefreshCw className="w-4 h-4 animate-spin text-[#EC008C]" /> Loading settings...
        </div>
      }
    >
      <SettingsManager />
    </Suspense>
  );
}

