import type { Feature, FeatureCollection, Geometry } from 'geojson';
import {
  CHOKEPOINTS,
  CLOUD_INCIDENTS,
  DATA_CENTERS,
  ELECTRICITY_INTERCONNECTORS,
  ENERGY_HUBS,
  ENERGY_PIPELINES,
  MARITIME_LEGS,
  PORTS,
  RAIL_HUBS,
  RAILWAYS,
  SECURITY_MECHANISMS,
  SUBSEA_CABLES,
  type CorridorAsset,
} from '@/data/imec-corridor';
import { smoothClosedRing, smoothLine } from './smoothCurve';

export function buildMaritimeGeoJson(): FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: MARITIME_LEGS.map((leg) => ({
      type: 'Feature',
      geometry: { type: 'LineString', coordinates: smoothLine(leg.coordinates, 12) },
      properties: {
        id: leg.id,
        name: leg.name,
        segmentType: leg.segmentType,
        status: leg.status,
      },
    })),
  };
}

export function buildPortsGeoJson(): FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: PORTS.map((p) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: p.coordinates },
      properties: {
        id: p.id,
        name: p.name,
        shortLabel: p.shortLabel,
        country: p.country,
        role: p.role,
        tier: p.tier,
        teuNumeric: p.teuNumeric,
        capacity: p.maxAnnualCapacity,
        icon:
          p.role === 'core'
            ? 'icon-port-core'
            : p.role === 'hormuz-bypass'
              ? 'icon-port-bypass'
              : 'icon-port-levantine',
      },
    })),
  };
}

export function buildRailHubsGeoJson(): FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: RAIL_HUBS.map((h) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: h.coordinates },
      properties: {
        id: h.id,
        name: h.name,
        shortLabel: h.shortLabel,
        hubType: h.hubType,
        status: h.status,
        icon: h.hubType === 'Cross-Border Gap' ? 'icon-rail-gap' : 'icon-rail-hub',
      },
    })),
  };
}

export function buildRailwaysGeoJson(): FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: RAILWAYS.map((r) => ({
      type: 'Feature',
      geometry: { type: 'LineString', coordinates: smoothLine(r.coordinates, 8) },
      properties: {
        id: r.id,
        name: r.name,
        operationalStatus: r.operationalStatus,
        statusLabel: r.statusLabel,
      },
    })),
  };
}

export function buildCablesGeoJson(): FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: SUBSEA_CABLES.map((c) => ({
      type: 'Feature',
      geometry: { type: 'LineString', coordinates: smoothLine(c.coordinates, 12) },
      properties: {
        id: c.id,
        name: c.name,
        status: c.status,
        capacity: c.designCapacity,
      },
    })),
  };
}

export function buildDataCentersGeoJson(): FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: DATA_CENTERS.map((dc) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: dc.coordinates },
      properties: {
        id: dc.id,
        name: dc.name,
        shortLabel: dc.shortLabel,
        loadMW: dc.operationalItLoadMW,
        numericMW: dc.operationalNumericMW,
      },
    })),
  };
}

export function buildCloudIncidentsGeoJson(): FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: CLOUD_INCIDENTS.map((inc) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: inc.coordinates },
      properties: {
        id: inc.id,
        name: inc.name,
        shortLabel: inc.shortLabel,
        date: inc.date,
      },
    })),
  };
}

export function buildEnergyHubsGeoJson(): FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: ENERGY_HUBS.map((eh) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: eh.coordinates },
      properties: {
        id: eh.id,
        name: eh.name,
        shortLabel: eh.shortLabel,
        status: eh.status,
      },
    })),
  };
}

export function buildPipelinesGeoJson(): FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: ENERGY_PIPELINES.map((p) => ({
      type: 'Feature',
      geometry: { type: 'LineString', coordinates: smoothLine(p.coordinates, 10) },
      properties: {
        id: p.id,
        name: p.name,
        operational: p.operational,
        status: p.status,
      },
    })),
  };
}

export function buildHvdcGeoJson(): FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: ELECTRICITY_INTERCONNECTORS.map((h) => ({
      type: 'Feature',
      geometry: { type: 'LineString', coordinates: smoothLine(h.coordinates, 10) },
      properties: {
        id: h.id,
        name: h.name,
        maturity: h.maturity,
        capacityMW: h.capacityMW,
      },
    })),
  };
}

export function buildChokepointsGeoJson(): FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: CHOKEPOINTS.map((c) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: c.coordinates },
      properties: {
        id: c.id,
        name: c.name,
        shortLabel: c.shortLabel,
      },
    })),
  };
}

export function buildSecurityZonesGeoJson(): FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: SECURITY_MECHANISMS.filter((m) => m.zonePolygon).map((m) => ({
      type: 'Feature',
      geometry: {
        type: 'Polygon',
        coordinates: m.zonePolygon!.map((ring) => smoothClosedRing(ring, 10)),
      },
      properties: {
        id: m.id,
        name: m.name,
        shortLabel: m.shortLabel,
      },
    })),
  };
}

export function buildSecurityAnchorsGeoJson(): FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: SECURITY_MECHANISMS.map((m) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: m.anchorCoordinates },
      properties: {
        id: m.id,
        name: m.name,
        shortLabel: m.shortLabel,
      },
    })),
  };
}

export function buildHighlightGeoJson(asset: CorridorAsset | null): FeatureCollection {
  if (!asset) return { type: 'FeatureCollection', features: [] };

  let geometry: Geometry | null = null;
  switch (asset.kind) {
    case 'port':
    case 'rail-hub':
    case 'data-center':
    case 'cloud-incident':
    case 'energy-hub':
    case 'chokepoint':
      geometry = { type: 'Point', coordinates: asset.coordinates };
      break;
    case 'security-mechanism':
      geometry = asset.zonePolygon
        ? {
            type: 'Polygon',
            coordinates: asset.zonePolygon.map((ring) => smoothClosedRing(ring, 10)),
          }
        : { type: 'Point', coordinates: asset.anchorCoordinates };
      break;
    case 'maritime-leg':
    case 'subsea-cable':
      geometry = { type: 'LineString', coordinates: smoothLine(asset.coordinates, 12) };
      break;
    case 'railway':
      geometry = { type: 'LineString', coordinates: smoothLine(asset.coordinates, 8) };
      break;
    case 'pipeline':
    case 'hvdc':
      geometry = { type: 'LineString', coordinates: smoothLine(asset.coordinates, 10) };
      break;
  }

  const feature: Feature = {
    type: 'Feature',
    geometry,
    properties: { id: asset.id, kind: asset.kind },
  };
  return { type: 'FeatureCollection', features: [feature] };
}
