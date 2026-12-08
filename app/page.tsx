'use client';

import IntelligencePulse from '@/components/IntelligencePulse';
import NationalVisionsSection from '@/components/NationalVisionsSection';

export default function GeoeconomicIntelligenceTerminal() {
    return (
        <div className="w-full min-h-screen bg-gray-50 font-serif text-gray-900 pt-16 pb-20">
            <div className="max-w-5xl mx-auto px-4 md:px-8 flex flex-col items-center">
                <div className="text-center mb-12 max-w-4xl">
                    <h1 className="text-4xl md:text-5xl font-sans font-bold tracking-tighter uppercase leading-none mb-4">
                        India Middle East Europe Economic Corridor Radar
                    </h1>
                </div>

                <div className="mb-16 flex justify-center w-full">
                    <IntelligencePulse />
                </div>

                <NationalVisionsSection />
            </div>
        </div>
    );
}
