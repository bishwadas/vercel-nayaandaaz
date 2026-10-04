'use client';

import React from 'react';

export function GoBackButton() {
  const handleGoBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      window.history.back();
    } else if (typeof window !== 'undefined') {
      window.location.href = '/';
    }
  };

  return (
    <button
      type="button"
      onClick={handleGoBack}
      className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3 bg-white hover:bg-stone-50 active:bg-stone-100 text-stone-800 font-semibold text-sm sm:text-base rounded-full border border-stone-300 shadow-sm hover:border-stone-400 transition-all duration-200 transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-offset-2 cursor-pointer"
    >
      Go Back
    </button>
  );
}
