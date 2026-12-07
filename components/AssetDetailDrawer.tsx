'use client';

import React from 'react';
import { X } from 'lucide-react';
import {
  ASSET_KIND_LABELS,
  type CorridorAsset,
} from '@/data/imec-corridor';

interface AssetDetailDrawerProps {
  asset: CorridorAsset | null;
  isDark: boolean;
  onClose: () => void;
  onFocus: (asset: CorridorAsset) => void;
}

const PILLAR_ROMAN: Record<CorridorAsset['pillar'], string> = {
  transport: 'I. Transport & Logistics',
  digital: 'II. Digital Connectivity',
  energy: 'III. Energy Integration',
  security: 'IV. Security & Chokepoints',
};

function SpecRow({
  label,
  value,
  isDark,
}: {
  label: string;
  value: string;
  isDark: boolean;
}) {
  return (
    <div
      className={`py-2.5 border-b last:border-b-0 flex flex-col gap-1 ${
        isDark ? 'border-neutral-800' : 'border-gray-200'
      }`}
    >
      <dt
        className={`font-mono text-[9.5px] uppercase tracking-[0.12em] ${
          isDark ? 'text-neutral-400' : 'text-gray-500'
        }`}
      >
        {label}
      </dt>
      <dd
        className={`text-[13px] leading-snug font-sans ${
          isDark ? 'text-neutral-100' : 'text-gray-900'
        }`}
      >
        {value}
      </dd>
    </div>
  );
}

export default function AssetDetailDrawer({
  asset,
  isDark,
  onClose,
  onFocus,
}: AssetDetailDrawerProps) {
  if (!asset) return null;

  const surface = isDark
    ? 'bg-[#111318] text-neutral-100 border-neutral-800'
    : 'bg-white text-gray-900 border-gray-300';

  const subSurface = isDark
    ? 'bg-[#171a21] border-neutral-800'
    : 'bg-gray-50 border-gray-200';

  const rule = isDark ? 'border-neutral-800' : 'border-gray-300';
  const muted = isDark ? 'text-neutral-400' : 'text-gray-500';
  const prose = isDark ? 'text-neutral-300' : 'text-gray-700';

  return (
    <aside
      aria-label="Asset specification"
      className={`fixed md:static inset-x-0 bottom-0 z-[460] max-h-[62vh] md:max-h-none md:w-[368px] md:h-full shrink-0 border-t md:border-t-0 md:border-l flex flex-col overflow-hidden pointer-events-auto rounded-none ${surface}`}
    >
      {/* Header */}
      <div className={`px-5 pt-4 pb-4 border-b shrink-0 ${rule}`}>
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className={`font-mono text-[9.5px] uppercase tracking-[0.14em] ${muted}`}>
            {ASSET_KIND_LABELS[asset.kind]}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className={`p-1 border border-transparent transition-colors cursor-pointer ${
              isDark
                ? 'text-neutral-400 hover:text-white hover:border-neutral-700'
                : 'text-gray-500 hover:text-gray-900 hover:border-gray-300'
            }`}
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <h2 className="font-serif font-semibold text-[19px] leading-snug tracking-tight">
          {asset.name}
        </h2>
        <p className={`font-mono text-[9.5px] uppercase tracking-[0.12em] mt-1 ${muted}`}>
          {PILLAR_ROMAN[asset.pillar]}
        </p>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5 brutalist-scrollbar">
        {/* Port */}
        {asset.kind === 'port' && (
          <>
            <div className={`grid grid-cols-2 border ${subSurface}`}>
              <div className={`p-3 border-r ${isDark ? 'border-neutral-800' : 'border-gray-200'}`}>
                <div className={`font-mono text-[9px] uppercase tracking-[0.12em] ${muted}`}>
                  Max Capacity
                </div>
                <div className="font-mono text-[13px] font-semibold mt-1">
                  {asset.maxAnnualCapacity}
                </div>
              </div>
              <div className="p-3">
                <div className={`font-mono text-[9px] uppercase tracking-[0.12em] ${muted}`}>
                  Expansion Need
                </div>
                <div className="font-sans text-[12px] font-medium mt-1 leading-snug">
                  {asset.expansionNeed}
                </div>
              </div>
            </div>
            <dl>
              <SpecRow label="Country" value={asset.country} isDark={isDark} />
              <SpecRow
                label="Classification"
                value={
                  asset.role === 'core'
                    ? 'IMEC Stakeholder Port (Table 2)'
                    : asset.role === 'hormuz-bypass'
                      ? 'Oman Bypass Node — Outside Strait of Hormuz (Non-IMEC)'
                      : 'Levantine Port — Not Integrated into IMEC (p. 13)'
                }
                isDark={isDark}
              />
              <SpecRow label="Cargo Profile" value={asset.cargoType} isDark={isDark} />
              <SpecRow label="Ownership & Operators" value={asset.ownershipOperators} isDark={isDark} />
            </dl>
            <p className={`font-serif text-[13.5px] leading-relaxed ${prose}`}>
              {asset.strategicNotes}
            </p>
          </>
        )}

        {/* Maritime Leg */}
        {asset.kind === 'maritime-leg' && (
          <>
            <dl>
              <SpecRow label="Status" value={asset.status} isDark={isDark} />
              <SpecRow label="Route" value={asset.routeSummary} isDark={isDark} />
            </dl>
            <p className={`font-serif text-[13.5px] leading-relaxed ${prose}`}>
              {asset.strategicNotes}
            </p>
          </>
        )}

        {/* Rail Hub */}
        {asset.kind === 'rail-hub' && (
          <>
            <dl>
              <SpecRow label="Location" value={asset.country} isDark={isDark} />
              <SpecRow label="Function" value={asset.hubType} isDark={isDark} />
              <SpecRow label="Status" value={asset.status} isDark={isDark} />
            </dl>
            <p className={`font-serif text-[13.5px] leading-relaxed ${prose}`}>
              {asset.strategicNotes}
            </p>
          </>
        )}

        {/* Railway */}
        {asset.kind === 'railway' && (
          <>
            <div className={`p-3 border ${subSurface}`}>
              <div className={`font-mono text-[9px] uppercase tracking-[0.12em] ${muted}`}>
                Operational Status (Table 3)
              </div>
              <div
                className={`font-mono text-[12px] font-semibold mt-1 ${
                  asset.operationalStatus === 'built'
                    ? isDark
                      ? 'text-neutral-100'
                      : 'text-gray-900'
                    : asset.operationalStatus === 'under-construction'
                      ? isDark
                        ? 'text-amber-300'
                        : 'text-[#9a6324]'
                      : isDark
                        ? 'text-red-400'
                        : 'text-[#9b2226]'
                }`}
              >
                {asset.statusLabel}
              </div>
            </div>
            <dl>
              <SpecRow label="Country / Section" value={asset.countrySection} isDark={isDark} />
              <SpecRow label="Freight Capacity" value={asset.capacity} isDark={isDark} />
            </dl>
            <p className={`font-serif text-[13.5px] leading-relaxed ${prose}`}>
              {asset.details}
            </p>
          </>
        )}

        {/* Subsea Cable */}
        {asset.kind === 'subsea-cable' && (
          <>
            <div className={`grid grid-cols-2 border ${subSurface}`}>
              <div className={`p-3 border-r ${isDark ? 'border-neutral-800' : 'border-gray-200'}`}>
                <div className={`font-mono text-[9px] uppercase tracking-[0.12em] ${muted}`}>
                  Design Capacity
                </div>
                <div className="font-mono text-[13px] font-semibold mt-1">
                  {asset.designCapacity}
                </div>
              </div>
              <div className="p-3">
                <div className={`font-mono text-[9px] uppercase tracking-[0.12em] ${muted}`}>
                  Supplier
                </div>
                <div className="font-sans text-[12px] font-medium mt-1">
                  {asset.supplier}
                </div>
              </div>
            </div>
            <dl>
              <SpecRow label="Route (Table 4)" value={asset.route} isDark={isDark} />
              <SpecRow label="Ownership" value={asset.ownership} isDark={isDark} />
              <SpecRow label="Status" value={asset.status} isDark={isDark} />
            </dl>
            <p className={`font-serif text-[13.5px] leading-relaxed ${prose}`}>
              {asset.strategicNotes}
            </p>
          </>
        )}

        {/* Data Centre */}
        {asset.kind === 'data-center' && (
          <>
            <div className={`grid grid-cols-2 border ${subSurface}`}>
              <div className={`p-3 border-r ${isDark ? 'border-neutral-800' : 'border-gray-200'}`}>
                <div className={`font-mono text-[9px] uppercase tracking-[0.12em] ${muted}`}>
                  Operational IT Load
                </div>
                <div className="font-mono text-[13px] font-semibold mt-1">
                  {asset.operationalItLoadMW}
                </div>
              </div>
              <div className="p-3">
                <div className={`font-mono text-[9px] uppercase tracking-[0.12em] ${muted}`}>
                  2030 Outlook
                </div>
                <div className="font-mono text-[12px] font-semibold mt-1">
                  {asset.outlook2030MW}
                </div>
              </div>
            </div>
            <dl>
              <SpecRow label="Primary Hubs" value={asset.primaryHubs} isDark={isDark} />
            </dl>
            <p className={`font-serif text-[13.5px] leading-relaxed ${prose}`}>
              {asset.strategicNotes}
            </p>
            {asset.aiHubLawCategories && (
              <div className={`border p-3 space-y-2.5 ${subSurface}`}>
                <div className={`font-mono text-[9.5px] uppercase tracking-[0.12em] ${muted}`}>
                  Table 6 — Draft Global AI Hub Law
                </div>
                {asset.aiHubLawCategories.map((cat) => (
                  <div
                    key={cat.category}
                    className={`pt-2 border-t first:border-t-0 first:pt-0 text-[12px] ${
                      isDark ? 'border-neutral-800' : 'border-gray-200'
                    }`}
                  >
                    <div className="font-sans font-semibold">
                      {cat.category} ({cat.operator})
                    </div>
                    <div className={`font-sans text-[11.5px] mt-0.5 ${muted}`}>
                      {cat.purpose} — {cat.jurisdiction}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* 2026 Cloud Incident */}
        {asset.kind === 'cloud-incident' && (
          <>
            <div
              className={`p-3 border ${
                isDark
                  ? 'border-red-900/70 bg-red-950/30 text-red-200'
                  : 'border-[#9b2226]/30 bg-red-50/50 text-[#7f1d1d]'
              }`}
            >
              <div className="font-mono text-[9.5px] uppercase tracking-[0.12em]">
                Table 7 — Reported Incident ({asset.date})
              </div>
              <div className="font-sans text-[12.5px] font-medium mt-1">
                {asset.location} — Attribution: {asset.attribution}
              </div>
            </div>
            <dl>
              <SpecRow label="Reported Target" value={asset.target} isDark={isDark} />
            </dl>
            <p className={`font-serif text-[13.5px] leading-relaxed ${prose}`}>
              {asset.strategicNotes}
            </p>
          </>
        )}

        {/* Energy Hub */}
        {asset.kind === 'energy-hub' && (
          <>
            <dl>
              <SpecRow label="Country" value={asset.region} isDark={isDark} />
              <SpecRow label="Category (Table 8A)" value={asset.hubCategory} isDark={isDark} />
              <SpecRow label="Renewable Infrastructure" value={asset.renewableInfrastructure} isDark={isDark} />
              <SpecRow label="Output Capacity" value={asset.outputCapacity} isDark={isDark} />
              <SpecRow label="Status" value={asset.status} isDark={isDark} />
            </dl>
            <p className={`font-serif text-[13.5px] leading-relaxed ${prose}`}>
              {asset.strategicNotes}
            </p>
          </>
        )}

        {/* Pipeline */}
        {asset.kind === 'pipeline' && (
          <>
            <dl>
              <SpecRow label="Type" value={asset.fuelType} isDark={isDark} />
              <SpecRow label="Route (Table 8B)" value={asset.route} isDark={isDark} />
              <SpecRow label="Status" value={asset.status} isDark={isDark} />
            </dl>
            <p className={`font-serif text-[13.5px] leading-relaxed ${prose}`}>
              {asset.strategicNotes}
            </p>
          </>
        )}

        {/* HVDC */}
        {asset.kind === 'hvdc' && (
          <>
            <div className={`p-3 border ${subSurface}`}>
              <div className={`font-mono text-[9px] uppercase tracking-[0.12em] ${muted}`}>
                Capacity (Table 9)
              </div>
              <div className="font-mono text-[13px] font-semibold mt-1">
                {asset.capacityMW}
              </div>
            </div>
            <dl>
              <SpecRow label="Route" value={asset.route} isDark={isDark} />
              <SpecRow label="Status" value={asset.status} isDark={isDark} />
            </dl>
            <p className={`font-serif text-[13.5px] leading-relaxed ${prose}`}>
              {asset.strategicNotes}
            </p>
          </>
        )}

        {/* Chokepoint */}
        {asset.kind === 'chokepoint' && (
          <>
            <dl>
              <SpecRow label="Exposed Infrastructure" value={asset.affectedPillars} isDark={isDark} />
            </dl>
            <p className={`font-serif text-[13.5px] leading-relaxed ${prose}`}>
              {asset.strategicNotes}
            </p>
          </>
        )}

        {/* Security Mechanism */}
        {asset.kind === 'security-mechanism' && (
          <>
            <dl>
              <SpecRow label="Participants" value={asset.participants} isDark={isDark} />
              <SpecRow label="Primary Role" value={asset.primaryRole} isDark={isDark} />
              <SpecRow label="Status & Limitations" value={asset.statusLimitation} isDark={isDark} />
              <SpecRow label="IMEC Relevance" value={asset.imecRelevance} isDark={isDark} />
            </dl>
          </>
        )}
      </div>

      {/* Footer */}
      <div className={`px-5 py-3 border-t flex items-center justify-between gap-3 shrink-0 ${rule}`}>
        <span className={`font-mono text-[9px] uppercase tracking-[0.12em] ${muted}`}>
          Source: Ghosn (June 2026)
        </span>
        <button
          type="button"
          onClick={() => onFocus(asset)}
          className={`px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors cursor-pointer rounded-none ${
            isDark
              ? 'bg-neutral-100 text-neutral-950 hover:bg-white'
              : 'bg-gray-900 text-white hover:bg-black'
          }`}
        >
          Center View
        </button>
      </div>
    </aside>
  );
}
