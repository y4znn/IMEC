'use client';

import { useState } from 'react';

interface NationalVision {
  id: string;
  country: string;
  vision: string;
  explanation: string;
  announcedDate: string;
  announcedNote?: string;
}

const NATIONAL_VISIONS: NationalVision[] = [
  {
    id: 'india-viksit',
    country: 'India',
    vision: 'Viksit Bharat @2047',
    explanation:
      'Blueprint to transform India into a developed economy by its 100th year of independence through manufacturing, exports, and digital public infrastructure.',
    announcedDate: 'Dec 11, 2023',
    announcedNote: 'Formal launch; initiated 2022–2023',
  },
  {
    id: 'india-maritime',
    country: 'India',
    vision: 'Maritime India Vision 2030',
    explanation:
      '10-year plan to overhaul ports, boost cargo capacity to 2,600M tonnes, and build mega-transshipment hubs (e.g., Vadhavan) to anchor global trade.',
    announcedDate: 'Nov 2020',
  },
  {
    id: 'uae-2031',
    country: 'UAE',
    vision: 'We the UAE 2031',
    explanation:
      'National strategy to double GDP, position the UAE as a premier global trade/logistics hub, and lead in AI, cloud, and digital economy exports.',
    announcedDate: 'Nov 22, 2022',
  },
  {
    id: 'ksa-2030',
    country: 'Saudi Arabia',
    vision: 'Saudi Vision 2030',
    explanation:
      'Economic diversification away from oil by turning KSA into a tri-continental logistics, green hydrogen, and regional cloud/data center hub.',
    announcedDate: 'Apr 25, 2016',
  },
  {
    id: 'jordan-emv',
    country: 'Jordan',
    vision: 'Economic Modernization Vision (2022–2033)',
    explanation:
      '10-year roadmap targeting 1 million new jobs and 5.6% GDP growth by turning Jordan into a regional transit, logistics, and Levant digital buffer hub.',
    announcedDate: 'Jun 6, 2022',
    announcedNote: 'Runs through 2033',
  },
  {
    id: 'israel-2048',
    country: 'Israel',
    vision: 'Israel 2048 Vision',
    explanation:
      'Centennial strategic frameworks focused on integrating Israel as a regional tech, cybersecurity, and Mediterranean-Red Sea land-bridge hub by its 100th year.',
    announcedDate: '2023–2026',
    announcedNote: '75th-anniversary & centennial policy initiatives',
  },
  {
    id: 'eu-gateway',
    country: 'European Union',
    vision: 'EU Global Gateway (2021–2027 / 2030)',
    explanation:
      '€300B strategy to build trusted, sustainable physical and digital infrastructure worldwide, securing European digital sovereignty and supply chains.',
    announcedDate: 'Dec 1, 2021',
    announcedNote: 'Aligned with 2030 Digital Decade',
  },
];

const COUNTRIES = [
  'All',
  'India',
  'UAE',
  'Saudi Arabia',
  'Jordan',
  'Israel',
  'European Union',
] as const;

export default function NationalVisionsSection() {
  const [activeCountry, setActiveCountry] = useState<string>('All');

  const visibleRows =
    activeCountry === 'All'
      ? NATIONAL_VISIONS
      : NATIONAL_VISIONS.filter((item) => item.country === activeCountry);

  return (
    <section aria-labelledby="visions-heading" className="w-full max-w-5xl mx-auto">
      {/* Header */}
      <div className="border-b border-gray-300 pb-5 mb-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-gray-500 mb-2">
          Strategic Alignment
        </p>
        <h2
          id="visions-heading"
          className="font-serif text-2xl md:text-3xl font-semibold text-gray-900 tracking-tight leading-snug"
        >
          Why Did These Countries Join?
        </h2>
        <p className="font-serif text-sm md:text-[15px] text-gray-600 mt-1">
          National Visions &amp; Strategic Interests
        </p>
      </div>

      {/* Country Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter national visions by country"
        className="flex flex-wrap gap-1.5 mb-5"
      >
        {COUNTRIES.map((country) => {
          const isActive = activeCountry === country;
          return (
            <button
              key={country}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveCountry(country)}
              className={`px-3 py-1.5 border font-mono text-[10px] uppercase tracking-[0.14em] transition-colors cursor-pointer rounded-none ${
                isActive
                  ? 'bg-gray-900 text-white border-gray-900'
                  : 'bg-white text-gray-600 border-gray-300 hover:border-gray-900 hover:text-gray-900'
              }`}
            >
              {country}
            </button>
          );
        })}
      </div>

      {/* Desktop Editorial Ledger */}
      <div className="hidden md:block bg-white border border-gray-300 rounded-none overflow-hidden">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-300 font-mono text-[9.5px] uppercase tracking-[0.14em] text-gray-500">
              <th className="py-3 px-4 font-semibold w-[140px]">Country</th>
              <th className="py-3 px-4 font-semibold w-[220px]">Vision / Project</th>
              <th className="py-3 px-4 font-semibold">Strategic Interest</th>
              <th className="py-3 px-4 font-semibold text-right w-[175px]">Announced</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {visibleRows.map((item) => (
              <tr
                key={item.id}
                className="align-top hover:bg-gray-50/80 transition-colors"
              >
                <td className="py-4 px-4 font-mono text-[11px] uppercase tracking-[0.1em] text-gray-900 font-semibold">
                  {item.country}
                </td>
                <td className="py-4 px-4 font-serif text-[15px] font-semibold text-gray-900 leading-snug">
                  {item.vision}
                </td>
                <td className="py-4 px-4 font-sans text-[13px] text-gray-700 leading-relaxed">
                  {item.explanation}
                </td>
                <td className="py-4 px-4 text-right font-mono tabular-nums">
                  <div className="text-[11px] text-gray-900 font-medium">
                    {item.announcedDate}
                  </div>
                  {item.announcedNote && (
                    <div className="text-[9.5px] text-gray-500 mt-1 leading-snug font-sans">
                      {item.announcedNote}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Ledger */}
      <div className="md:hidden bg-white border border-gray-300 rounded-none divide-y divide-gray-200">
        {visibleRows.map((item) => (
          <article key={item.id} className="p-4 space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] font-semibold text-gray-900">
                {item.country}
              </span>
              <span className="font-mono text-[10px] text-gray-500 tabular-nums">
                {item.announcedDate}
              </span>
            </div>
            <h3 className="font-serif text-[16px] font-semibold text-gray-900 leading-snug">
              {item.vision}
            </h3>
            <p className="font-sans text-[13px] text-gray-700 leading-relaxed">
              {item.explanation}
            </p>
            {item.announcedNote && (
              <p className="font-mono text-[9.5px] text-gray-500 pt-0.5">
                {item.announcedNote}
              </p>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
