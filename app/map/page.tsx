'use client';

import dynamic from 'next/dynamic';

// Dynamically import the WebGL map component — client-side only
const ImecMap = dynamic(() => import('@/components/ImecMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-screen flex items-center justify-center bg-gray-50 font-mono text-gray-500 uppercase tracking-[0.16em] text-[10px]">
      <span>Loading map...</span>
    </div>
  ),
});

export default function MapPage() {
  return (
    <div className="fixed inset-0 z-[9999] bg-gray-50 overflow-hidden">
      <ImecMap />
    </div>
  );
}
