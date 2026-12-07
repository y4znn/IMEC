'use client';

import dynamic from 'next/dynamic';

// Dynamically import the WebGL map component — client-side only
const ImecMap = dynamic(() => import('@/components/ImecMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-screen flex items-center justify-center bg-[#f4f5f7] font-mono text-slate-500 uppercase tracking-[0.2em] text-[10px]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-6 h-6 border-2 border-slate-200 border-t-slate-700 rounded-full animate-spin" />
        <span>Initializing IMEC Corridor Cartography...</span>
      </div>
    </div>
  ),
});

export default function MapPage() {
  return (
    <div className="fixed inset-0 z-[9999] bg-[#f4f5f7] overflow-hidden">
      <ImecMap />
    </div>
  );
}
