'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Crosshair,
  Anchor,
  TrainFront,
  Cable,
  Server,
  AlertTriangle,
  Zap,
  Shield,
  Flame,
  Navigation,
  MapPin,
} from 'lucide-react';
import {
  ASSET_KIND_LABELS,
  PILLAR_LABELS,
  type CorridorAsset,
} from '@/data/imec-corridor';

interface AssetDetailDrawerProps {
  asset: CorridorAsset | null;
  isDark: boolean;
  onClose: () => void;
  onFocus: (asset: CorridorAsset) => void;
}

function getAssetIcon(kind: CorridorAsset['kind']) {
  switch (kind) {
    case 'port':
      return <Anchor className="w-3.5 h-3.5" />;
    case 'maritime-leg':
      return <Navigation className="w-3.5 h-3.5" />;
    case 'railway':
    case 'rail-hub':
      return <TrainFront className="w-3.5 h-3.5" />;
    case 'subsea-cable':
      return <Cable className="w-3.5 h-3.5" />;
    case 'data-center':
      return <Server className="w-3.5 h-3.5" />;
    case 'cloud-incident':
      return <Flame className="w-3.5 h-3.5" />;
    case 'energy-hub':
    case 'pipeline':
    case 'hvdc':
      return <Zap className="w-3.5 h-3.5" />;
    case 'chokepoint':
      return <AlertTriangle className="w-3.5 h-3.5" />;
    case 'security-mechanism':
      return <Shield className="w-3.5 h-3.5" />;
  }
}

function getPillarAccent(pillar: CorridorAsset['pillar'], isDark: boolean) {
  switch (pillar) {
    case 'transport':
      return isDark
        ? 'bg-sky-500/15 text-sky-300 border-sky-500/30'
        : 'bg-slate-900/5 text-slate-800 border-slate-300';
    case 'digital':
      return isDark
        ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
        : 'bg-sky-50 text-sky-800 border-sky-200';
    case 'energy':
      return isDark
        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
        : 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'security':
      return isDark
        ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
        : 'bg-rose-50 text-rose-800 border-rose-200';
  }
}

function DetailRow({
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
      className={`py-2.5 border-b last:border-b-0 flex flex-col gap-0.5 ${
        isDark ? 'border-slate-800/80' : 'border-slate-200/70'
      }`}
    >
      <span
        className={`font-mono text-[9px] uppercase tracking-[0.14em] font-semibold ${
          isDark ? 'text-slate-400' : 'text-slate-500'
        }`}
      >
        {label}
      </span>
      <span
        className={`text-[12.5px] leading-relaxed font-sans ${
          isDark ? 'text-slate-100' : 'text-slate-800'
        }`}
      >
        {value}
      </span>
    </div>
  );
}

export default function AssetDetailDrawer({
  asset,
  isDark,
  onClose,
  onFocus,
}: AssetDetailDrawerProps) {
  const surface = isDark
    ? 'bg-slate-950/88 text-slate-100 border-slate-800/90'
    : 'bg-white/90 text-slate-900 border-slate-200/90';

  const cardBg = isDark
    ? 'bg-slate-900/70 border-slate-800'
    : 'bg-slate-50/90 border-slate-200/80';

  const mutedText = isDark ? 'text-slate-400' : 'text-slate-500';

  return (
    <AnimatePresence>
      {asset && (
        <motion.aside
          key={asset.id}
          initial={{ opacity: 0, y: 24, x: 0 }}
          animate={{ opacity: 1, y: 0, x: 0 }}
          exit={{ opacity: 0, y: 24, x: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          aria-label="Asset intelligence details"
          className={`fixed z-[460] backdrop-blur-xl border shadow-2xl flex flex-col overflow-hidden pointer-events-auto
            inset-x-3 bottom-3 max-h-[60vh] rounded-xl
            md:inset-x-auto md:top-16 md:bottom-4 md:right-4 md:w-[376px] md:max-h-none md:rounded-xl
            ${surface}`}
        >
          {/* Header */}
          <div
            className={`px-5 pt-4 pb-3.5 border-b flex flex-col gap-2 shrink-0 ${
              isDark ? 'border-slate-800/90' : 'border-slate-200/80'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border font-mono text-[9px] uppercase tracking-[0.14em] font-semibold ${getPillarAccent(
                  asset.pillar,
                  isDark
                )}`}
              >
                {getAssetIcon(asset.kind)}
                {ASSET_KIND_LABELS[asset.kind]}
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close detail panel"
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  isDark
                    ? 'text-slate-400 hover:text-white hover:bg-slate-800'
                    : 'text-slate-400 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <h2 className="font-serif font-bold text-[17px] leading-snug tracking-tight">
                {asset.name}
              </h2>
              <p className={`font-mono text-[9.5px] uppercase tracking-[0.12em] mt-1 ${mutedText}`}>
                {PILLAR_LABELS[asset.pillar]}
              </p>
            </div>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 brutalist-scrollbar">
            {/* Port Details (Table 2 + Levantine Table) */}
            {asset.kind === 'port' && (
              <>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className={`p-3 rounded-lg border ${cardBg}`}>
                    <div className={`font-mono text-[8.5px] uppercase tracking-wider ${mutedText}`}>
                      Max Annual Capacity
                    </div>
                    <div className="font-mono text-[13px] font-bold mt-1">
                      {asset.maxAnnualCapacity}
                    </div>
                  </div>
                  <div className={`p-3 rounded-lg border ${cardBg}`}>
                    <div className={`font-mono text-[8.5px] uppercase tracking-wider ${mutedText}`}>
                      Expansion Need
                    </div>
                    <div className="font-sans text-[11.5px] font-semibold mt-1 leading-snug">
                      {asset.expansionNeed}
                    </div>
                  </div>
                </div>
                <div>
                  <DetailRow label="Country" value={asset.country} isDark={isDark} />
                  <DetailRow
                    label="Corridor Role"
                    value={
                      asset.role === 'core'
                        ? 'Core IMEC Stakeholder Port (Table 2)'
                        : asset.role === 'hormuz-bypass'
                          ? 'Arabian Sea / Strait of Hormuz Bypass Node (Oman — Non-IMEC)'
                          : 'Additional Levantine Port (Not Integrated into IMEC, p. 13)'
                    }
                    isDark={isDark}
                  />
                  <DetailRow label="Cargo Type" value={asset.cargoType} isDark={isDark} />
                  <DetailRow
                    label="Ownership & Operators"
                    value={asset.ownershipOperators}
                    isDark={isDark}
                  />
                  <DetailRow label="2026 Assessment" value={asset.strategicNotes} isDark={isDark} />
                </div>
              </>
            )}

            {/* Maritime Leg Details */}
            {asset.kind === 'maritime-leg' && (
              <div>
                <DetailRow label="Operational Status" value={asset.status} isDark={isDark} />
                <DetailRow label="Corridor Route" value={asset.routeSummary} isDark={isDark} />
                <DetailRow label="Strategic Assessment" value={asset.strategicNotes} isDark={isDark} />
              </div>
            )}

            {/* Rail Hub Details */}
            {asset.kind === 'rail-hub' && (
              <div>
                <DetailRow label="Country / Interface" value={asset.country} isDark={isDark} />
                <DetailRow label="Hub Type" value={asset.hubType} isDark={isDark} />
                <DetailRow label="Operational Status" value={asset.status} isDark={isDark} />
                <DetailRow label="Strategic Notes" value={asset.strategicNotes} isDark={isDark} />
              </div>
            )}

            {/* Railway Segment Details (Table 3) */}
            {asset.kind === 'railway' && (
              <>
                <div className={`p-3 rounded-lg border ${cardBg}`}>
                  <div className={`font-mono text-[8.5px] uppercase tracking-wider ${mutedText}`}>
                    Operational Status (Table 3)
                  </div>
                  <div
                    className={`font-mono text-[11.5px] font-bold mt-1 ${
                      asset.operationalStatus === 'built'
                        ? isDark
                          ? 'text-emerald-300'
                          : 'text-emerald-700'
                        : asset.operationalStatus === 'under-construction'
                          ? isDark
                            ? 'text-amber-300'
                            : 'text-amber-700'
                          : isDark
                            ? 'text-rose-300'
                            : 'text-rose-700'
                    }`}
                  >
                    {asset.statusLabel}
                  </div>
                </div>
                <div>
                  <DetailRow label="Country / Section" value={asset.countrySection} isDark={isDark} />
                  <DetailRow label="Freight Capacity" value={asset.capacity} isDark={isDark} />
                  <DetailRow label="Railway Details" value={asset.details} isDark={isDark} />
                </div>
              </>
            )}

            {/* Subsea Cable Details (Table 4) */}
            {asset.kind === 'subsea-cable' && (
              <>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className={`p-3 rounded-lg border ${cardBg}`}>
                    <div className={`font-mono text-[8.5px] uppercase tracking-wider ${mutedText}`}>
                      Design Capacity
                    </div>
                    <div className="font-mono text-[13px] font-bold mt-1">
                      {asset.designCapacity}
                    </div>
                  </div>
                  <div className={`p-3 rounded-lg border ${cardBg}`}>
                    <div className={`font-mono text-[8.5px] uppercase tracking-wider ${mutedText}`}>
                      Supplier
                    </div>
                    <div className="font-sans text-[12px] font-semibold mt-1">
                      {asset.supplier}
                    </div>
                  </div>
                </div>
                <div>
                  <DetailRow label="Route (Table 4)" value={asset.route} isDark={isDark} />
                  <DetailRow label="Ownership / Consortium" value={asset.ownership} isDark={isDark} />
                  <DetailRow label="Status" value={asset.status} isDark={isDark} />
                  <DetailRow label="Resilience & Governance Note" value={asset.strategicNotes} isDark={isDark} />
                </div>
              </>
            )}

            {/* Data Centre Ecosystem Details (Table 5 + Table 6) */}
            {asset.kind === 'data-center' && (
              <>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className={`p-3 rounded-lg border ${cardBg}`}>
                    <div className={`font-mono text-[8.5px] uppercase tracking-wider ${mutedText}`}>
                      Operational IT Load
                    </div>
                    <div className="font-mono text-[13px] font-bold mt-1">
                      {asset.operationalItLoadMW}
                    </div>
                  </div>
                  <div className={`p-3 rounded-lg border ${cardBg}`}>
                    <div className={`font-mono text-[8.5px] uppercase tracking-wider ${mutedText}`}>
                      2030 Outlook
                    </div>
                    <div className="font-mono text-[12px] font-bold mt-1">
                      {asset.outlook2030MW}
                    </div>
                  </div>
                </div>
                <div>
                  <DetailRow label="Primary Hubs" value={asset.primaryHubs} isDark={isDark} />
                  <DetailRow label="Ecosystem Analysis" value={asset.strategicNotes} isDark={isDark} />
                </div>
                {asset.aiHubLawCategories && (
                  <div className={`p-3 rounded-lg border space-y-2 ${cardBg}`}>
                    <div className={`font-mono text-[9px] uppercase tracking-wider font-bold ${mutedText}`}>
                      Table 6 · Draft Global AI Hub Law Categories
                    </div>
                    {asset.aiHubLawCategories.map((cat) => (
                      <div
                        key={cat.category}
                        className={`text-[11px] pt-1.5 border-t first:border-t-0 first:pt-0 ${
                          isDark ? 'border-slate-800' : 'border-slate-200'
                        }`}
                      >
                        <div className="font-semibold">{cat.category} — {cat.operator}</div>
                        <div className={`text-[10.5px] ${mutedText}`}>
                          {cat.purpose} · {cat.jurisdiction}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* 2026 Cloud Incident Details (Table 7) */}
            {asset.kind === 'cloud-incident' && (
              <>
                <div
                  className={`p-3 rounded-lg border ${
                    isDark
                      ? 'bg-rose-950/40 border-rose-800/60 text-rose-200'
                      : 'bg-rose-50 border-rose-200 text-rose-900'
                  }`}
                >
                  <div className="font-mono text-[9px] uppercase tracking-wider font-bold">
                    Table 7 · Reported Cloud Infrastructure Incident
                  </div>
                  <div className="text-[12px] font-semibold mt-1">
                    {asset.date} · {asset.location} · Attribution: {asset.attribution}
                  </div>
                </div>
                <div>
                  <DetailRow label="Target / Incident" value={asset.target} isDark={isDark} />
                  <DetailRow label="Resilience Paradox Context" value={asset.strategicNotes} isDark={isDark} />
                </div>
              </>
            )}

            {/* Energy Hub Details (Table 8A) */}
            {asset.kind === 'energy-hub' && (
              <div>
                <DetailRow label="Country / Region" value={asset.region} isDark={isDark} />
                <DetailRow label="Classification (Table 8A)" value={asset.hubCategory} isDark={isDark} />
                <DetailRow label="Renewable Infrastructure" value={asset.renewableInfrastructure} isDark={isDark} />
                <DetailRow label="Output Capacity" value={asset.outputCapacity} isDark={isDark} />
                <DetailRow label="2026 Status" value={asset.status} isDark={isDark} />
                <DetailRow label="Strategic Assessment" value={asset.strategicNotes} isDark={isDark} />
              </div>
            )}

            {/* Pipeline Details (Table 8B) */}
            {asset.kind === 'pipeline' && (
              <div>
                <DetailRow label="Infrastructure Type" value={asset.fuelType} isDark={isDark} />
                <DetailRow label="Route (Table 8B)" value={asset.route} isDark={isDark} />
                <DetailRow label="Status" value={asset.status} isDark={isDark} />
                <DetailRow label="Strategic Assessment" value={asset.strategicNotes} isDark={isDark} />
              </div>
            )}

            {/* HVDC Interconnector Details (Table 9) */}
            {asset.kind === 'hvdc' && (
              <>
                <div className={`p-3 rounded-lg border ${cardBg}`}>
                  <div className={`font-mono text-[8.5px] uppercase tracking-wider ${mutedText}`}>
                    Interconnector Capacity (Table 9)
                  </div>
                  <div className="font-mono text-[13px] font-bold mt-1">{asset.capacityMW}</div>
                </div>
                <div>
                  <DetailRow label="Route" value={asset.route} isDark={isDark} />
                  <DetailRow label="2026 Status" value={asset.status} isDark={isDark} />
                  <DetailRow label="Strategic Assessment" value={asset.strategicNotes} isDark={isDark} />
                </div>
              </>
            )}

            {/* Strategic Chokepoint Details */}
            {asset.kind === 'chokepoint' && (
              <div>
                <DetailRow label="Exposure Profile" value={asset.affectedPillars} isDark={isDark} />
                <DetailRow label="Strategic Assessment" value={asset.strategicNotes} isDark={isDark} />
              </div>
            )}

            {/* Security Mechanism Details (Table 10) */}
            {asset.kind === 'security-mechanism' && (
              <div>
                <DetailRow label="Participants" value={asset.participants} isDark={isDark} />
                <DetailRow label="Primary Role" value={asset.primaryRole} isDark={isDark} />
                <DetailRow label="Status / Limitation" value={asset.statusLimitation} isDark={isDark} />
                <DetailRow label="IMEC Relevance" value={asset.imecRelevance} isDark={isDark} />
              </div>
            )}
          </div>

          {/* Footer Action */}
          <div
            className={`px-5 py-3 border-t flex items-center justify-between gap-3 shrink-0 ${
              isDark ? 'border-slate-800/90 bg-slate-900/40' : 'border-slate-200/80 bg-slate-50/70'
            }`}
          >
            <span className={`inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-wider ${mutedText}`}>
              <MapPin className="w-3 h-3" />
              June 2026 Readiness Report
            </span>
            <button
              type="button"
              onClick={() => onFocus(asset)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-[10px] uppercase tracking-wider font-semibold transition-colors cursor-pointer ${
                isDark
                  ? 'bg-sky-500/20 text-sky-200 border border-sky-500/40 hover:bg-sky-500/30'
                  : 'bg-slate-900 text-white hover:bg-slate-800'
              }`}
            >
              <Crosshair className="w-3 h-3" />
              Center View
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
