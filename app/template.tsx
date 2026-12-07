'use client';

import { usePathname } from 'next/navigation';

export default function Template({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const isMapPage = pathname === '/map';

    return (
        <div
            className={`w-full h-full min-h-[85vh] rounded-none ${isMapPage
                ? 'bg-transparent border-transparent'
                : 'bg-white border border-gray-300 p-6 lg:p-8'
                }`}
        >
            {children}
        </div>
    );
}
