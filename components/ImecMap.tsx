'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Layers,
  Sun,
  Moon,
  RotateCcw,
  ArrowLeft,
  X,
  ChevronDown,
  ChevronUp,
  Anchor,
  Cable,
  Zap,
  Shield,
  BookOpen,
} from 'lucide-react';
import {
  ALL_CORRIDOR_ASSETS,
  ASSET_KIND_LABELS,
  TRADE_FLOWS,
  getAssetFocusTarget,
  type CorridorAsset,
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
  [3.0, 11.5],
  [76.0, 48.5],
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

function suppressBasemapClutter(map: maplibregl.Map) {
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
        // Ignore layers that cannot be toggled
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
      return `${asset.country} · ${asset.maxAnnualCapacity}`;
    case 'maritime-leg':
      return asset.status;
    case 'rail-hub':
      return `${asset.hubType} · ${asset.country}`;
    case 'railway':
      return asset.statusLabel;
    case 'subsea-cable':
      return `${asset.designCapacity} · ${asset.supplier}`;
    case 'data-center':
      return `${asset.operationalItLoadMW} → ${asset.outlook2030MW} (2030)`;
    case 'cloud-incident':
      return `${asset.date} · ${asset.location}`;
    case 'energy-hub':
      return `${asset.region} · ${asset.renewableInfrastructure}`;
    case 'pipeline':
      return `${asset.fuelType} · ${asset.operational ? 'Operational' : 'Planned / Proposed'}`;
    case 'hvdc':
      return `${asset.capacityMW} · ${asset.route}`;
    case 'chokepoint':
      return 'Critical Strategic Bottleneck';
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

export default function ImecMap() {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const popupRef = useRef<maplibregl.Popup | null>(null);
  const loadedThemeRef = useRef<'light' | 'dark'>('light');

  const [mapTheme, setMapTheme] = useState<'light' | 'dark'>('light');
  const [mapReady, setMapReady] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<CorridorAsset | null>(null);
  const [hoveredAsset, setHoveredAsset] = useState<CorridorAsset | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [hudExpanded, setHudExpanded] = useState(true);
  const [legendExpanded, setLegendExpanded] = useState(true);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  // Default: Pillar 1 (Transport & Logistics) + Chokepoints enabled for instant editorial clarity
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

  const getViewportPadding = useCallback(
    (drawerOpen: boolean) => {
      if (typeof window === 'undefined') {
        return { top: 72, bottom: 72, left: 330, right: drawerOpen ? 400 : 48 };
      }
      if (window.innerWidth < 768) {
        return {
          top: 72,
          bottom: drawerOpen ? Math.round(window.innerHeight * 0.56) : 84,
          left: 20,
          right: 20,
        };
      }
      return {
        top: 72,
        bottom: 72,
        left: hudExpanded ? 336 : 48,
        right: drawerOpen ? 404 : 48,
      };
    },
    [hudExpanded]
  );

  const focusAsset = useCallback(
    (asset: CorridorAsset) => {
      const map = mapRef.current;
      if (!map) return;

      const target = getAssetFocusTarget(asset);
      const padding = getViewportPadding(true);

      if (target.bounds) {
        map.fitBounds(target.bounds, {
          padding,
          maxZoom: 6.4,
          duration: 850,
        });
      } else {
        map.flyTo({
          center: target.center,
          zoom: target.zoom,
          padding,
          duration: 850,
          essential: true,
        });
      }
    },
    [getViewportPadding]
  );

  const resetCorridorView = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    setSelectedAsset(null);
    map.fitBounds(CORRIDOR_BOUNDS, {
      padding: getViewportPadding(false),
      duration: 800,
    });
  }, [getViewportPadding]);

  const handleSelectAsset = useCallback(
    (asset: CorridorAsset, ensureVisible = false) => {
      if (ensureVisible) {
        const key = assetKindToLayerKey(asset.kind);
        setLayers((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
      }
      setSelectedAsset(asset);
      setMobileSheetOpen(false);
      setMobileSearchOpen(false);
      setSearchFocused(false);
      focusAsset(asset);
    },
    [focusAsset]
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

  // Build all GeoJSON layers onto MapLibre on load / theme switch
  const layersStateRef = useRef(layers);
  const handleSelectRef = useRef(handleSelectAsset);
  useEffect(() => {
    layersStateRef.current = layers;
    handleSelectRef.current = handleSelectAsset;
  }, [layers, handleSelectAsset]);

  const mountCorridorLayers = useCallback((map: maplibregl.Map, dark: boolean) => {
    suppressBasemapClutter(map);
    registerCorridorIcons(map, dark);

    const fontStack = detectLabelFont(map);
    const curLayers = layersStateRef.current;
    const vis = (k: LayerKey) => (curLayers[k] ? 'visible' : 'none');

    const textColor = dark ? '#e2e8f0' : '#0f172a';
    const textHalo = dark ? 'rgba(2, 6, 23, 0.9)' : 'rgba(255, 255, 255, 0.94)';
    const casingColor = dark ? 'rgba(2, 6, 23, 0.72)' : 'rgba(255, 255, 255, 0.88)';

    // ── GeoJSON Sources ──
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

    // ── Pillar 4: Security Zones (lowest z-order fills) ──
    map.addLayer({
      id: 'security-zones-fill',
      type: 'fill',
      source: 'src-security-zones',
      layout: { visibility: vis('securityZones') },
      paint: {
        'fill-color': dark ? '#6366f1' : '#4f46e5',
        'fill-opacity': dark ? 0.14 : 0.08,
      },
    });
    map.addLayer({
      id: 'security-zones-outline',
      type: 'line',
      source: 'src-security-zones',
      layout: { visibility: vis('securityZones') },
      paint: {
        'line-color': dark ? '#818cf8' : '#4f46e5',
        'line-width': ['interpolate', ['linear'], ['zoom'], 2.5, 1, 7, 2],
        'line-dasharray': [4, 3],
        'line-opacity': 0.55,
      },
    });

    // ── Pillar 1: Maritime Shipping Lanes ──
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
        'line-color': dark ? '#64748b' : '#94a3b8',
        'line-width': ['interpolate', ['linear'], ['zoom'], 2.5, 1.1, 7, 2.2],
        'line-dasharray': [1.5, 3],
        'line-opacity': dark ? 0.55 : 0.65,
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
        'line-width': ['interpolate', ['linear'], ['zoom'], 2.5, 3.6, 6, 5.8, 9, 7.2],
        'line-opacity': 0.75,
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
        'line-color': dark ? '#38bdf8' : '#1d4e89',
        'line-width': ['interpolate', ['linear'], ['zoom'], 2.5, 1.8, 6, 3.0, 9, 4.0],
        'line-dasharray': [4.5, 2.5],
        'line-opacity': 0.92,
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
        'line-color': '#0d9488',
        'line-width': ['interpolate', ['linear'], ['zoom'], 2.5, 1.4, 6, 2.5, 9, 3.4],
        'line-dasharray': [3, 2.5],
        'line-opacity': 0.85,
      },
    });

    // ── Pillar 2: Subsea Cables ──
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
        'line-width': ['interpolate', ['linear'], ['zoom'], 2.5, 3.0, 7, 5.0],
        'line-opacity': 0.55,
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
        'line-color': dark ? '#22d3ee' : '#0284c7',
        'line-width': ['interpolate', ['linear'], ['zoom'], 2.5, 1.5, 6, 2.5, 9, 3.4],
        'line-opacity': 0.85,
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
        'line-color': dark ? '#67e8f9' : '#0369a1',
        'line-width': ['interpolate', ['linear'], ['zoom'], 2.5, 1.3, 6, 2.2, 9, 3.0],
        'line-dasharray': [2.5, 2.5],
        'line-opacity': 0.82,
      },
    });

    // ── Pillar 3: Energy Pipelines & HVDC Interconnectors ──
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
        'line-color': dark ? '#fb923c' : '#c2410c',
        'line-width': ['interpolate', ['linear'], ['zoom'], 2.5, 2.2, 6, 3.6, 9, 4.6],
        'line-opacity': 0.92,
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
        'line-color': dark ? '#fdba74' : '#ea580c',
        'line-width': ['interpolate', ['linear'], ['zoom'], 2.5, 1.5, 6, 2.6, 9, 3.5],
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
        'line-color': dark ? '#34d399' : '#059669',
        'line-width': ['interpolate', ['linear'], ['zoom'], 2.5, 2.2, 6, 3.6, 9, 4.6],
        'line-opacity': 0.95,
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
        'line-color': dark ? '#6ee7b7' : '#10b981',
        'line-width': ['interpolate', ['linear'], ['zoom'], 2.5, 1.5, 6, 2.6, 9, 3.4],
        'line-dasharray': [3, 2],
        'line-opacity': 0.85,
      },
    });

    // ── Pillar 1: Overland Railways (Built / Under Construction / Missing Gaps) ──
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
        'line-width': ['interpolate', ['linear'], ['zoom'], 2.5, 4.2, 6, 6.4, 9, 8.0],
        'line-opacity': 0.85,
      },
    });
    map.addLayer({
      id: 'rail-built-line',
      type: 'line',
      source: 'src-railways',
      filter: ['==', ['get', 'operationalStatus'], 'built'],
      layout: {
        visibility: vis('railways'),
        'line-cap': 'round',
        'line-join': 'round',
      },
      paint: {
        'line-color': dark ? '#f8fafc' : '#1e293b',
        'line-width': ['interpolate', ['linear'], ['zoom'], 2.5, 2.3, 6, 3.8, 9, 4.8],
      },
    });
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
        'line-color': '#d97706',
        'line-width': ['interpolate', ['linear'], ['zoom'], 2.5, 2.2, 6, 3.6, 9, 4.6],
        'line-dasharray': [4, 2],
      },
    });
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
        'line-color': dark ? '#fb7185' : '#be123c',
        'line-width': ['interpolate', ['linear'], ['zoom'], 2.5, 1.9, 6, 3.2, 9, 4.2],
        'line-dasharray': [2.2, 2.2],
      },
    });

    // ── Hover / Selection Highlight Layers ──
    map.addLayer({
      id: 'highlight-line',
      type: 'line',
      source: 'src-highlight',
      filter: ['==', ['geometry-type'], 'LineString'],
      paint: {
        'line-color': dark ? '#facc15' : '#0ea5e9',
        'line-width': ['interpolate', ['linear'], ['zoom'], 2.5, 6.5, 8, 10],
        'line-opacity': 0.42,
      },
    });
    map.addLayer({
      id: 'highlight-point',
      type: 'circle',
      source: 'src-highlight',
      filter: ['==', ['geometry-type'], 'Point'],
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 2.5, 13, 8, 18],
        'circle-color': dark ? 'rgba(56, 189, 248, 0.22)' : 'rgba(14, 165, 233, 0.18)',
        'circle-stroke-width': 2.2,
        'circle-stroke-color': dark ? '#38bdf8' : '#0284c7',
      },
    });

    // ── Point Symbol Layers (Collision-Aware + Zoom-Dependent Labels) ──

    // 1. Maritime Ports (tiered zoom visibility & collision rules)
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
          ['case', ['==', ['get', 'tier'], 1], 1.05, 0.88],
        ],
        'icon-allow-overlap': ['step', ['zoom'], false, 5.2, true],
        'icon-ignore-placement': false,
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
        'text-size': ['interpolate', ['linear'], ['zoom'], 2.8, 10, 6, 11.5],
        'text-variable-anchor': ['top', 'bottom', 'left', 'right'],
        'text-radial-offset': 0.95,
        'text-optional': true,
        'text-allow-overlap': false,
      },
      paint: {
        'text-color': textColor,
        'text-halo-color': textHalo,
        'text-halo-width': 1.8,
      },
    });

    // 2. Rail Hubs & Border Gaps
    map.addLayer({
      id: 'rail-hubs-symbol',
      type: 'symbol',
      source: 'src-rail-hubs',
      minzoom: 3.4,
      layout: {
        visibility: vis('railways'),
        'icon-image': ['get', 'icon'],
        'icon-size': ['interpolate', ['linear'], ['zoom'], 3.4, 0.65, 7, 0.95],
        'icon-allow-overlap': false,
        'text-field': ['step', ['zoom'], '', 4.4, ['get', 'shortLabel']],
        'text-font': fontStack,
        'text-size': 9.5,
        'text-variable-anchor': ['bottom', 'top', 'right', 'left'],
        'text-radial-offset': 0.9,
        'text-optional': true,
      },
      paint: {
        'text-color': dark ? '#cbd5e1' : '#334155',
        'text-halo-color': textHalo,
        'text-halo-width': 1.6,
      },
    });

    // 3. Data Centre Ecosystems (Table 5)
    map.addLayer({
      id: 'datacenters-symbol',
      type: 'symbol',
      source: 'src-datacenters',
      layout: {
        visibility: vis('datacenters'),
        'icon-image': 'icon-dc',
        'icon-size': ['interpolate', ['linear'], ['zoom'], 2.5, 0.72, 6, 0.98],
        'icon-allow-overlap': true,
        'text-field': ['step', ['zoom'], ['get', 'shortLabel'], 2.5, ['get', 'shortLabel']],
        'text-font': fontStack,
        'text-size': ['interpolate', ['linear'], ['zoom'], 2.8, 9.5, 6, 11],
        'text-variable-anchor': ['top', 'bottom', 'right', 'left'],
        'text-radial-offset': 1.0,
        'text-optional': true,
      },
      paint: {
        'text-color': dark ? '#7dd3fc' : '#0369a1',
        'text-halo-color': textHalo,
        'text-halo-width': 1.8,
      },
    });

    // 4. 2026 GCC Cloud Incidents (Table 7)
    map.addLayer({
      id: 'incidents-symbol',
      type: 'symbol',
      source: 'src-incidents',
      layout: {
        visibility: vis('incidents'),
        'icon-image': 'icon-incident',
        'icon-size': ['interpolate', ['linear'], ['zoom'], 2.5, 0.78, 6, 1.05],
        'icon-allow-overlap': true,
        'text-field': ['step', ['zoom'], '', 4.3, ['get', 'shortLabel']],
        'text-font': fontStack,
        'text-size': 9.5,
        'text-variable-anchor': ['top', 'right', 'left', 'bottom'],
        'text-radial-offset': 1.05,
        'text-optional': true,
      },
      paint: {
        'text-color': dark ? '#fca5a5' : '#b91c1c',
        'text-halo-color': textHalo,
        'text-halo-width': 1.8,
      },
    });

    // 5. Energy & Hydrogen Export Hubs (Table 8A)
    map.addLayer({
      id: 'energy-hubs-symbol',
      type: 'symbol',
      source: 'src-energy-hubs',
      layout: {
        visibility: vis('energyHubs'),
        'icon-image': 'icon-energy-hub',
        'icon-size': ['interpolate', ['linear'], ['zoom'], 2.5, 0.78, 6, 1.02],
        'icon-allow-overlap': true,
        'text-field': ['get', 'shortLabel'],
        'text-font': fontStack,
        'text-size': 10,
        'text-variable-anchor': ['top', 'bottom', 'left', 'right'],
        'text-radial-offset': 1.05,
        'text-optional': true,
      },
      paint: {
        'text-color': dark ? '#6ee7b7' : '#047857',
        'text-halo-color': textHalo,
        'text-halo-width': 1.8,
      },
    });

    // 6. Security Mechanism Anchors (Table 10)
    map.addLayer({
      id: 'security-anchors-symbol',
      type: 'symbol',
      source: 'src-security-anchors',
      layout: {
        visibility: vis('securityZones'),
        'icon-image': 'icon-security',
        'icon-size': ['interpolate', ['linear'], ['zoom'], 2.5, 0.72, 6, 0.96],
        'icon-allow-overlap': false,
        'text-field': ['step', ['zoom'], ['get', 'shortLabel'], 2.5, ['get', 'shortLabel']],
        'text-font': fontStack,
        'text-size': 9.5,
        'text-variable-anchor': ['bottom', 'top', 'left', 'right'],
        'text-radial-offset': 1.0,
        'text-optional': true,
      },
      paint: {
        'text-color': dark ? '#c7d2fe' : '#3730a3',
        'text-halo-color': textHalo,
        'text-halo-width': 1.8,
      },
    });

    // 7. Strategic Chokepoints (always top-most alert symbol)
    map.addLayer({
      id: 'chokepoints-symbol',
      type: 'symbol',
      source: 'src-chokepoints',
      layout: {
        visibility: vis('chokepoints'),
        'icon-image': 'icon-chokepoint',
        'icon-size': ['interpolate', ['linear'], ['zoom'], 2.5, 0.78, 6, 1.05],
        'icon-allow-overlap': true,
        'text-field': ['get', 'shortLabel'],
        'text-font': fontStack,
        'text-size': 10,
        'text-variable-anchor': ['bottom', 'top', 'right', 'left'],
        'text-radial-offset': 1.1,
        'text-optional': true,
      },
      paint: {
        'text-color': dark ? '#fca5a5' : '#991b1b',
        'text-halo-color': textHalo,
        'text-halo-width': 2.0,
      },
    });
  }, []);

  const mountRef = useRef(mountCorridorLayers);
  const paddingRef = useRef(getViewportPadding);
  useEffect(() => {
    mountRef.current = mountCorridorLayers;
    paddingRef.current = getViewportPadding;
  }, [mountCorridorLayers, getViewportPadding]);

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
      offset: 12,
    });
    popupRef.current = popup;
    mapRef.current = map;
    loadedThemeRef.current = 'light';

    const onLoad = () => {
      mountRef.current(map, loadedThemeRef.current === 'dark');
      setMapReady(true);
      map.fitBounds(CORRIDOR_BOUNDS, {
        padding: paddingRef.current(false),
        duration: 0,
      });
    };

    map.on('load', onLoad);

    // Unified pointer hover + click across all interactive corridor layers
    const handleMouseMove = (e: maplibregl.MapMouseEvent) => {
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
          <div style="font-family:var(--font-mono);font-size:8.5px;text-transform:uppercase;letter-spacing:0.14em;color:#94a3b8;margin-bottom:2px;">
            ${escapeHtml(ASSET_KIND_LABELS[asset.kind])}
          </div>
          <div style="font-family:var(--font-sans);font-size:12px;font-weight:600;color:#f8fafc;line-height:1.3;">
            ${escapeHtml(asset.name)}
          </div>
          <div style="font-family:var(--font-mono);font-size:9.5px;color:#cbd5e1;margin-top:3px;">
            ${escapeHtml(getHoverSummary(asset))}
          </div>
        `)
        .addTo(map);
    };

    const handleClick = (e: maplibregl.MapMouseEvent) => {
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
    };

    map.on('mousemove', handleMouseMove);
    map.on('click', handleClick);

    return () => {
      popup.remove();
      map.remove();
      mapRef.current = null;
      popupRef.current = null;
    };
  }, []);

  // Switch between CARTO Positron (Light) & CARTO Dark Matter (Dark)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    if (loadedThemeRef.current === mapTheme) return;

    loadedThemeRef.current = mapTheme;
    const styleUrl =
      mapTheme === 'dark' ? CARTO_DARK_MATTER_STYLE : CARTO_POSITRON_STYLE;
    map.setStyle(styleUrl);
    map.once('style.load', () => {
      mountRef.current(map, mapTheme === 'dark');
    });
  }, [mapTheme, mapReady]);

  // Sync layer visibility instantly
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

  // Sync hover / selection highlight halo
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const src = map.getSource('src-highlight') as maplibregl.GeoJSONSource | undefined;
    if (!src) return;
    src.setData(buildHighlightGeoJson(hoveredAsset ?? selectedAsset));
  }, [hoveredAsset, selectedAsset, mapReady]);

  // Universal Search across all 12 asset categories
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return ALL_CORRIDOR_ASSETS.filter((asset) => {
      if (asset.name.toLowerCase().includes(q)) return true;
      if (ASSET_KIND_LABELS[asset.kind].toLowerCase().includes(q)) return true;
      if ('country' in asset && asset.country.toLowerCase().includes(q)) return true;
      if ('countrySection' in asset && asset.countrySection.toLowerCase().includes(q)) return true;
      if ('region' in asset && asset.region.toLowerCase().includes(q)) return true;
      if ('location' in asset && asset.location.toLowerCase().includes(q)) return true;
      if ('participants' in asset && asset.participants.toLowerCase().includes(q)) return true;
      return false;
    }).slice(0, 12);
  }, [searchQuery]);

  // Glassmorphic Theme Helpers
  const glass = isDark
    ? 'bg-slate-950/84 border-slate-800/90 text-slate-100'
    : 'bg-white/86 border-slate-200/90 text-slate-900';
  const muted = isDark ? 'text-slate-400' : 'text-slate-500';
  const divider = isDark ? 'border-slate-800/80' : 'border-slate-200/80';

  const pillarControls: {
    id: string;
    title: string;
    icon: React.ReactNode;
    accent: string;
    items: { key: LayerKey; label: string; swatch: React.ReactNode }[];
  }[] = [
    {
      id: 'transport',
      title: '1 · Transport & Logistics',
      icon: <Anchor className="w-3.5 h-3.5" />,
      accent: isDark ? 'text-sky-300' : 'text-slate-800',
      items: [
        {
          key: 'maritime',
          label: 'Maritime Sea Lanes (East / West / Suez)',
          swatch: <span className="w-4 border-t-2 border-dashed border-[#1d4e89]" />,
        },
        {
          key: 'ports',
          label: 'Ports (23 · Core, Oman Bypass, Levant)',
          swatch: <span className="w-2.5 h-2.5 rounded-full bg-[#0f2942] border border-white" />,
        },
        {
          key: 'railways',
          label: 'Overland Rail & Cross-Border Gaps',
          swatch: <span className="w-4 border-t-2 border-slate-800 dark:border-slate-200" />,
        },
      ],
    },
    {
      id: 'digital',
      title: '2 · Digital & Data Connectivity',
      icon: <Cable className="w-3.5 h-3.5" />,
      accent: isDark ? 'text-cyan-300' : 'text-sky-800',
      items: [
        {
          key: 'cables',
          label: 'Subsea Cable Systems (8 · Table 4)',
          swatch: <span className="w-4 border-t-2 border-sky-600" />,
        },
        {
          key: 'datacenters',
          label: 'Data Centre Ecosystems (9 · Table 5)',
          swatch: <span className="w-2.5 h-2.5 rounded-[2px] bg-sky-600" />,
        },
        {
          key: 'incidents',
          label: '2026 GCC Cloud Incidents (Table 7)',
          swatch: <span className="w-2.5 h-2.5 rotate-45 bg-red-600" />,
        },
      ],
    },
    {
      id: 'energy',
      title: '3 · Energy Integration',
      icon: <Zap className="w-3.5 h-3.5" />,
      accent: isDark ? 'text-emerald-300' : 'text-emerald-800',
      items: [
        {
          key: 'energyHubs',
          label: 'H₂ / Ammonia & PV Hubs (4 · Table 8A)',
          swatch: <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600" />,
        },
        {
          key: 'pipelines',
          label: 'Crude & H₂ Pipelines (4 · Table 8B)',
          swatch: <span className="w-4 border-t-2 border-dashed border-orange-700" />,
        },
        {
          key: 'hvdc',
          label: 'HVDC Grid Interconnectors (7 · Table 9)',
          swatch: <span className="w-4 border-t-2 border-emerald-600" />,
        },
      ],
    },
    {
      id: 'security',
      title: '4 · Security & Chokepoints',
      icon: <Shield className="w-3.5 h-3.5" />,
      accent: isDark ? 'text-rose-300' : 'text-rose-800',
      items: [
        {
          key: 'chokepoints',
          label: 'Maritime Chokepoints (Hormuz / Bab / Suez)',
          swatch: <span className="w-2.5 h-2.5 rotate-45 bg-red-700" />,
        },
        {
          key: 'securityZones',
          label: 'Defense & Security Frameworks (8 · Table 10)',
          swatch: <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" />,
        },
      ],
    },
  ];

  const renderPillarMatrix = () => (
    <div className="space-y-3">
      {pillarControls.map((pillar) => {
        const keys = pillar.items.map((i) => i.key);
        const activeCount = keys.filter((k) => layers[k]).length;
        return (
          <div
            key={pillar.id}
            className={`rounded-lg border p-2.5 ${
              isDark ? 'bg-slate-900/55 border-slate-800/80' : 'bg-slate-50/75 border-slate-200/80'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <button
                type="button"
                onClick={() => togglePillar(keys)}
                className={`flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] font-bold cursor-pointer ${pillar.accent}`}
              >
                {pillar.icon}
                <span>{pillar.title}</span>
              </button>
              <button
                type="button"
                onClick={() => togglePillar(keys)}
                className={`font-mono text-[8.5px] uppercase px-1.5 py-0.5 rounded border cursor-pointer transition-colors ${
                  activeCount > 0
                    ? isDark
                      ? 'bg-sky-500/20 border-sky-500/40 text-sky-200'
                      : 'bg-slate-900 border-slate-900 text-white'
                    : isDark
                      ? 'border-slate-700 text-slate-400 hover:text-slate-200'
                      : 'border-slate-300 text-slate-500 hover:text-slate-900'
                }`}
              >
                {activeCount}/{keys.length}
              </button>
            </div>
            <div className="space-y-1">
              {pillar.items.map((item) => {
                const on = layers[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => toggleLayer(item.key)}
                    className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-md text-left transition-all cursor-pointer ${
                      on
                        ? isDark
                          ? 'bg-slate-800/90 text-slate-100'
                          : 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200'
                        : isDark
                          ? 'text-slate-400 hover:bg-slate-800/40'
                          : 'text-slate-500 hover:bg-white/70'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="w-4 flex items-center justify-center shrink-0">
                        {item.swatch}
                      </span>
                      <span className="text-[11px] font-sans truncate">{item.label}</span>
                    </span>
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 transition-colors ${
                        on
                          ? isDark
                            ? 'bg-sky-400'
                            : 'bg-slate-900'
                          : isDark
                            ? 'bg-slate-700'
                            : 'bg-slate-300'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Table 1 Bilateral Goods Trade Strip */}
      <div
        className={`rounded-lg border p-2.5 ${
          isDark ? 'bg-slate-900/55 border-slate-800/80' : 'bg-slate-50/75 border-slate-200/80'
        }`}
      >
        <div className={`font-mono text-[8.5px] uppercase tracking-[0.14em] font-bold mb-2 ${muted}`}>
          Table 1 · Goods Trade Anchors (2026)
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {TRADE_FLOWS.map((tf) => (
            <div
              key={tf.id}
              title={`${tf.corridor}: ${tf.balance}`}
              className={`rounded-md p-1.5 border text-center ${
                isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-white border-slate-200/80'
              }`}
            >
              <div className={`font-mono text-[8px] uppercase ${muted}`}>{tf.corridor}</div>
              <div className="font-mono text-[10.5px] font-bold mt-0.5">{tf.volume}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderLegendItems = () => (
    <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[10px] font-sans">
      <div className="flex items-center gap-2">
        <span className="w-5 border-t-2 border-dashed border-[#1d4e89] dark:border-sky-400" />
        <span className="truncate">IMEC Maritime Leg</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="w-5 border-t-2 border-dotted border-slate-400" />
        <span className="truncate">Legacy Suez Route</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="w-5 border-t-2 border-slate-800 dark:border-slate-100" />
        <span className="truncate">Built Rail (UAE/KSA/IL)</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="w-5 border-t-2 border-dashed border-amber-600" />
        <span className="truncate">Hafeet Rail (~40%)</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="w-5 border-t-2 border-dashed border-rose-700" />
        <span className="truncate">Missing Rail Gap</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="w-5 border-t-2 border-sky-600" />
        <span className="truncate">Subsea Cable</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-full bg-[#0f2942] dark:bg-sky-400 inline-block shrink-0" />
        <span className="truncate">Core / Bypass Port</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="w-2.5 h-2.5 rotate-45 bg-red-700 inline-block shrink-0" />
        <span className="truncate">Chokepoint / Strike</span>
      </div>
    </div>
  );

  return (
    <div
      className={`w-full h-full relative overflow-hidden select-none ${
        isDark ? 'bg-[#090d16]' : 'bg-[#f4f5f7]'
      }`}
    >
      {/* ── Full-Bleed MapLibre Canvas ── */}
      <div ref={mapContainerRef} className="w-full h-full absolute inset-0" />

      {/* ── Top-Right Unified Utility Bar (Desktop & Mobile — Never Overlaps Drawer) ── */}
      <div
        className={`fixed top-3 right-3 z-[470] flex items-center gap-1.5 pointer-events-auto transition-all`}
      >
        {/* Mobile Search Button */}
        <button
          type="button"
          onClick={() => {
            setMobileSearchOpen((v) => !v);
            setMobileSheetOpen(false);
          }}
          aria-label="Search assets"
          className={`md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border backdrop-blur-xl shadow-md cursor-pointer ${glass}`}
        >
          <Search className="w-4 h-4" />
        </button>

        {/* Reset Corridor View */}
        <button
          type="button"
          onClick={resetCorridorView}
          title="Reset Corridor View"
          className={`inline-flex items-center gap-1.5 h-9 px-2.5 rounded-lg border backdrop-blur-xl shadow-md font-mono text-[9.5px] uppercase tracking-wider font-semibold transition-colors cursor-pointer ${glass} ${
            isDark ? 'hover:bg-slate-900' : 'hover:bg-white'
          }`}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Reset View</span>
        </button>

        {/* Light / Dark Editorial Toggle */}
        <button
          type="button"
          onClick={() => setMapTheme((t) => (t === 'light' ? 'dark' : 'light'))}
          title={isDark ? 'Switch to Light Editorial Basemap' : 'Switch to Dark Matter Basemap'}
          aria-label="Toggle basemap theme"
          className={`inline-flex items-center justify-center w-9 h-9 rounded-lg border backdrop-blur-xl shadow-md transition-colors cursor-pointer ${glass} ${
            isDark ? 'hover:bg-slate-900' : 'hover:bg-white'
          }`}
        >
          {isDark ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-slate-700" />}
        </button>

        {/* Back to Home */}
        <Link
          href="/"
          className={`inline-flex items-center gap-1.5 h-9 px-2.5 rounded-lg border backdrop-blur-xl shadow-md font-mono text-[9.5px] uppercase tracking-wider font-semibold transition-colors ${glass} ${
            isDark ? 'hover:bg-slate-900' : 'hover:bg-white'
          }`}
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Back</span>
        </Link>
      </div>

      {/* ── Mobile Compact Title Pill (Top-Left on Mobile) ── */}
      <div
        className={`md:hidden fixed top-3 left-3 z-[450] h-9 px-3 rounded-lg border backdrop-blur-xl shadow-md flex items-center gap-2 pointer-events-auto ${glass}`}
      >
        <span className="w-2 h-2 rounded-full bg-sky-600 shrink-0" />
        <span className="font-serif font-bold text-xs tracking-tight">IMEC 2026</span>
      </div>

      {/* ── Mobile Floating Search Overlay ── */}
      <AnimatePresence>
        {mobileSearchOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className={`md:hidden fixed top-14 inset-x-3 z-[475] rounded-xl border backdrop-blur-xl shadow-xl p-3 pointer-events-auto ${glass}`}
          >
            <div className="relative">
              <Search className={`w-3.5 h-3.5 absolute left-2.5 top-2.5 ${muted}`} />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ports, rail, cables, energy, security..."
                className={`w-full pl-8 pr-8 py-2 rounded-lg border text-xs font-sans focus:outline-none ${
                  isDark
                    ? 'bg-slate-900 border-slate-700 text-slate-100 placeholder-slate-500'
                    : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400'
                }`}
              />
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setMobileSearchOpen(false);
                }}
                aria-label="Close search"
                className={`absolute right-2 top-2 p-0.5 ${muted}`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            {searchResults.length > 0 && (
              <div className={`mt-2 max-h-56 overflow-y-auto divide-y ${divider}`}>
                {searchResults.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectAsset(item, true)}
                    className="w-full py-2 px-1.5 text-left flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-medium truncate">{item.name}</span>
                    <span className={`font-mono text-[8.5px] uppercase shrink-0 ${muted}`}>
                      {ASSET_KIND_LABELS[item.kind]}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Desktop Floating Left Control HUD (4-Pillar Filter + Search) ── */}
      <aside
        aria-label="IMEC Corridor Controls"
        className={`hidden md:flex fixed top-3 left-3 z-[450] w-[312px] max-h-[calc(100vh-140px)] flex-col rounded-xl border backdrop-blur-xl shadow-xl pointer-events-auto overflow-hidden ${glass}`}
      >
        {/* Editorial Title Header */}
        <div className={`px-4 py-3 border-b flex items-center justify-between gap-2 shrink-0 ${divider}`}>
          <div>
            <div className={`font-mono text-[8.5px] uppercase tracking-[0.18em] font-semibold ${muted}`}>
              IMEC Readiness Atlas · June 2026
            </div>
            <h1 className="font-serif font-bold text-[15px] leading-tight mt-0.5">
              Indo-Mediterranean Corridor
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setHudExpanded((v) => !v)}
            aria-label={hudExpanded ? 'Collapse layers panel' : 'Expand layers panel'}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              isDark ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-100 text-slate-600'
            }`}
          >
            {hudExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {/* Universal Search */}
        <div className={`px-3.5 py-2.5 border-b shrink-0 relative ${divider}`}>
          <div className="relative">
            <Search className={`w-3.5 h-3.5 absolute left-2.5 top-2.5 ${muted}`} />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Jump to port, rail, cable, hub, pact..."
              className={`w-full pl-8 pr-7 py-1.5 rounded-lg border text-[11.5px] font-sans focus:outline-none transition-colors ${
                isDark
                  ? 'bg-slate-900/90 border-slate-700/90 text-slate-100 placeholder-slate-500 focus:border-sky-500'
                  : 'bg-white/95 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-slate-400'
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

          {searchFocused && searchResults.length > 0 && (
            <div
              className={`mt-1.5 max-h-56 overflow-y-auto rounded-lg border shadow-lg divide-y brutalist-scrollbar ${
                isDark
                  ? 'bg-slate-950 border-slate-800 divide-slate-800/80'
                  : 'bg-white border-slate-200 divide-slate-100'
              }`}
            >
              {searchResults.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectAsset(item, true)}
                  className={`w-full px-2.5 py-2 text-left flex items-center justify-between gap-2 text-[11px] cursor-pointer transition-colors ${
                    isDark ? 'hover:bg-slate-900' : 'hover:bg-slate-50'
                  }`}
                >
                  <span className="font-medium truncate">{item.name}</span>
                  <span
                    className={`font-mono text-[8px] uppercase px-1.5 py-0.5 rounded border shrink-0 ${
                      isDark
                        ? 'bg-slate-900 border-slate-700 text-slate-400'
                        : 'bg-slate-50 border-slate-200 text-slate-500'
                    }`}
                  >
                    {ASSET_KIND_LABELS[item.kind]}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 4-Pillar Controls */}
        {hudExpanded && (
          <div className="flex-1 overflow-y-auto px-3.5 py-3 brutalist-scrollbar">
            {renderPillarMatrix()}
          </div>
        )}
      </aside>

      {/* ── Desktop Compact Bottom-Left Legend ── */}
      <div
        className={`hidden md:block fixed bottom-3 left-3 z-[440] w-[312px] rounded-xl border backdrop-blur-xl shadow-lg pointer-events-auto overflow-hidden ${glass}`}
      >
        <button
          type="button"
          onClick={() => setLegendExpanded((v) => !v)}
          className={`w-full px-3.5 py-2 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.14em] font-bold cursor-pointer ${muted}`}
        >
          <span className="flex items-center gap-1.5">
            <BookOpen className="w-3 h-3" />
            Cartographic Legend
          </span>
          {legendExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
        </button>
        {legendExpanded && (
          <div className={`px-3.5 pb-2.5 pt-1 border-t ${divider}`}>
            {renderLegendItems()}
          </div>
        )}
      </div>

      {/* ── Mobile Floating Bottom Pill ("Layers & Legend") ── */}
      {!selectedAsset && !mobileSheetOpen && (
        <div className="md:hidden fixed bottom-4 inset-x-0 z-[450] flex justify-center pointer-events-none">
          <button
            type="button"
            onClick={() => {
              setMobileSheetOpen(true);
              setMobileSearchOpen(false);
            }}
            className={`pointer-events-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-full border backdrop-blur-xl shadow-xl font-mono text-[10px] uppercase tracking-[0.14em] font-semibold cursor-pointer ${glass}`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>4-Pillar Layers & Legend</span>
          </button>
        </div>
      )}

      {/* ── Mobile Slide-Up Layers & Legend Sheet ── */}
      <AnimatePresence>
        {mobileSheetOpen && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ duration: 0.2 }}
            className={`md:hidden fixed inset-x-3 bottom-3 z-[465] max-h-[68vh] rounded-2xl border backdrop-blur-xl shadow-2xl flex flex-col overflow-hidden pointer-events-auto ${glass}`}
          >
            <div className={`px-4 py-3 border-b flex items-center justify-between shrink-0 ${divider}`}>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] font-bold flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                4-Pillar Corridor Controls
              </span>
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                aria-label="Close layers sheet"
                className={`p-1 rounded-lg ${muted}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3.5 space-y-3 brutalist-scrollbar">
              {renderPillarMatrix()}
              <div className={`rounded-lg border p-3 ${isDark ? 'border-slate-800 bg-slate-900/50' : 'border-slate-200 bg-slate-50/75'}`}>
                <div className={`font-mono text-[8.5px] uppercase tracking-[0.14em] font-bold mb-2 ${muted}`}>
                  Legend
                </div>
                {renderLegendItems()}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Glassmorphic Asset Detail Drawer (Desktop Right / Mobile Bottom Sheet) ── */}
      <AssetDetailDrawer
        asset={selectedAsset}
        isDark={isDark}
        onClose={() => setSelectedAsset(null)}
        onFocus={focusAsset}
      />
    </div>
  );
}
