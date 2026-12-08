'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import {
  Search,
  Sun,
  Moon,
  RotateCcw,
  ArrowLeft,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  SlidersHorizontal,
} from 'lucide-react';
import {
  ALL_CORRIDOR_ASSETS,
  ASSET_KIND_LABELS,
  NATIONAL_VISIONS,
  TRADE_FLOWS,
  getAssetFocusTarget,
  type CorridorAsset,
  type NationalVision,
} from '@/data/imec-corridor';
import { registerCorridorIcons } from '@/lib/map/svgIcons';
import {
  buildCablesGeoJson,
  buildChokepointsGeoJson,
  buildCloudIncidentsGeoJson,
  buildDataCentersGeoJson,
  buildEnergyHubsGeoJson,
  buildHighlightGeoJson,
  buildHvdcGeoJson,
  buildMaritimeGeoJson,
  buildPipelinesGeoJson,
  buildPortsGeoJson,
  buildRailHubsGeoJson,
  buildRailwaysGeoJson,
  buildSecurityAnchorsGeoJson,
  buildSecurityZonesGeoJson,
} from '@/lib/map/corridorGeoJson';
import AssetDetailDrawer from './AssetDetailDrawer';

const CARTO_POSITRON_STYLE =
  'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json';
const CARTO_DARK_MATTER_STYLE =
  'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json';

const CORRIDOR_BOUNDS: [[number, number], [number, number]] = [
  [3.5, 11.5],
  [75.5, 48.0],
];

const MAX_BOUNDS: [[number, number], [number, number]] = [
  [-20.0, 0.0],
  [98.0, 60.0],
];

type LayerKey =
  | 'maritime'
  | 'ports'
  | 'railways'
  | 'cables'
  | 'datacenters'
  | 'incidents'
  | 'energyHubs'
  | 'pipelines'
  | 'hvdc'
  | 'chokepoints'
  | 'securityZones';

const LAYER_MAP_IDS: Record<LayerKey, string[]> = {
  maritime: [
    'maritime-core-casing',
    'maritime-core-line',
    'maritime-bypass-line',
    'maritime-suez-line',
  ],
  ports: ['ports-symbol'],
  railways: [
    'rail-casing',
    'rail-built-line',
    'rail-built-ties',
    'rail-construction-line',
    'rail-not-built-line',
    'rail-hubs-symbol',
  ],
  cables: ['cables-casing', 'cables-active-line', 'cables-proposed-line'],
  datacenters: ['datacenters-symbol'],
  incidents: ['incidents-symbol'],
  energyHubs: ['energy-hubs-symbol'],
  pipelines: ['pipelines-op-line', 'pipelines-planned-line'],
  hvdc: ['hvdc-commissioning-line', 'hvdc-planned-line'],
  chokepoints: ['chokepoints-symbol'],
  securityZones: [
    'security-zones-fill',
    'security-zones-outline',
    'security-anchors-symbol',
  ],
};

function assetKindToLayerKey(kind: CorridorAsset['kind']): LayerKey {
  switch (kind) {
    case 'maritime-leg':
      return 'maritime';
    case 'port':
      return 'ports';
    case 'railway':
    case 'rail-hub':
      return 'railways';
    case 'subsea-cable':
      return 'cables';
    case 'data-center':
      return 'datacenters';
    case 'cloud-incident':
      return 'incidents';
    case 'energy-hub':
      return 'energyHubs';
    case 'pipeline':
      return 'pipelines';
    case 'hvdc':
      return 'hvdc';
    case 'chokepoint':
      return 'chokepoints';
    case 'security-mechanism':
      return 'securityZones';
  }
}

const ASSET_BY_ID = new Map<string, CorridorAsset>(
  ALL_CORRIDOR_ASSETS.map((a) => [a.id, a])
);

const INTERACTIVE_LAYER_IDS = [
  'ports-symbol',
  'rail-hubs-symbol',
  'chokepoints-symbol',
  'incidents-symbol',
  'energy-hubs-symbol',
  'datacenters-symbol',
  'security-anchors-symbol',
  'rail-built-line',
  'rail-construction-line',
  'rail-not-built-line',
  'maritime-core-line',
  'maritime-bypass-line',
  'maritime-suez-line',
  'cables-active-line',
  'cables-proposed-line',
  'pipelines-op-line',
  'pipelines-planned-line',
  'hvdc-commissioning-line',
  'hvdc-planned-line',
  'security-zones-fill',
];

/**
 * Strip noisy road, POI, city, and building layers and harmonize land/water
 * fills with the website's #F9FAFB academic paper palette.
 */
function harmonizeEditorialBasemap(map: maplibregl.Map, isDark: boolean) {
  const style = map.getStyle();
  if (!style?.layers) return;

  const clutterPatterns = [
    /road/i,
    /street/i,
    /highway/i,
    /tunnel/i,
    /bridge/i,
    /rail/i,
    /poi/i,
    /building/i,
    /aeroway/i,
    /ferry/i,
    /place_town/i,
    /place_village/i,
    /place_suburb/i,
    /place_hamlet/i,
    /place_city/i,
    /park/i,
    /housenumber/i,
  ];

  for (const layer of style.layers) {
    if (clutterPatterns.some((rx) => rx.test(layer.id))) {
      try {
        map.setLayoutProperty(layer.id, 'visibility', 'none');
      } catch {
        // Ignore immutable layers
      }
      continue;
    }

    // Subtle paper & ink retinting in light mode to match #F9FAFB site design
    if (!isDark) {
      try {
        if (layer.type === 'background') {
          map.setPaintProperty(layer.id, 'background-color', '#f4f5f4');
        } else if (layer.id === 'water' && layer.type === 'fill') {
          map.setPaintProperty(layer.id, 'fill-color', '#e4eaee');
        } else if (/boundary_country/i.test(layer.id) && layer.type === 'line') {
          map.setPaintProperty(layer.id, 'line-color', '#c6cdd4');
        }
      } catch {
        // Ignore paint properties unsupported by a given style layer
      }
    }
  }
}

function detectLabelFont(map: maplibregl.Map): string[] {
  const style = map.getStyle();
  if (style?.layers) {
    for (const layer of style.layers) {
      if (layer.type === 'symbol' && layer.layout && 'text-font' in layer.layout) {
        const tf = layer.layout['text-font'];
        if (Array.isArray(tf) && tf.length > 0 && typeof tf[0] === 'string') {
          return tf as string[];
        }
      }
    }
  }
  return ['Open Sans Regular'];
}

function getHoverSummary(asset: CorridorAsset): string {
  switch (asset.kind) {
    case 'port':
      return `${asset.country} — ${asset.maxAnnualCapacity}`;
    case 'maritime-leg':
      return asset.status;
    case 'rail-hub':
      return `${asset.hubType} (${asset.country})`;
    case 'railway':
      return asset.statusLabel;
    case 'subsea-cable':
      return `${asset.designCapacity} — ${asset.supplier}`;
    case 'data-center':
      return `${asset.operationalItLoadMW} operational (2030: ${asset.outlook2030MW})`;
    case 'cloud-incident':
      return `${asset.date}, ${asset.location}`;
    case 'energy-hub':
      return `${asset.region} — ${asset.renewableInfrastructure}`;
    case 'pipeline':
      return `${asset.fuelType} (${asset.operational ? 'Operational' : 'Planned'})`;
    case 'hvdc':
      return `${asset.capacityMW} — ${asset.route}`;
    case 'chokepoint':
      return 'Strategic maritime chokepoint';
    case 'security-mechanism':
      return asset.participants;
  }
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const VISION_COUNTRIES = [
  'All',
  'India',
  'UAE',
  'Saudi Arabia',
  'Jordan',
  'Israel',
  'European Union',
] as const;

interface NationalVisionsPanelProps {
  isDark: boolean;
  subRule: string;
  muted: string;
  countryFilter: string;
  onFilterChange: (country: string) => void;
  selectedVisionId: string | null;
  onSelectVision: (vision: NationalVision) => void;
}

function NationalVisionsPanel({
  isDark,
  subRule,
  muted,
  countryFilter,
  onFilterChange,
  selectedVisionId,
  onSelectVision,
}: NationalVisionsPanelProps) {
  const filteredVisions =
    countryFilter === 'All'
      ? NATIONAL_VISIONS
      : NATIONAL_VISIONS.filter((v) => v.country === countryFilter);

  return (
    <div>
      {/* Header */}
      <div className={`px-4 pt-3.5 pb-3 border-b ${subRule}`}>
        <h2 className="font-serif text-[16px] font-semibold leading-snug tracking-tight">
          Why Did These Countries Join?
        </h2>
        <p className={`font-mono text-[9px] uppercase tracking-[0.13em] mt-1 ${muted}`}>
          National Visions &amp; Strategic Interests
        </p>

        {/* Country filter strip */}
        <div className="flex flex-wrap gap-1 mt-3">
          {VISION_COUNTRIES.map((country) => {
            const label =
              country === 'European Union'
                ? 'EU'
                : country === 'Saudi Arabia'
                  ? 'KSA'
                  : country;
            const active = countryFilter === country;
            return (
              <button
                key={country}
                type="button"
                onClick={() => onFilterChange(country)}
                className={`px-2 py-1 border font-mono text-[9px] uppercase tracking-[0.1em] transition-colors cursor-pointer rounded-none ${
                  active
                    ? isDark
                      ? 'bg-neutral-100 text-neutral-950 border-neutral-100'
                      : 'bg-gray-900 text-white border-gray-900'
                    : isDark
                      ? 'bg-transparent text-neutral-400 border-neutral-800 hover:border-neutral-600 hover:text-neutral-200'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-gray-900 hover:text-gray-900'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Vision Entries */}
      <div>
        {filteredVisions.map((item) => {
          const isSelected = selectedVisionId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectVision(item)}
              className={`w-full text-left px-4 py-3.5 border-b transition-colors cursor-pointer block ${subRule} ${
                isSelected
                  ? isDark
                    ? 'bg-[#171b24] border-l-2 border-l-neutral-100'
                    : 'bg-gray-50 border-l-2 border-l-gray-900'
                  : isDark
                    ? 'hover:bg-neutral-900/60'
                    : 'hover:bg-gray-50/70'
              }`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] font-semibold">
                  {item.country}
                </span>
                <span className={`font-mono text-[9.5px] tabular-nums shrink-0 ${muted}`}>
                  {item.announcedDate}
                </span>
              </div>

              <div className="font-serif text-[14.5px] font-semibold leading-snug mt-1">
                {item.vision}
              </div>

              <p
                className={`font-sans text-[12px] leading-relaxed mt-1.5 ${
                  isDark ? 'text-neutral-300' : 'text-gray-700'
                }`}
              >
                {item.explanation}
              </p>

              {item.announcedNote && (
                <div className={`font-mono text-[9px] mt-1.5 ${muted}`}>
                  {item.announcedNote}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function ImecMap() {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const popupRef = useRef<maplibregl.Popup | null>(null);
  const loadedThemeRef = useRef<'light' | 'dark'>('light');

  const [mapTheme, setMapTheme] = useState<'light' | 'dark'>('light');
  const [mapReady, setMapReady] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<CorridorAsset | null>(null);
  const [selectedVision, setSelectedVision] = useState<NationalVision | null>(null);
  const [hoveredAsset, setHoveredAsset] = useState<CorridorAsset | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [leftTab, setLeftTab] = useState<'layers' | 'visions'>('layers');
  const [visionCountryFilter, setVisionCountryFilter] = useState<string>('All');
  const [legendOpen, setLegendOpen] = useState(true);
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false);

  // Default: Pillar I (Transport) + Chokepoints active for uncluttered first view
  const [layers, setLayers] = useState<Record<LayerKey, boolean>>({
    maritime: true,
    ports: true,
    railways: true,
    cables: false,
    datacenters: false,
    incidents: false,
    energyHubs: false,
    pipelines: false,
    hvdc: false,
    chokepoints: true,
    securityZones: false,
  });

  const isDark = mapTheme === 'dark';

  const getMapPadding = useCallback((drawerOpen: boolean) => {
    if (typeof window === 'undefined') {
      return { top: 48, bottom: 48, left: 48, right: 48 };
    }
    if (window.innerWidth < 768) {
      return {
        top: 32,
        bottom: drawerOpen ? Math.round(window.innerHeight * 0.56) : 56,
        left: 20,
        right: 20,
      };
    }
    // Desktop panels are flex siblings, so canvas is already unobstructed
    return { top: 44, bottom: 56, left: 44, right: 44 };
  }, []);

  const focusAsset = useCallback(
    (asset: CorridorAsset) => {
      const map = mapRef.current;
      if (!map) return;

      const target = getAssetFocusTarget(asset);
      const padding = getMapPadding(true);

      if (target.bounds) {
        map.fitBounds(target.bounds, {
          padding,
          maxZoom: 6.4,
          duration: 750,
        });
      } else {
        map.flyTo({
          center: target.center,
          zoom: target.zoom,
          padding,
          duration: 750,
          essential: true,
        });
      }
    },
    [getMapPadding]
  );

  const resetCorridorView = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    setSelectedAsset(null);
    setSelectedVision(null);
    map.fitBounds(CORRIDOR_BOUNDS, {
      padding: getMapPadding(false),
      duration: 700,
    });
  }, [getMapPadding]);

  const handleSelectAsset = useCallback(
    (asset: CorridorAsset, ensureVisible = false) => {
      if (ensureVisible) {
        const key = assetKindToLayerKey(asset.kind);
        setLayers((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
      }
      setSelectedVision(null);
      setSelectedAsset(asset);
      setMobilePanelOpen(false);
      setSearchOpen(false);
      // Let layout settle if desktop right panel opens before flying
      requestAnimationFrame(() => {
        mapRef.current?.resize();
        focusAsset(asset);
      });
    },
    [focusAsset]
  );

  const handleSelectVision = useCallback(
    (vision: NationalVision) => {
      setSelectedAsset(null);
      setSelectedVision(vision);
      setLeftTab('visions');
      setSidebarOpen(true);
      setMobilePanelOpen(false);
      setSearchOpen(false);
      requestAnimationFrame(() => {
        const map = mapRef.current;
        if (!map) return;
        map.resize();
        map.fitBounds(vision.bounds, {
          padding: getMapPadding(typeof window !== 'undefined' && window.innerWidth < 768),
          maxZoom: 6.2,
          duration: 750,
        });
      });
    },
    [getMapPadding]
  );

  const toggleLayer = useCallback((key: LayerKey) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const togglePillar = useCallback((keys: LayerKey[]) => {
    setLayers((prev) => {
      const anyOn = keys.some((k) => prev[k]);
      const next = { ...prev };
      keys.forEach((k) => {
        next[k] = !anyOn;
      });
      return next;
    });
  }, []);

  // Resize MapLibre cleanly whenever side panels toggle
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      mapRef.current?.resize();
    });
    return () => cancelAnimationFrame(id);
  }, [sidebarOpen, selectedAsset]);

  const layersStateRef = useRef(layers);
  const handleSelectRef = useRef(handleSelectAsset);
  useEffect(() => {
    layersStateRef.current = layers;
    handleSelectRef.current = handleSelectAsset;
  }, [layers, handleSelectAsset]);

  const mountCorridorLayers = useCallback((map: maplibregl.Map, dark: boolean) => {
    harmonizeEditorialBasemap(map, dark);
    registerCorridorIcons(map, dark);

    const fontStack = detectLabelFont(map);
    const curLayers = layersStateRef.current;
    const vis = (k: LayerKey) => (curLayers[k] ? 'visible' : 'none');

    const textColor = dark ? '#e5e7eb' : '#111827';
    const textHalo = dark ? 'rgba(17, 19, 24, 0.92)' : 'rgba(249, 250, 251, 0.95)';
    const casingColor = dark ? 'rgba(17, 19, 24, 0.78)' : 'rgba(244, 245, 244, 0.9)';

    // ── GeoJSON Sources (spline-smoothed curves) ──
    map.addSource('src-maritime', { type: 'geojson', data: buildMaritimeGeoJson() });
    map.addSource('src-ports', { type: 'geojson', data: buildPortsGeoJson() });
    map.addSource('src-rail-hubs', { type: 'geojson', data: buildRailHubsGeoJson() });
    map.addSource('src-railways', { type: 'geojson', data: buildRailwaysGeoJson() });
    map.addSource('src-cables', { type: 'geojson', data: buildCablesGeoJson() });
    map.addSource('src-datacenters', { type: 'geojson', data: buildDataCentersGeoJson() });
    map.addSource('src-incidents', { type: 'geojson', data: buildCloudIncidentsGeoJson() });
    map.addSource('src-energy-hubs', { type: 'geojson', data: buildEnergyHubsGeoJson() });
    map.addSource('src-pipelines', { type: 'geojson', data: buildPipelinesGeoJson() });
    map.addSource('src-hvdc', { type: 'geojson', data: buildHvdcGeoJson() });
    map.addSource('src-chokepoints', { type: 'geojson', data: buildChokepointsGeoJson() });
    map.addSource('src-security-zones', { type: 'geojson', data: buildSecurityZonesGeoJson() });
    map.addSource('src-security-anchors', { type: 'geojson', data: buildSecurityAnchorsGeoJson() });
    map.addSource('src-highlight', {
      type: 'geojson',
      data: { type: 'FeatureCollection', features: [] },
    });

    // ── IV. Security Zones (subtle contour washes) ──
    map.addLayer({
      id: 'security-zones-fill',
      type: 'fill',
      source: 'src-security-zones',
      layout: { visibility: vis('securityZones') },
      paint: {
        'fill-color': dark ? '#9ca3af' : '#374151',
        'fill-opacity': dark ? 0.08 : 0.045,
      },
    });
    map.addLayer({
      id: 'security-zones-outline',
      type: 'line',
      source: 'src-security-zones',
      layout: { visibility: vis('securityZones') },
      paint: {
        'line-color': dark ? '#9ca3af' : '#4b5563',
        'line-width': ['interpolate', ['linear'], ['zoom'], 2.5, 0.85, 7, 1.4],
        'line-dasharray': [4, 4],
        'line-opacity': 0.5,
      },
    });

    // ── I. Maritime Shipping Lanes (refined print weights) ──
    map.addLayer({
      id: 'maritime-suez-line',
      type: 'line',
      source: 'src-maritime',
      filter: ['==', ['get', 'segmentType'], 'suez-benchmark'],
      layout: {
        visibility: vis('maritime'),
        'line-cap': 'round',
        'line-join': 'round',
      },
      paint: {
        'line-color': dark ? '#6b7280' : '#9ca3af',
        'line-width': ['interpolate', ['linear'], ['zoom'], 2.5, 1.0, 7, 1.8],
        'line-dasharray': [1.2, 2.8],
        'line-opacity': 0.72,
      },
    });
    map.addLayer({
      id: 'maritime-core-casing',
      type: 'line',
      source: 'src-maritime',
      filter: ['in', ['get', 'segmentType'], ['literal', ['core-east', 'core-west']]],
      layout: {
        visibility: vis('maritime'),
        'line-cap': 'round',
        'line-join': 'round',
      },
      paint: {
        'line-color': casingColor,
        'line-width': ['interpolate', ['linear'], ['zoom'], 2.5, 3.0, 6, 4.4, 9, 5.4],
        'line-opacity': 0.7,
      },
    });
    map.addLayer({
      id: 'maritime-core-line',
      type: 'line',
      source: 'src-maritime',
      filter: ['in', ['get', 'segmentType'], ['literal', ['core-east', 'core-west']]],
      layout: {
        visibility: vis('maritime'),
        'line-cap': 'round',
        'line-join': 'round',
      },
      paint: {
        'line-color': dark ? '#93c5fd' : '#1b365d',
        'line-width': ['interpolate', ['linear'], ['zoom'], 2.5, 1.4, 6, 2.3, 9, 3.0],
        'line-dasharray': [4.2, 2.4],
        'line-opacity': 0.9,
      },
    });
    map.addLayer({
      id: 'maritime-bypass-line',
      type: 'line',
      source: 'src-maritime',
      filter: ['==', ['get', 'segmentType'], 'hormuz-bypass'],
      layout: {
        visibility: vis('maritime'),
        'line-cap': 'round',
        'line-join': 'round',
      },
      paint: {
        'line-color': dark ? '#5eead4' : '#2a6f68',
        'line-width': ['interpolate', ['linear'], ['zoom'], 2.5, 1.2, 6, 2.0, 9, 2.6],
        'line-dasharray': [3.0, 2.2],
        'line-opacity': 0.85,
      },
    });

    // ── II. Subsea Cables (delicate TeleGeography-style curves) ──
    map.addLayer({
      id: 'cables-casing',
      type: 'line',
      source: 'src-cables',
      layout: {
        visibility: vis('cables'),
        'line-cap': 'round',
        'line-join': 'round',
      },
      paint: {
        'line-color': casingColor,
        'line-width': ['interpolate', ['linear'], ['zoom'], 2.5, 2.4, 7, 3.6],
        'line-opacity': 0.5,
      },
    });
    map.addLayer({
      id: 'cables-active-line',
      type: 'line',
      source: 'src-cables',
      filter: ['!=', ['get', 'status'], 'Proposed'],
      layout: {
        visibility: vis('cables'),
        'line-cap': 'round',
        'line-join': 'round',
      },
      paint: {
        'line-color': dark ? '#7dd3fc' : '#35607a',
        'line-width': ['interpolate', ['linear'], ['zoom'], 2.5, 1.15, 6, 1.85, 9, 2.4],
        'line-opacity': 0.84,
      },
    });
    map.addLayer({
      id: 'cables-proposed-line',
      type: 'line',
      source: 'src-cables',
      filter: ['==', ['get', 'status'], 'Proposed'],
      layout: {
        visibility: vis('cables'),
        'line-cap': 'round',
        'line-join': 'round',
      },
      paint: {
        'line-color': dark ? '#bae6fd' : '#5b829b',
        'line-width': ['interpolate', ['linear'], ['zoom'], 2.5, 1.05, 6, 1.65, 9, 2.2],
        'line-dasharray': [2.2, 2.2],
        'line-opacity': 0.8,
      },
    });

    // ── III. Energy Pipelines & HVDC Interconnectors ──
    map.addLayer({
      id: 'pipelines-op-line',
      type: 'line',
      source: 'src-pipelines',
      filter: ['==', ['get', 'operational'], true],
      layout: {
        visibility: vis('pipelines'),
        'line-cap': 'round',
        'line-join': 'round',
      },
      paint: {
        'line-color': dark ? '#fdba74' : '#8c4a27',
        'line-width': ['interpolate', ['linear'], ['zoom'], 2.5, 1.8, 6, 2.8, 9, 3.4],
        'line-opacity': 0.9,
      },
    });
    map.addLayer({
      id: 'pipelines-planned-line',
      type: 'line',
      source: 'src-pipelines',
      filter: ['==', ['get', 'operational'], false],
      layout: {
        visibility: vis('pipelines'),
        'line-cap': 'round',
        'line-join': 'round',
      },
      paint: {
        'line-color': dark ? '#fed7aa' : '#a8643e',
        'line-width': ['interpolate', ['linear'], ['zoom'], 2.5, 1.3, 6, 2.1, 9, 2.8],
        'line-dasharray': [4, 2.5],
        'line-opacity': 0.82,
      },
    });
    map.addLayer({
      id: 'hvdc-commissioning-line',
      type: 'line',
      source: 'src-hvdc',
      filter: ['==', ['get', 'maturity'], 'commissioning'],
      layout: {
        visibility: vis('hvdc'),
        'line-cap': 'round',
        'line-join': 'round',
      },
      paint: {
        'line-color': dark ? '#6ee7b7' : '#2d6a4f',
        'line-width': ['interpolate', ['linear'], ['zoom'], 2.5, 1.8, 6, 2.8, 9, 3.4],
        'line-opacity': 0.92,
      },
    });
    map.addLayer({
      id: 'hvdc-planned-line',
      type: 'line',
      source: 'src-hvdc',
      filter: ['!=', ['get', 'maturity'], 'commissioning'],
      layout: {
        visibility: vis('hvdc'),
        'line-cap': 'round',
        'line-join': 'round',
      },
      paint: {
        'line-color': dark ? '#a7f3d0' : '#4a8569',
        'line-width': ['interpolate', ['linear'], ['zoom'], 2.5, 1.25, 6, 2.0, 9, 2.6],
        'line-dasharray': [3, 2.2],
        'line-opacity': 0.82,
      },
    });

    // ── I. Overland Railways (authentic dual-stroke rail symbology) ──
    map.addLayer({
      id: 'rail-casing',
      type: 'line',
      source: 'src-railways',
      layout: {
        visibility: vis('railways'),
        'line-cap': 'round',
        'line-join': 'round',
      },
      paint: {
        'line-color': casingColor,
        'line-width': ['interpolate', ['linear'], ['zoom'], 2.5, 3.6, 6, 5.2, 9, 6.4],
        'line-opacity': 0.85,
      },
    });
    // Built rail base line
    map.addLayer({
      id: 'rail-built-line',
      type: 'line',
      source: 'src-railways',
      filter: ['==', ['get', 'operationalStatus'], 'built'],
      layout: {
        visibility: vis('railways'),
        'line-cap': 'butt',
        'line-join': 'round',
      },
      paint: {
        'line-color': dark ? '#f3f4f6' : '#111827',
        'line-width': ['interpolate', ['linear'], ['zoom'], 2.5, 2.0, 6, 3.2, 9, 4.0],
      },
    });
    // Subtle inner rail dashes (classic print atlas railway track look)
    map.addLayer({
      id: 'rail-built-ties',
      type: 'line',
      source: 'src-railways',
      filter: ['==', ['get', 'operationalStatus'], 'built'],
      layout: {
        visibility: vis('railways'),
        'line-cap': 'butt',
        'line-join': 'round',
      },
      paint: {
        'line-color': dark ? '#111318' : '#f9fafb',
        'line-width': ['interpolate', ['linear'], ['zoom'], 2.5, 0.8, 6, 1.3, 9, 1.6],
        'line-dasharray': [2.2, 2.6],
        'line-opacity': 0.85,
      },
    });
    // Under construction (Hafeet Rail ~40%)
    map.addLayer({
      id: 'rail-construction-line',
      type: 'line',
      source: 'src-railways',
      filter: ['==', ['get', 'operationalStatus'], 'under-construction'],
      layout: {
        visibility: vis('railways'),
        'line-cap': 'round',
        'line-join': 'round',
      },
      paint: {
        'line-color': dark ? '#fbbf24' : '#9a6324',
        'line-width': ['interpolate', ['linear'], ['zoom'], 2.5, 1.8, 6, 2.8, 9, 3.6],
        'line-dasharray': [4.5, 2.2],
      },
    });
    // Missing cross-border & Aqaba rail gaps
    map.addLayer({
      id: 'rail-not-built-line',
      type: 'line',
      source: 'src-railways',
      filter: ['==', ['get', 'operationalStatus'], 'not-built'],
      layout: {
        visibility: vis('railways'),
        'line-cap': 'round',
        'line-join': 'round',
      },
      paint: {
        'line-color': dark ? '#f87171' : '#9b2226',
        'line-width': ['interpolate', ['linear'], ['zoom'], 2.5, 1.6, 6, 2.6, 9, 3.4],
        'line-dasharray': [2.0, 2.2],
      },
    });

    // ── Sober Selection / Hover Highlight ──
    map.addLayer({
      id: 'highlight-line',
      type: 'line',
      source: 'src-highlight',
      filter: ['==', ['geometry-type'], 'LineString'],
      paint: {
        'line-color': dark ? '#ffffff' : '#111827',
        'line-width': ['interpolate', ['linear'], ['zoom'], 2.5, 5.2, 8, 7.6],
        'line-opacity': dark ? 0.24 : 0.16,
      },
    });
    map.addLayer({
      id: 'highlight-point',
      type: 'circle',
      source: 'src-highlight',
      filter: ['==', ['geometry-type'], 'Point'],
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 2.5, 10.5, 8, 14],
        'circle-color': 'transparent',
        'circle-stroke-width': 1.6,
        'circle-stroke-color': dark ? '#f3f4f6' : '#111827',
      },
    });

    // ── Point Symbol Layers (Collision-Aware + Zoom-Tiered Labels) ──
    map.addLayer({
      id: 'ports-symbol',
      type: 'symbol',
      source: 'src-ports',
      layout: {
        visibility: vis('ports'),
        'icon-image': ['get', 'icon'],
        'icon-size': [
          'interpolate',
          ['linear'],
          ['zoom'],
          2.5,
          ['case', ['==', ['get', 'tier'], 1], 0.78, ['==', ['get', 'tier'], 2], 0.62, 0.5],
          6,
          ['case', ['==', ['get', 'tier'], 1], 1.0, 0.85],
        ],
        'icon-allow-overlap': ['step', ['zoom'], false, 5.2, true],
        'symbol-sort-key': ['get', 'tier'],
        'text-field': [
          'step',
          ['zoom'],
          ['case', ['==', ['get', 'tier'], 1], ['get', 'shortLabel'], ''],
          4.1,
          ['case', ['<=', ['get', 'tier'], 2], ['get', 'shortLabel'], ''],
          5.4,
          ['get', 'shortLabel'],
        ],
        'text-font': fontStack,
        'text-size': ['interpolate', ['linear'], ['zoom'], 2.8, 9.5, 6, 11],
        'text-variable-anchor': ['top', 'bottom', 'left', 'right'],
        'text-radial-offset': 0.9,
        'text-optional': true,
        'text-allow-overlap': false,
      },
      paint: {
        'text-color': textColor,
        'text-halo-color': textHalo,
        'text-halo-width': 1.6,
      },
    });

    map.addLayer({
      id: 'rail-hubs-symbol',
      type: 'symbol',
      source: 'src-rail-hubs',
      minzoom: 3.4,
      layout: {
        visibility: vis('railways'),
        'icon-image': ['get', 'icon'],
        'icon-size': ['interpolate', ['linear'], ['zoom'], 3.4, 0.68, 7, 0.95],
        'icon-allow-overlap': false,
        'text-field': ['step', ['zoom'], '', 4.5, ['get', 'shortLabel']],
        'text-font': fontStack,
        'text-size': 9.5,
        'text-variable-anchor': ['bottom', 'top', 'right', 'left'],
        'text-radial-offset': 0.9,
        'text-optional': true,
      },
      paint: {
        'text-color': dark ? '#d1d5db' : '#374151',
        'text-halo-color': textHalo,
        'text-halo-width': 1.5,
      },
    });

    map.addLayer({
      id: 'datacenters-symbol',
      type: 'symbol',
      source: 'src-datacenters',
      layout: {
        visibility: vis('datacenters'),
        'icon-image': 'icon-dc',
        'icon-size': ['interpolate', ['linear'], ['zoom'], 2.5, 0.72, 6, 0.95],
        'icon-allow-overlap': true,
        'text-field': ['get', 'shortLabel'],
        'text-font': fontStack,
        'text-size': ['interpolate', ['linear'], ['zoom'], 2.8, 9.5, 6, 10.5],
        'text-variable-anchor': ['top', 'bottom', 'right', 'left'],
        'text-radial-offset': 0.95,
        'text-optional': true,
      },
      paint: {
        'text-color': dark ? '#7dd3fc' : '#2b526b',
        'text-halo-color': textHalo,
        'text-halo-width': 1.6,
      },
    });

    map.addLayer({
      id: 'incidents-symbol',
      type: 'symbol',
      source: 'src-incidents',
      layout: {
        visibility: vis('incidents'),
        'icon-image': 'icon-incident',
        'icon-size': ['interpolate', ['linear'], ['zoom'], 2.5, 0.8, 6, 1.0],
        'icon-allow-overlap': true,
        'text-field': ['step', ['zoom'], '', 4.3, ['get', 'shortLabel']],
        'text-font': fontStack,
        'text-size': 9.5,
        'text-variable-anchor': ['top', 'right', 'left', 'bottom'],
        'text-radial-offset': 1.0,
        'text-optional': true,
      },
      paint: {
        'text-color': dark ? '#f87171' : '#9b2226',
        'text-halo-color': textHalo,
        'text-halo-width': 1.6,
      },
    });

    map.addLayer({
      id: 'energy-hubs-symbol',
      type: 'symbol',
      source: 'src-energy-hubs',
      layout: {
        visibility: vis('energyHubs'),
        'icon-image': 'icon-energy-hub',
        'icon-size': ['interpolate', ['linear'], ['zoom'], 2.5, 0.78, 6, 1.0],
        'icon-allow-overlap': true,
        'text-field': ['get', 'shortLabel'],
        'text-font': fontStack,
        'text-size': 9.5,
        'text-variable-anchor': ['top', 'bottom', 'left', 'right'],
        'text-radial-offset': 1.0,
        'text-optional': true,
      },
      paint: {
        'text-color': dark ? '#6ee7b7' : '#2d6a4f',
        'text-halo-color': textHalo,
        'text-halo-width': 1.6,
      },
    });

    map.addLayer({
      id: 'security-anchors-symbol',
      type: 'symbol',
      source: 'src-security-anchors',
      layout: {
        visibility: vis('securityZones'),
        'icon-image': 'icon-security',
        'icon-size': ['interpolate', ['linear'], ['zoom'], 2.5, 0.72, 6, 0.95],
        'icon-allow-overlap': false,
        'text-field': ['get', 'shortLabel'],
        'text-font': fontStack,
        'text-size': 9.5,
        'text-variable-anchor': ['bottom', 'top', 'left', 'right'],
        'text-radial-offset': 0.95,
        'text-optional': true,
      },
      paint: {
        'text-color': dark ? '#d1d5db' : '#374151',
        'text-halo-color': textHalo,
        'text-halo-width': 1.6,
      },
    });

    map.addLayer({
      id: 'chokepoints-symbol',
      type: 'symbol',
      source: 'src-chokepoints',
      layout: {
        visibility: vis('chokepoints'),
        'icon-image': 'icon-chokepoint',
        'icon-size': ['interpolate', ['linear'], ['zoom'], 2.5, 0.78, 6, 1.0],
        'icon-allow-overlap': true,
        'text-field': ['get', 'shortLabel'],
        'text-font': fontStack,
        'text-size': 9.5,
        'text-variable-anchor': ['bottom', 'top', 'right', 'left'],
        'text-radial-offset': 1.05,
        'text-optional': true,
      },
      paint: {
        'text-color': dark ? '#f87171' : '#9b2226',
        'text-halo-color': textHalo,
        'text-halo-width': 1.8,
      },
    });
  }, []);

  const mountRef = useRef(mountCorridorLayers);
  const paddingRef = useRef(getMapPadding);
  useEffect(() => {
    mountRef.current = mountCorridorLayers;
    paddingRef.current = getMapPadding;
  }, [mountCorridorLayers, getMapPadding]);

  // Initialize MapLibre once
  useEffect(() => {
    if (mapRef.current || !mapContainerRef.current) return;

    maplibregl.setWorkerUrl('/maplibre/maplibre-gl-worker.mjs');

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: CARTO_POSITRON_STYLE,
      center: [41.5, 29.5],
      zoom: 3.1,
      minZoom: 2.2,
      maxZoom: 11,
      maxBounds: MAX_BOUNDS,
      attributionControl: { compact: true },
    });

    map.addControl(
      new maplibregl.NavigationControl({ showCompass: false }),
      'bottom-right'
    );

    const popup = new maplibregl.Popup({
      closeButton: false,
      closeOnClick: false,
      className: 'imec-hover-popup',
      offset: 10,
    });
    popupRef.current = popup;
    mapRef.current = map;
    loadedThemeRef.current = 'light';

    map.on('load', () => {
      mountRef.current(map, loadedThemeRef.current === 'dark');
      setMapReady(true);
      map.fitBounds(CORRIDOR_BOUNDS, {
        padding: paddingRef.current(false),
        duration: 0,
      });
    });

    map.on('mousemove', (e: maplibregl.MapMouseEvent) => {
      const activeIds = INTERACTIVE_LAYER_IDS.filter((id) => {
        if (!map.getLayer(id)) return false;
        return map.getLayoutProperty(id, 'visibility') !== 'none';
      });
      if (activeIds.length === 0) return;

      const features = map.queryRenderedFeatures(e.point, { layers: activeIds });
      if (!features.length) {
        map.getCanvas().style.cursor = '';
        popup.remove();
        setHoveredAsset(null);
        return;
      }

      const id = features[0].properties?.id;
      const asset = typeof id === 'string' ? ASSET_BY_ID.get(id) : undefined;
      if (!asset) {
        map.getCanvas().style.cursor = '';
        popup.remove();
        setHoveredAsset(null);
        return;
      }

      map.getCanvas().style.cursor = 'pointer';
      setHoveredAsset(asset);
      popup
        .setLngLat(e.lngLat)
        .setHTML(`
          <div style="font-family:var(--font-mono);font-size:8.5px;text-transform:uppercase;letter-spacing:0.12em;color:#6b7280;margin-bottom:2px;">
            ${escapeHtml(ASSET_KIND_LABELS[asset.kind])}
          </div>
          <div style="font-family:var(--font-serif);font-size:13px;font-weight:600;color:#111827;line-height:1.25;">
            ${escapeHtml(asset.name)}
          </div>
          <div style="font-family:var(--font-mono);font-size:9.5px;color:#4b5563;margin-top:3px;">
            ${escapeHtml(getHoverSummary(asset))}
          </div>
        `)
        .addTo(map);
    });

    map.on('click', (e: maplibregl.MapMouseEvent) => {
      const activeIds = INTERACTIVE_LAYER_IDS.filter((id) => {
        if (!map.getLayer(id)) return false;
        return map.getLayoutProperty(id, 'visibility') !== 'none';
      });
      if (activeIds.length === 0) return;

      const features = map.queryRenderedFeatures(e.point, { layers: activeIds });
      if (!features.length) return;

      const id = features[0].properties?.id;
      const asset = typeof id === 'string' ? ASSET_BY_ID.get(id) : undefined;
      if (asset) {
        popup.remove();
        handleSelectRef.current(asset, false);
      }
    });

    return () => {
      popup.remove();
      map.remove();
      mapRef.current = null;
      popupRef.current = null;
    };
  }, []);

  // Theme switch
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    if (loadedThemeRef.current === mapTheme) return;

    loadedThemeRef.current = mapTheme;
    map.setStyle(mapTheme === 'dark' ? CARTO_DARK_MATTER_STYLE : CARTO_POSITRON_STYLE);
    map.once('style.load', () => {
      mountRef.current(map, mapTheme === 'dark');
    });
  }, [mapTheme, mapReady]);

  // Layer visibility sync
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    (Object.keys(LAYER_MAP_IDS) as LayerKey[]).forEach((key) => {
      const vis = layers[key] ? 'visible' : 'none';
      LAYER_MAP_IDS[key].forEach((layerId) => {
        if (map.getLayer(layerId)) {
          map.setLayoutProperty(layerId, 'visibility', vis);
        }
      });
    });
  }, [layers, mapReady]);

  // Highlight halo sync
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const src = map.getSource('src-highlight') as maplibregl.GeoJSONSource | undefined;
    if (!src) return;
    src.setData(buildHighlightGeoJson(hoveredAsset ?? selectedAsset));
  }, [hoveredAsset, selectedAsset, mapReady]);

  // Universal Search across all corridor assets and national visions
  const searchResults = useMemo<
    Array<
      | { kind: 'asset'; id: string; title: string; badge: string; asset: CorridorAsset }
      | { kind: 'vision'; id: string; title: string; badge: string; vision: NationalVision }
    >
  >(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    const matchedVisions = NATIONAL_VISIONS.filter(
      (v) =>
        v.vision.toLowerCase().includes(q) ||
        v.country.toLowerCase().includes(q) ||
        v.explanation.toLowerCase().includes(q) ||
        'national vision'.includes(q)
    ).map((v) => ({
      kind: 'vision' as const,
      id: v.id,
      title: v.vision,
      badge: `${v.shortCountry} Vision`,
      vision: v,
    }));

    const matchedAssets = ALL_CORRIDOR_ASSETS.filter((asset) => {
      if (asset.name.toLowerCase().includes(q)) return true;
      if (ASSET_KIND_LABELS[asset.kind].toLowerCase().includes(q)) return true;
      if ('country' in asset && asset.country.toLowerCase().includes(q)) return true;
      if ('countrySection' in asset && asset.countrySection.toLowerCase().includes(q)) return true;
      if ('region' in asset && asset.region.toLowerCase().includes(q)) return true;
      if ('location' in asset && asset.location.toLowerCase().includes(q)) return true;
      if ('participants' in asset && asset.participants.toLowerCase().includes(q)) return true;
      return false;
    }).map((asset) => ({
      kind: 'asset' as const,
      id: asset.id,
      title: asset.name,
      badge: ASSET_KIND_LABELS[asset.kind],
      asset,
    }));

    return [...matchedVisions, ...matchedAssets].slice(0, 12);
  }, [searchQuery]);

  // Flat editorial surface classes matching DESIGN.md
  const panelBg = isDark ? 'bg-[#111318] text-neutral-100' : 'bg-white text-gray-900';
  const barBg = isDark ? 'bg-[#111318] text-neutral-100' : 'bg-gray-50 text-gray-900';
  const rule = isDark ? 'border-neutral-800' : 'border-gray-300';
  const subRule = isDark ? 'border-neutral-800/70' : 'border-gray-200';
  const muted = isDark ? 'text-neutral-400' : 'text-gray-500';

  const pillars: {
    id: string;
    heading: string;
    items: { key: LayerKey; label: string; swatch: React.ReactNode }[];
  }[] = [
    {
      id: 'transport',
      heading: 'I. Transport & Logistics',
      items: [
        {
          key: 'maritime',
          label: 'Maritime shipping lanes',
          swatch: (
            <svg width="20" height="8" aria-hidden="true">
              <line x1="0" y1="4" x2="20" y2="4" stroke={isDark ? '#93c5fd' : '#1b365d'} strokeWidth="1.6" strokeDasharray="4 2" />
            </svg>
          ),
        },
        {
          key: 'ports',
          label: 'Ports (23 nodes)',
          swatch: (
            <svg width="20" height="8" aria-hidden="true">
              <circle cx="10" cy="4" r="3" fill={isDark ? '#e5e7eb' : '#1b365d'} />
            </svg>
          ),
        },
        {
          key: 'railways',
          label: 'Overland rail & border gaps',
          swatch: (
            <svg width="20" height="8" aria-hidden="true">
              <line x1="0" y1="4" x2="20" y2="4" stroke={isDark ? '#f3f4f6' : '#111827'} strokeWidth="2.2" />
              <line x1="0" y1="4" x2="20" y2="4" stroke={isDark ? '#111318' : '#ffffff'} strokeWidth="0.9" strokeDasharray="2 2.5" />
            </svg>
          ),
        },
      ],
    },
    {
      id: 'digital',
      heading: 'II. Digital Connectivity',
      items: [
        {
          key: 'cables',
          label: 'Subsea cable systems (8)',
          swatch: (
            <svg width="20" height="8" aria-hidden="true">
              <line x1="0" y1="4" x2="20" y2="4" stroke={isDark ? '#7dd3fc' : '#35607a'} strokeWidth="1.5" />
            </svg>
          ),
        },
        {
          key: 'datacenters',
          label: 'Data centre ecosystems (9)',
          swatch: (
            <svg width="20" height="8" aria-hidden="true">
              <rect x="7" y="1" width="6" height="6" fill={isDark ? '#7dd3fc' : '#35607a'} />
            </svg>
          ),
        },
        {
          key: 'incidents',
          label: '2026 GCC cloud incidents',
          swatch: (
            <svg width="20" height="8" aria-hidden="true">
              <circle cx="10" cy="4" r="3" fill="none" stroke={isDark ? '#f87171' : '#9b2226'} strokeWidth="1.4" />
              <circle cx="10" cy="4" r="1.2" fill={isDark ? '#f87171' : '#9b2226'} />
            </svg>
          ),
        },
      ],
    },
    {
      id: 'energy',
      heading: 'III. Energy Integration',
      items: [
        {
          key: 'energyHubs',
          label: 'H2 / ammonia & PV hubs (4)',
          swatch: (
            <svg width="20" height="8" aria-hidden="true">
              <polygon points="10,0.5 13.5,4 10,7.5 6.5,4" fill={isDark ? '#6ee7b7' : '#2d6a4f'} />
            </svg>
          ),
        },
        {
          key: 'pipelines',
          label: 'Crude & H2 pipelines (4)',
          swatch: (
            <svg width="20" height="8" aria-hidden="true">
              <line x1="0" y1="4" x2="20" y2="4" stroke={isDark ? '#fdba74' : '#8c4a27'} strokeWidth="1.6" strokeDasharray="4 2" />
            </svg>
          ),
        },
        {
          key: 'hvdc',
          label: 'HVDC interconnectors (7)',
          swatch: (
            <svg width="20" height="8" aria-hidden="true">
              <line x1="0" y1="4" x2="20" y2="4" stroke={isDark ? '#6ee7b7' : '#2d6a4f'} strokeWidth="1.6" />
            </svg>
          ),
        },
      ],
    },
    {
      id: 'security',
      heading: 'IV. Security & Chokepoints',
      items: [
        {
          key: 'chokepoints',
          label: 'Maritime chokepoints (3)',
          swatch: (
            <svg width="20" height="8" aria-hidden="true">
              <polygon points="10,0.5 13.5,4 10,7.5 6.5,4" fill="none" stroke={isDark ? '#f87171' : '#9b2226'} strokeWidth="1.4" />
            </svg>
          ),
        },
        {
          key: 'securityZones',
          label: 'Security frameworks (8)',
          swatch: (
            <svg width="20" height="8" aria-hidden="true">
              <line x1="0" y1="4" x2="20" y2="4" stroke={isDark ? '#9ca3af' : '#4b5563'} strokeWidth="1.2" strokeDasharray="3 3" />
            </svg>
          ),
        },
      ],
    },
  ];

  const renderLayerList = () => (
    <div>
      {pillars.map((pillar) => {
        const keys = pillar.items.map((i) => i.key);
        const allOn = keys.every((k) => layers[k]);
        return (
          <section key={pillar.id} className={`py-3.5 px-4 border-b last:border-b-0 ${subRule}`}>
            <div className="flex items-center justify-between mb-2">
              <h2 className={`font-mono text-[9.5px] uppercase tracking-[0.14em] font-semibold ${muted}`}>
                {pillar.heading}
              </h2>
              <button
                type="button"
                onClick={() => togglePillar(keys)}
                className={`font-mono text-[9px] uppercase tracking-wider underline-offset-2 hover:underline cursor-pointer ${muted}`}
              >
                {allOn ? 'Hide' : 'All'}
              </button>
            </div>
            <div className="space-y-1">
              {pillar.items.map((item) => {
                const checked = layers[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => toggleLayer(item.key)}
                    className={`w-full flex items-center justify-between gap-2 py-1 text-left cursor-pointer group ${
                      checked
                        ? isDark
                          ? 'text-neutral-100'
                          : 'text-gray-900'
                        : isDark
                          ? 'text-neutral-500 hover:text-neutral-300'
                          : 'text-gray-500 hover:text-gray-800'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-3 h-3 border shrink-0 flex items-center justify-center transition-colors ${
                          checked
                            ? isDark
                              ? 'bg-neutral-100 border-neutral-100'
                              : 'bg-gray-900 border-gray-900'
                            : isDark
                              ? 'border-neutral-600 bg-transparent'
                              : 'border-gray-400 bg-white'
                        }`}
                      >
                        {checked && (
                          <span
                            className={`w-1.5 h-1.5 ${isDark ? 'bg-neutral-950' : 'bg-white'}`}
                          />
                        )}
                      </span>
                      <span className="text-[12px] font-sans truncate">{item.label}</span>
                    </span>
                    <span className="shrink-0 opacity-90">{item.swatch}</span>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}

      {/* Table 1 Bilateral Trade Flows (clean print table) */}
      <section className={`py-3.5 px-4 ${isDark ? 'bg-[#151820]' : 'bg-gray-50'}`}>
        <div className={`font-mono text-[9px] uppercase tracking-[0.14em] mb-2 ${muted}`}>
          Goods Trade Volume
        </div>
        <table className="w-full text-[11.5px] font-mono tabular-nums">
          <tbody>
            {TRADE_FLOWS.map((tf) => (
              <tr
                key={tf.id}
                title={`${tf.corridor}: ${tf.balance}`}
                className={`border-b last:border-b-0 ${subRule}`}
              >
                <td className={`py-1.5 ${muted}`}>{tf.corridor}</td>
                <td className="py-1.5 text-right font-semibold">{tf.volume}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );

  const renderMapKey = () => (
    <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[10.5px] font-sans">
      <div className="flex items-center gap-2">
        <svg width="18" height="6" className="shrink-0" aria-hidden="true">
          <line x1="0" y1="3" x2="18" y2="3" stroke={isDark ? '#93c5fd' : '#1b365d'} strokeWidth="1.6" strokeDasharray="4 2" />
        </svg>
        <span className="truncate">Maritime corridor</span>
      </div>
      <div className="flex items-center gap-2">
        <svg width="18" height="6" className="shrink-0" aria-hidden="true">
          <line x1="0" y1="3" x2="18" y2="3" stroke="#9ca3af" strokeWidth="1.2" strokeDasharray="1.5 2.5" />
        </svg>
        <span className="truncate">Suez route</span>
      </div>
      <div className="flex items-center gap-2">
        <svg width="18" height="6" className="shrink-0" aria-hidden="true">
          <line x1="0" y1="3" x2="18" y2="3" stroke={isDark ? '#f3f4f6' : '#111827'} strokeWidth="2.2" />
          <line x1="0" y1="3" x2="18" y2="3" stroke={isDark ? '#111318' : '#ffffff'} strokeWidth="0.9" strokeDasharray="2 2.5" />
        </svg>
        <span className="truncate">Built railway</span>
      </div>
      <div className="flex items-center gap-2">
        <svg width="18" height="6" className="shrink-0" aria-hidden="true">
          <line x1="0" y1="3" x2="18" y2="3" stroke={isDark ? '#fbbf24' : '#9a6324'} strokeWidth="1.7" strokeDasharray="4 2" />
        </svg>
        <span className="truncate">Under construction</span>
      </div>
      <div className="flex items-center gap-2">
        <svg width="18" height="6" className="shrink-0" aria-hidden="true">
          <line x1="0" y1="3" x2="18" y2="3" stroke={isDark ? '#f87171' : '#9b2226'} strokeWidth="1.6" strokeDasharray="2 2" />
        </svg>
        <span className="truncate">Missing rail link</span>
      </div>
      <div className="flex items-center gap-2">
        <svg width="18" height="6" className="shrink-0" aria-hidden="true">
          <line x1="0" y1="3" x2="18" y2="3" stroke={isDark ? '#7dd3fc' : '#35607a'} strokeWidth="1.4" />
        </svg>
        <span className="truncate">Subsea cable</span>
      </div>
      <div className="flex items-center gap-2">
        <svg width="18" height="8" className="shrink-0" aria-hidden="true">
          <circle cx="5" cy="4" r="2.8" fill={isDark ? '#e5e7eb' : '#1b365d'} />
          <circle cx="13" cy="4" r="2.8" fill="none" stroke={isDark ? '#5eead4' : '#2a6f68'} strokeWidth="1.4" />
        </svg>
        <span className="truncate">Core / bypass port</span>
      </div>
      <div className="flex items-center gap-2">
        <svg width="18" height="8" className="shrink-0" aria-hidden="true">
          <polygon points="9,0.5 12.5,4 9,7.5 5.5,4" fill="none" stroke={isDark ? '#f87171' : '#9b2226'} strokeWidth="1.4" />
        </svg>
        <span className="truncate">Chokepoint</span>
      </div>
    </div>
  );

  const visionsActive =
    leftTab === 'visions' && (sidebarOpen || mobilePanelOpen);

  return (
    <div
      className={`w-full h-full flex flex-col overflow-hidden select-none ${
        isDark ? 'bg-[#0e1015] text-neutral-100' : 'bg-gray-50 text-gray-900'
      }`}
    >
      {/* ── Architectural Top Bar (matches app/layout.tsx) ── */}
      <header className={`h-12 px-4 border-b flex items-center justify-between gap-3 shrink-0 z-[480] ${barBg} ${rule}`}>
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] hover:underline underline-offset-4 shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span className="hidden sm:inline">IMEC Radar</span>
          </Link>
          <span className={`h-4 w-px shrink-0 ${isDark ? 'bg-neutral-800' : 'bg-gray-300'}`} />
          <h1 className="font-serif font-semibold text-[14px] sm:text-[15px] tracking-tight truncate">
            Corridor Infrastructure & Security Readiness
          </h1>
          <span className={`hidden lg:inline font-mono text-[9.5px] uppercase tracking-[0.14em] ${muted}`}>
            June 2026
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* National Visions Shortcut (Desktop & Mobile) */}
          <button
            type="button"
            onClick={() => {
              if (typeof window !== 'undefined' && window.innerWidth < 768) {
                if (mobilePanelOpen && leftTab === 'visions') {
                  setMobilePanelOpen(false);
                } else {
                  setLeftTab('visions');
                  setMobilePanelOpen(true);
                }
              } else {
                if (sidebarOpen && leftTab === 'visions') {
                  setLeftTab('layers');
                } else {
                  setLeftTab('visions');
                  setSidebarOpen(true);
                }
              }
            }}
            className={`inline-flex items-center gap-1.5 h-8 px-2.5 border font-mono text-[10px] uppercase tracking-[0.12em] transition-colors cursor-pointer rounded-none ${
              visionsActive
                ? isDark
                  ? 'bg-neutral-100 text-neutral-950 border-neutral-100'
                  : 'bg-gray-900 text-white border-gray-900'
                : `${panelBg} ${rule} ${isDark ? 'hover:border-neutral-600' : 'hover:border-gray-500'}`
            }`}
          >
            <span>Visions</span>
          </button>

          {/* Mobile Layers Button */}
          <button
            type="button"
            onClick={() => {
              if (mobilePanelOpen && leftTab === 'layers') {
                setMobilePanelOpen(false);
              } else {
                setLeftTab('layers');
                setMobilePanelOpen(true);
              }
            }}
            className={`md:hidden inline-flex items-center gap-1.5 h-8 px-2.5 border font-mono text-[10px] uppercase tracking-wider cursor-pointer rounded-none ${panelBg} ${rule}`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Layers</span>
          </button>

          {/* Reset Corridor View */}
          <button
            type="button"
            onClick={resetCorridorView}
            title="Reset corridor extent"
            className={`inline-flex items-center gap-1.5 h-8 px-2.5 border font-mono text-[10px] uppercase tracking-[0.12em] transition-colors cursor-pointer rounded-none ${panelBg} ${rule} ${
              isDark ? 'hover:border-neutral-600' : 'hover:border-gray-500'
            }`}
          >
            <RotateCcw className="w-3 h-3" strokeWidth={1.5} />
            <span className="hidden sm:inline">Reset View</span>
          </button>

          {/* Light / Dark Paper Toggle */}
          <button
            type="button"
            onClick={() => setMapTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            aria-label="Toggle map contrast theme"
            title={isDark ? 'Switch to Light Paper basemap' : 'Switch to Dark basemap'}
            className={`inline-flex items-center justify-center w-8 h-8 border transition-colors cursor-pointer rounded-none ${panelBg} ${rule} ${
              isDark ? 'hover:border-neutral-600' : 'hover:border-gray-500'
            }`}
          >
            {isDark ? <Sun className="w-3.5 h-3.5" strokeWidth={1.5} /> : <Moon className="w-3.5 h-3.5" strokeWidth={1.5} />}
          </button>
        </div>
      </header>

      {/* ── Main Workspace: Left Index Rail | Map Canvas | Right Detail Panel ── */}
      <div className="flex-1 flex min-h-0 relative">
        {/* Desktop Left Index Panel */}
        {sidebarOpen && (
          <aside
            aria-label="Corridor controls and national visions"
            className={`hidden md:flex w-[312px] h-full shrink-0 border-r flex-col overflow-hidden ${panelBg} ${rule}`}
          >
            {/* Search Input */}
            <div className={`px-4 py-3 border-b shrink-0 relative ${subRule}`}>
              <div className="relative">
                <Search className={`w-3.5 h-3.5 absolute left-2.5 top-2.5 ${muted}`} strokeWidth={1.5} />
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => setSearchOpen(true)}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Find port, rail, cable, vision, pact..."
                  className={`w-full pl-8 pr-7 py-1.5 border text-[12px] font-sans rounded-none focus:outline-none ${
                    isDark
                      ? 'bg-[#171a21] border-neutral-700 text-neutral-100 placeholder-neutral-500 focus:border-neutral-500'
                      : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400 focus:border-gray-900 focus:bg-white'
                  }`}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className={`absolute right-2 top-2 cursor-pointer ${muted}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {searchOpen && searchResults.length > 0 && (
                <div
                  className={`absolute left-4 right-4 top-[calc(100%-6px)] z-50 max-h-64 overflow-y-auto border brutalist-scrollbar ${panelBg} ${rule}`}
                >
                  {searchResults.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        if (item.kind === 'vision') {
                          handleSelectVision(item.vision);
                        } else {
                          handleSelectAsset(item.asset, true);
                        }
                      }}
                      className={`w-full px-3 py-2 text-left border-b last:border-b-0 flex items-center justify-between gap-2 text-[11.5px] cursor-pointer ${subRule} ${
                        isDark ? 'hover:bg-neutral-800/80' : 'hover:bg-gray-100'
                      }`}
                    >
                      <span className="font-sans truncate">{item.title}</span>
                      <span className={`font-mono text-[8.5px] uppercase shrink-0 ${muted}`}>
                        {item.badge}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Layers | National Visions Switcher */}
            <div
              role="tablist"
              aria-label="Map panel view"
              className={`grid grid-cols-2 border-b shrink-0 ${rule}`}
            >
              <button
                type="button"
                role="tab"
                aria-selected={leftTab === 'layers'}
                onClick={() => setLeftTab('layers')}
                className={`py-2.5 px-3 font-mono text-[9.5px] uppercase tracking-[0.14em] border-r transition-colors cursor-pointer ${rule} ${
                  leftTab === 'layers'
                    ? isDark
                      ? 'bg-[#171b24] text-neutral-100 font-semibold'
                      : 'bg-gray-100 text-gray-900 font-semibold'
                    : `${muted} ${isDark ? 'hover:text-neutral-200' : 'hover:text-gray-900'}`
                }`}
              >
                Layers
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={leftTab === 'visions'}
                onClick={() => setLeftTab('visions')}
                className={`py-2.5 px-3 font-mono text-[9.5px] uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                  leftTab === 'visions'
                    ? isDark
                      ? 'bg-[#171b24] text-neutral-100 font-semibold'
                      : 'bg-gray-100 text-gray-900 font-semibold'
                    : `${muted} ${isDark ? 'hover:text-neutral-200' : 'hover:text-gray-900'}`
                }`}
              >
                National Visions
              </button>
            </div>

            {/* Active Panel Body */}
            <div className="flex-1 overflow-y-auto brutalist-scrollbar">
              {leftTab === 'layers' ? (
                renderLayerList()
              ) : (
                <NationalVisionsPanel
                  isDark={isDark}
                  subRule={subRule}
                  muted={muted}
                  countryFilter={visionCountryFilter}
                  onFilterChange={setVisionCountryFilter}
                  selectedVisionId={selectedVision?.id ?? null}
                  onSelectVision={handleSelectVision}
                />
              )}
            </div>
          </aside>
        )}

        {/* Center Map Canvas */}
        <div className="flex-1 h-full relative min-w-0">
          <div ref={mapContainerRef} className="w-full h-full absolute inset-0" />

          {/* Desktop Collapse / Expand Sidebar Toggle */}
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            title={sidebarOpen ? 'Hide side panel' : 'Show side panel'}
            aria-label={sidebarOpen ? 'Hide side panel' : 'Show side panel'}
            className={`hidden md:inline-flex items-center justify-center w-8 h-8 border absolute top-3 left-3 z-[420] cursor-pointer rounded-none transition-colors ${panelBg} ${rule} ${
              isDark ? 'hover:border-neutral-500' : 'hover:border-gray-600'
            }`}
          >
            {sidebarOpen ? (
              <PanelLeftClose className="w-3.5 h-3.5" strokeWidth={1.5} />
            ) : (
              <PanelLeftOpen className="w-3.5 h-3.5" strokeWidth={1.5} />
            )}
          </button>

          {/* Desktop Flat Paper Map Key (Bottom-Left) */}
          <div
            className={`hidden md:block absolute bottom-3 left-3 z-[420] w-[284px] border rounded-none ${panelBg} ${rule}`}
          >
            <button
              type="button"
              onClick={() => setLegendOpen((v) => !v)}
              className={`w-full px-3 py-1.5 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.14em] cursor-pointer ${muted}`}
            >
              <span>Key</span>
              <span>{legendOpen ? '−' : '+'}</span>
            </button>
            {legendOpen && (
              <div className={`px-3 py-2.5 border-t ${subRule}`}>
                {renderMapKey()}
              </div>
            )}
          </div>
        </div>

        {/* Right Detail Panel (Desktop flex rail / Mobile bottom sheet) */}
        <AssetDetailDrawer
          asset={selectedAsset}
          isDark={isDark}
          onClose={() => setSelectedAsset(null)}
          onFocus={focusAsset}
        />

        {/* Mobile Selected Vision Bottom Card */}
        {selectedVision && !selectedAsset && !mobilePanelOpen && (
          <aside
            aria-label="Selected national vision"
            className={`md:hidden fixed inset-x-0 bottom-0 z-[460] border-t px-4 py-3.5 rounded-none ${panelBg} ${rule}`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className={`font-mono text-[9.5px] uppercase tracking-[0.12em] ${muted}`}>
                  {selectedVision.country} — {selectedVision.announcedDate}
                </div>
                <h2 className="font-serif text-[16px] font-semibold leading-snug mt-0.5">
                  {selectedVision.vision}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedVision(null)}
                aria-label="Close vision summary"
                className={`p-1 border border-transparent ${muted}`}
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
            <p className={`font-sans text-[12.5px] leading-relaxed mt-2 ${isDark ? 'text-neutral-300' : 'text-gray-700'}`}>
              {selectedVision.explanation}
            </p>
            {selectedVision.announcedNote && (
              <div className={`font-mono text-[9px] mt-1.5 ${muted}`}>
                {selectedVision.announcedNote}
              </div>
            )}
          </aside>
        )}

        {/* Mobile Full-Width Flat Layers / Visions & Search Sheet */}
        {mobilePanelOpen && (
          <div
            className={`md:hidden fixed inset-x-0 bottom-0 top-12 z-[470] flex flex-col overflow-hidden border-t ${panelBg} ${rule}`}
          >
            <div className={`px-4 py-3 border-b flex items-center justify-between gap-2 shrink-0 ${rule}`}>
              <div className="relative flex-1">
                <Search className={`w-3.5 h-3.5 absolute left-2.5 top-2.5 ${muted}`} strokeWidth={1.5} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Find port, rail, cable, vision, pact..."
                  className={`w-full pl-8 pr-7 py-1.5 border text-[12px] font-sans rounded-none focus:outline-none ${
                    isDark
                      ? 'bg-[#171a21] border-neutral-700 text-neutral-100 placeholder-neutral-500'
                      : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'
                  }`}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className={`absolute right-2 top-2 ${muted}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => setMobilePanelOpen(false)}
                aria-label="Close panel"
                className={`p-1.5 border ${rule}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Mobile Tab Switcher */}
            {searchResults.length === 0 && (
              <div className={`grid grid-cols-2 border-b shrink-0 ${rule}`}>
                <button
                  type="button"
                  onClick={() => setLeftTab('layers')}
                  className={`py-2.5 px-3 font-mono text-[9.5px] uppercase tracking-[0.14em] border-r ${rule} ${
                    leftTab === 'layers'
                      ? isDark
                        ? 'bg-[#171b24] text-neutral-100 font-semibold'
                        : 'bg-gray-100 text-gray-900 font-semibold'
                      : muted
                  }`}
                >
                  Layers
                </button>
                <button
                  type="button"
                  onClick={() => setLeftTab('visions')}
                  className={`py-2.5 px-3 font-mono text-[9.5px] uppercase tracking-[0.14em] ${
                    leftTab === 'visions'
                      ? isDark
                        ? 'bg-[#171b24] text-neutral-100 font-semibold'
                        : 'bg-gray-100 text-gray-900 font-semibold'
                      : muted
                  }`}
                >
                  National Visions
                </button>
              </div>
            )}

            {searchResults.length > 0 ? (
              <div className="flex-1 overflow-y-auto">
                {searchResults.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (item.kind === 'vision') {
                        handleSelectVision(item.vision);
                      } else {
                        handleSelectAsset(item.asset, true);
                      }
                    }}
                    className={`w-full px-4 py-3 text-left border-b last:border-b-0 flex items-center justify-between gap-2 text-[12.5px] ${subRule}`}
                  >
                    <span className="font-sans truncate">{item.title}</span>
                    <span className={`font-mono text-[9px] uppercase shrink-0 ${muted}`}>
                      {item.badge}
                    </span>
                  </button>
                ))}
              </div>
            ) : leftTab === 'layers' ? (
              <div className="flex-1 overflow-y-auto brutalist-scrollbar">
                {renderLayerList()}
                <div className={`px-4 py-3.5 border-t ${subRule}`}>
                  <div className={`font-mono text-[9px] uppercase tracking-[0.14em] mb-2 ${muted}`}>
                    Key
                  </div>
                  {renderMapKey()}
                </div>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto brutalist-scrollbar">
                <NationalVisionsPanel
                  isDark={isDark}
                  subRule={subRule}
                  muted={muted}
                  countryFilter={visionCountryFilter}
                  onFilterChange={setVisionCountryFilter}
                  selectedVisionId={selectedVision?.id ?? null}
                  onSelectVision={handleSelectVision}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
