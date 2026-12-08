// ═══════════════════════════════════════════════════════════════════════════
// IMEC Infrastructure and Security Readiness in 2026 — Single Source of Truth
// Source: Ahmad Ghosn, June 2026, Le Cercle des Economistes Arabes / AFA / TRACHMED
// ═══════════════════════════════════════════════════════════════════════════

export type PillarId = 'transport' | 'digital' | 'energy' | 'security';

export type AssetKind =
  | 'maritime-leg'
  | 'port'
  | 'rail-hub'
  | 'railway'
  | 'subsea-cable'
  | 'data-center'
  | 'cloud-incident'
  | 'energy-hub'
  | 'pipeline'
  | 'hvdc'
  | 'chokepoint'
  | 'security-mechanism';

// ── Table 1: Bilateral Goods Trade Flows ──────────────────────────────────
export interface TradeFlowStat {
  id: string;
  corridor: string;
  volume: string;
  exports: string;
  imports: string;
  balance: string;
}

export const TRADE_FLOWS: TradeFlowStat[] = [
  {
    id: 'india-eu',
    corridor: 'India ↔ EU',
    volume: '~$130–135B',
    exports: 'India → EU ~$75–80B (chemicals, machinery, mineral products, textiles, base metals)',
    imports: 'EU → India ~$55–60B (machinery, transport equipment, optical/medical instruments, chemicals)',
    balance: '~$15–20B surplus in India’s favor',
  },
  {
    id: 'india-gcc',
    corridor: 'India ↔ GCC',
    volume: '~$178.6B',
    exports: 'India → GCC ~$56.87B (agricultural goods, jewellery, refined petroleum, textiles, construction materials)',
    imports: 'GCC → India ~$121.68B (crude oil, LNG, petrochemicals, industrial fertilizers, raw aluminium)',
    balance: '~$64.81B India deficit (hydrocarbon-driven; GCC surplus)',
  },
  {
    id: 'gcc-eu',
    corridor: 'GCC ↔ EU',
    volume: '~$182–184B',
    exports: 'EU → GCC ~$121–122B (machinery, appliances, transport equipment, chemicals)',
    imports: 'GCC → EU ~$61–62B (mineral fuels, base metals, chemicals)',
    balance: '~$60B surplus in EU’s favor',
  },
];

// ── Pillar 1: Maritime Shipping Lanes ─────────────────────────────────────
export interface MaritimeLeg {
  id: string;
  kind: 'maritime-leg';
  pillar: 'transport';
  name: string;
  segmentType: 'core-east' | 'hormuz-bypass' | 'core-west' | 'suez-benchmark';
  status: string;
  routeSummary: string;
  strategicNotes: string;
  coordinates: [number, number][];
}

export const MARITIME_LEGS: MaritimeLeg[] = [
  {
    id: 'maritime-east-core',
    kind: 'maritime-leg',
    pillar: 'transport',
    name: 'Eastern Maritime Leg (India to Gulf)',
    segmentType: 'core-east',
    status: 'Operational',
    routeSummary: 'JNPT / Mumbai → Arabian Sea → Strait of Hormuz → Jebel Ali, Khalifa & Dammam',
    strategicNotes:
      'Active commercial shipping link carrying India–GCC trade (~$178.6B). Inner-Gulf ports (Jebel Ali, Khalifa, Dammam) remain exposed to Strait of Hormuz disruption.',
    coordinates: [
      [72.949, 18.95],
      [70.3, 19.7],
      [66.4, 21.1],
      [62.4, 22.8],
      [59.8, 24.0],
      [57.7, 25.25],
      [56.55, 26.42],
      [55.7, 26.0],
      [55.061, 25.011],
      [54.656, 24.803],
      [53.45, 25.35],
      [51.95, 25.98],
      [50.175, 26.433],
    ],
  },
  {
    id: 'maritime-east-mundra-branch',
    kind: 'maritime-leg',
    pillar: 'transport',
    name: 'Mundra Maritime Spur',
    segmentType: 'core-east',
    status: 'Operational',
    routeSummary: 'Mundra Port (Gujarat) → Arabian Sea trunk',
    strategicNotes: 'Links Mundra (~8.0M TEU) directly onto the Gulf-bound maritime trunk.',
    coordinates: [
      [69.705, 22.74],
      [67.2, 22.4],
      [64.6, 22.45],
      [62.4, 22.8],
    ],
  },
  {
    id: 'maritime-hormuz-bypass',
    kind: 'maritime-leg',
    pillar: 'transport',
    name: 'Gulf of Oman Bypass Approaches (Fujairah & Sohar)',
    segmentType: 'hormuz-bypass',
    status: 'Operational (Oman non-IMEC)',
    routeSummary: 'Arabian Sea → Sohar (Oman) & Fujairah (UAE)',
    strategicNotes:
      'East-coast ports located outside the Strait of Hormuz. Oman is not an IMEC participant, though Hafeet Rail (~40% built) will link Sohar to the UAE rail grid.',
    coordinates: [
      [62.4, 22.8],
      [59.6, 23.7],
      [57.9, 24.45],
      [56.63, 24.496],
      [56.52, 24.85],
      [56.366, 25.161],
    ],
  },
  {
    id: 'maritime-oman-coast',
    kind: 'maritime-leg',
    pillar: 'transport',
    name: 'Arabian Sea Bypass Feeder (Qalhat, Duqm & Salalah)',
    segmentType: 'hormuz-bypass',
    status: 'Operational (Non-IMEC)',
    routeSummary: 'Arabian Sea → Qalhat → Duqm → Salalah',
    strategicNotes:
      'Omani ports on the Arabian Sea provide potential route diversity beyond Hormuz, contingent on onward rail, road, and customs integration.',
    coordinates: [
      [62.4, 22.8],
      [60.2, 22.65],
      [59.373, 22.697],
      [59.05, 21.0],
      [57.751, 19.674],
      [56.1, 17.75],
      [54.006, 16.935],
    ],
  },
  {
    id: 'maritime-west-core',
    kind: 'maritime-leg',
    pillar: 'transport',
    name: 'Western Maritime Leg (Eastern Med to EU)',
    segmentType: 'core-west',
    status: 'Operational (Gateway Constrained)',
    routeSummary: 'Haifa → Piraeus → Strait of Messina → Genoa → Marseille-Fos',
    strategicNotes:
      'Links Eastern Mediterranean ports to European gateways. Haifa (~1.5M TEU) and Ashdod (~1.5M TEU) hold far less container capacity than Jebel Ali or JNPT.',
    coordinates: [
      [34.989, 32.818],
      [33.1, 33.85],
      [29.6, 35.05],
      [26.5, 36.15],
      [23.637, 37.948],
      [23.0, 36.35],
      [20.4, 36.85],
      [16.2, 37.65],
      [15.62, 38.22],
      [13.8, 39.8],
      [10.6, 42.3],
      [8.946, 44.406],
      [7.3, 43.45],
      [4.977, 43.435],
    ],
  },
  {
    id: 'maritime-west-adriatic',
    kind: 'maritime-leg',
    pillar: 'transport',
    name: 'Adriatic Spur (Piraeus to Trieste)',
    segmentType: 'core-west',
    status: 'Operational',
    routeSummary: 'Piraeus → Strait of Otranto → Adriatic Sea → Trieste',
    strategicNotes: 'Links Eastern Mediterranean shipping to Trieste (~1.0M TEU) for Central European rail transit.',
    coordinates: [
      [23.637, 37.948],
      [23.0, 36.35],
      [20.5, 37.9],
      [19.05, 40.2],
      [16.7, 42.35],
      [14.5, 44.25],
      [13.763, 45.658],
    ],
  },
  {
    id: 'maritime-suez-benchmark',
    kind: 'maritime-leg',
    pillar: 'transport',
    name: 'Suez–Red Sea All-Sea Route (Benchmark)',
    segmentType: 'suez-benchmark',
    status: 'Operational (Chokepoint Exposed)',
    routeSummary: 'Arabian Sea → Salalah → Bab el-Mandeb → Red Sea → Suez Canal → Eastern Med',
    strategicNotes:
      'Carries ~1 billion tonnes annually through Suez. The report concludes IMEC cannot replace Suez volume and serves instead as a selective resilience hedge.',
    coordinates: [
      [72.949, 18.95],
      [66.0, 18.2],
      [59.5, 17.1],
      [54.006, 16.935],
      [49.2, 13.7],
      [44.6, 12.4],
      [43.33, 12.6],
      [41.6, 15.6],
      [39.8, 19.2],
      [39.16, 21.466],
      [37.2, 24.4],
      [34.8, 27.35],
      [33.25, 28.8],
      [32.55, 29.97],
      [32.31, 31.26],
      [29.6, 33.4],
      [26.5, 36.15],
    ],
  },
];

// ── Table 2 + p. 13: Maritime Ports (23 Ports) ────────────────────────────
export type PortRole = 'core' | 'hormuz-bypass' | 'levantine-alt';

export interface PortNode {
  id: string;
  kind: 'port';
  pillar: 'transport';
  name: string;
  shortLabel: string;
  country: string;
  coordinates: [number, number];
  maxAnnualCapacity: string;
  teuNumeric: number; // Used only for marker tiering
  cargoType: string;
  ownershipOperators: string;
  expansionNeed: string;
  role: PortRole;
  tier: 1 | 2 | 3; // 1 = visible at overview zoom, 2 = regional, 3 = zoomed in
  strategicNotes: string;
}

export const PORTS: PortNode[] = [
  // India
  {
    id: 'port-jnpt',
    kind: 'port',
    pillar: 'transport',
    name: 'Jawaharlal Nehru Port (JNPT)',
    shortLabel: 'JNPT Mumbai',
    country: 'India',
    coordinates: [72.949, 18.95],
    maxAnnualCapacity: '~10.0M TEU',
    teuNumeric: 10.0,
    cargoType: 'Multi-purpose (Container Dominant)',
    ownershipOperators: 'Government of India / PSA International (Singapore)',
    expansionNeed: 'Low Need',
    role: 'core',
    tier: 1,
    strategicNotes: 'India’s premier container gateway and primary eastern anchor for IMEC maritime legs.',
  },
  {
    id: 'port-mundra',
    kind: 'port',
    pillar: 'transport',
    name: 'Mundra Port',
    shortLabel: 'Mundra',
    country: 'India',
    coordinates: [69.705, 22.74],
    maxAnnualCapacity: '~8.0M TEU',
    teuNumeric: 8.0,
    cargoType: 'Multi-purpose (Container & Bulk)',
    ownershipOperators: 'Adani Ports (National) / DP World',
    expansionNeed: 'Low Need',
    role: 'core',
    tier: 1,
    strategicNotes: 'High-capacity northwestern Indian gateway anchoring container and bulk exports toward the Gulf.',
  },
  {
    id: 'port-mumbai',
    kind: 'port',
    pillar: 'transport',
    name: 'Mumbai Port',
    shortLabel: 'Mumbai Port',
    country: 'India',
    coordinates: [72.845, 18.938],
    maxAnnualCapacity: '75.15 MMT (bulk/liquid only)',
    teuNumeric: 2.0,
    cargoType: 'Multi-purpose (Liquid/Dry Bulk Dominant)',
    ownershipOperators: 'Government of India (Mumbai Port Authority)',
    expansionNeed: 'Undergoing Major Transformation',
    role: 'core',
    tier: 3,
    strategicNotes: 'Undergoing a ₹22,672-crore maritime-led transformation focused on bulk/liquid and waterfront modernization.',
  },
  // Oman (Hormuz Bypass — Non-IMEC)
  {
    id: 'port-salalah',
    kind: 'port',
    pillar: 'transport',
    name: 'Port of Salalah',
    shortLabel: 'Salalah',
    country: 'Oman',
    coordinates: [54.006, 16.935],
    maxAnnualCapacity: '~5.0M TEU',
    teuNumeric: 5.0,
    cargoType: 'Multi-purpose (Container Dominant & Transshipment)',
    ownershipOperators: 'Government of Oman / Asyad Group / APM Terminals (Netherlands)',
    expansionNeed: 'Low–Medium Need',
    role: 'hormuz-bypass',
    tier: 1,
    strategicNotes: 'Oman is not a formal IMEC member, but Salalah sits directly on the Arabian Sea outside Hormuz as a major bypass transshipment node.',
  },
  {
    id: 'port-sohar',
    kind: 'port',
    pillar: 'transport',
    name: 'Port of Sohar',
    shortLabel: 'Sohar',
    country: 'Oman',
    coordinates: [56.63, 24.496],
    maxAnnualCapacity: '~2.5M TEU',
    teuNumeric: 2.5,
    cargoType: 'Multi-purpose (Container, Dry Bulk, Liquid Bulk & Industrial Freezone)',
    ownershipOperators: 'Sohar Industrial Port Company (Gov. of Oman & Port of Rotterdam JV) / Hutchison Ports (OICT)',
    expansionNeed: 'High expansion need in containers',
    role: 'hormuz-bypass',
    tier: 2,
    strategicNotes: 'Outside the Strait of Hormuz; directly linked to the UAE rail grid via Hafeet Rail (~40% complete as of April 2026).',
  },
  {
    id: 'port-qalhat',
    kind: 'port',
    pillar: 'transport',
    name: 'Qalhat LNG Terminal',
    shortLabel: 'Qalhat LNG',
    country: 'Oman',
    coordinates: [59.373, 22.697],
    maxAnnualCapacity: '~10.4M–12.0M tonnes (LNG)',
    teuNumeric: 2.0,
    cargoType: 'Energy / Liquid Bulk (LNG Export Terminal)',
    ownershipOperators: 'Government of Oman (Oman LNG) / TotalEnergies, Shell, LNG Japan',
    expansionNeed: 'Low to Moderate Need',
    role: 'hormuz-bypass',
    tier: 2,
    strategicNotes: 'Strategic Arabian Sea LNG export terminal outside the Strait of Hormuz; Oman is not a formal IMEC signatory.',
  },
  {
    id: 'port-duqm',
    kind: 'port',
    pillar: 'transport',
    name: 'Port of Duqm',
    shortLabel: 'Duqm',
    country: 'Oman',
    coordinates: [57.751, 19.674],
    maxAnnualCapacity: 'Deep-water SEZ Multi-purpose',
    teuNumeric: 2.0,
    cargoType: 'Multi-purpose & Energy Bypass Node',
    ownershipOperators: 'Asyad Group / Port of Duqm Company (Oman–Antwerp JV)',
    expansionNeed: 'Ongoing SEZ Expansion',
    role: 'hormuz-bypass',
    tier: 2,
    strategicNotes: 'Highlighted in Section 2.1 alongside Fujairah and Salalah as a Strait of Hormuz bypass option on the Arabian Sea.',
  },
  // UAE
  {
    id: 'port-jebel-ali',
    kind: 'port',
    pillar: 'transport',
    name: 'Port of Jebel Ali',
    shortLabel: 'Jebel Ali',
    country: 'UAE',
    coordinates: [55.061, 25.011],
    maxAnnualCapacity: '~19.4M TEU',
    teuNumeric: 19.4,
    cargoType: 'Multi-purpose (Container Dominant)',
    ownershipOperators: 'DP World',
    expansionNeed: 'Low Need',
    role: 'core',
    tier: 1,
    strategicNotes: 'Highest-capacity port along IMEC (~19.4M TEU), linked to Etihad Rail, but situated inside the Strait of Hormuz.',
  },
  {
    id: 'port-khalifa',
    kind: 'port',
    pillar: 'transport',
    name: 'Khalifa Port',
    shortLabel: 'Khalifa Port',
    country: 'UAE',
    coordinates: [54.656, 24.803],
    maxAnnualCapacity: '~8.0M TEU',
    teuNumeric: 8.0,
    cargoType: 'Multi-purpose (Container & Industrial Bulk)',
    ownershipOperators: 'Abu Dhabi Ports Group / CMA CGM (French)',
    expansionNeed: 'Low Need',
    role: 'core',
    tier: 2,
    strategicNotes: 'Major Abu Dhabi container & KIZAD industrial gateway connected to Etihad Rail.',
  },
  {
    id: 'port-fujairah',
    kind: 'port',
    pillar: 'transport',
    name: 'Port of Fujairah',
    shortLabel: 'Fujairah',
    country: 'UAE',
    coordinates: [56.366, 25.161],
    maxAnnualCapacity: '~1.0M TEU',
    teuNumeric: 1.0,
    cargoType: 'Multi-purpose (Liquid Bulk Dominant)',
    ownershipOperators: 'Government of Fujairah / DP World',
    expansionNeed: 'High expansion need in containers',
    role: 'core',
    tier: 2,
    strategicNotes: 'UAE’s sole east-coast port outside the Strait of Hormuz; connected to Etihad Rail but requires major container expansion.',
  },
  // Saudi Arabia
  {
    id: 'port-dammam',
    kind: 'port',
    pillar: 'transport',
    name: 'Dammam Port (King Abdulaziz)',
    shortLabel: 'Dammam',
    country: 'Saudi Arabia',
    coordinates: [50.175, 26.433],
    maxAnnualCapacity: '~3.5M TEU',
    teuNumeric: 3.5,
    cargoType: 'Multi-purpose (Container & Liquid Bulk)',
    ownershipOperators: 'Saudi Ports Authority (Mawani)',
    expansionNeed: 'Medium Need',
    role: 'core',
    tier: 1,
    strategicNotes: 'Primary Saudi Gulf maritime gateway feeding the Saudi East Train toward Riyadh and the North–South rail corridor.',
  },
  {
    id: 'port-jeddah',
    kind: 'port',
    pillar: 'transport',
    name: 'Jeddah Islamic Port',
    shortLabel: 'Jeddah',
    country: 'Saudi Arabia',
    coordinates: [39.16, 21.466],
    maxAnnualCapacity: '~13.0M TEU',
    teuNumeric: 13.0,
    cargoType: 'Multi-purpose (Container Dominant)',
    ownershipOperators: 'Saudi Ports Authority / DP World / RSGT',
    expansionNeed: 'Low Need',
    role: 'core',
    tier: 1,
    strategicNotes: 'Major Red Sea container hub (~13M TEU) and key subsea cable landing zone, exposed to Bab el-Mandeb/Red Sea risks.',
  },
  // Jordan
  {
    id: 'port-aqaba',
    kind: 'port',
    pillar: 'transport',
    name: 'Port of Aqaba',
    shortLabel: 'Aqaba',
    country: 'Jordan',
    coordinates: [35.012, 29.527],
    maxAnnualCapacity: '~1.3M TEU',
    teuNumeric: 1.3,
    cargoType: 'Multi-purpose (Dry Bulk Dominant)',
    ownershipOperators: 'Aqaba Development Corp Jordan / APM Terminals',
    expansionNeed: 'High expansion need in containers',
    role: 'core',
    tier: 2,
    strategicNotes: 'Jordan’s sole maritime port and anchor for the UAE-backed $2.3B Aqaba Rail Project (signed April 2026). Jordan was not an original IMEC MoU signatory.',
  },
  // Israel
  {
    id: 'port-haifa',
    kind: 'port',
    pillar: 'transport',
    name: 'Port of Haifa',
    shortLabel: 'Haifa',
    country: 'Israel',
    coordinates: [34.989, 32.818],
    maxAnnualCapacity: '~1.5M TEU',
    teuNumeric: 1.5,
    cargoType: 'Multi-purpose (Container Dominant)',
    ownershipOperators: 'Adani Group India 70% / Gadot Group Israel 30%; SIPG (China SOE) operates Bay Port',
    expansionNeed: 'High expansion need in containers',
    role: 'core',
    tier: 1,
    strategicNotes: 'Frequently cited Mediterranean outlet for the proposed Gulf–Levant land bridge, though capacity (~1.5M TEU) is far smaller than Gulf/Indian hubs and Israel was not an original MoU signatory.',
  },
  {
    id: 'port-ashdod',
    kind: 'port',
    pillar: 'transport',
    name: 'Port of Ashdod',
    shortLabel: 'Ashdod',
    country: 'Israel',
    coordinates: [34.648, 31.832],
    maxAnnualCapacity: '~1.5M TEU',
    teuNumeric: 1.5,
    cargoType: 'Multi-purpose (Container Dominant)',
    ownershipOperators: 'Israel Ports Authority / TIL (Swiss)',
    expansionNeed: 'High expansion need in containers',
    role: 'core',
    tier: 3,
    strategicNotes: 'Secondary Israeli Mediterranean container port; constrained capacity limits sustained cargo diversion from Suez.',
  },
  // Europe
  {
    id: 'port-piraeus',
    kind: 'port',
    pillar: 'transport',
    name: 'Port of Piraeus',
    shortLabel: 'Piraeus',
    country: 'Greece',
    coordinates: [23.637, 37.948],
    maxAnnualCapacity: '~7.2M TEU',
    teuNumeric: 7.2,
    cargoType: 'Specialized Transshipment Gateway',
    ownershipOperators: 'COSCO Shipping (China)',
    expansionNeed: 'Low Need',
    role: 'core',
    tier: 1,
    strategicNotes: 'Largest Eastern Mediterranean transshipment hub (~7.2M TEU), operated by China’s COSCO Shipping.',
  },
  {
    id: 'port-trieste',
    kind: 'port',
    pillar: 'transport',
    name: 'Port of Trieste',
    shortLabel: 'Trieste',
    country: 'Italy',
    coordinates: [13.763, 45.658],
    maxAnnualCapacity: '~1.0M TEU',
    teuNumeric: 1.0,
    cargoType: 'Multi-purpose (Container & Liquid Bulk)',
    ownershipOperators: 'AdSP Italy / HHLA (German)',
    expansionNeed: 'High expansion need in containers',
    role: 'core',
    tier: 2,
    strategicNotes: 'Northern Adriatic gateway linking Mediterranean shipping to Central European and German rail corridors.',
  },
  {
    id: 'port-genoa',
    kind: 'port',
    pillar: 'transport',
    name: 'Port of Genoa',
    shortLabel: 'Genoa',
    country: 'Italy',
    coordinates: [8.946, 44.406],
    maxAnnualCapacity: '~3.0M TEU',
    teuNumeric: 3.0,
    cargoType: 'Multi-purpose (Container Dominant)',
    ownershipOperators: 'AdSP Italy / PSA Singapore',
    expansionNeed: 'High expansion need in containers',
    role: 'core',
    tier: 2,
    strategicNotes: 'Major northwestern Italian container port and key Blue & Raman / GreenMed subsea cable landing gateway.',
  },
  {
    id: 'port-marseille',
    kind: 'port',
    pillar: 'transport',
    name: 'Port of Marseille-Fos',
    shortLabel: 'Marseille-Fos',
    country: 'France',
    coordinates: [4.977, 43.435],
    maxAnnualCapacity: '~1.5M TEU',
    teuNumeric: 1.5,
    cargoType: 'Multi-purpose (Liquid Bulk Dominant)',
    ownershipOperators: 'Grand Port Maritime de Marseille (France)',
    expansionNeed: 'High expansion need in containers',
    role: 'core',
    tier: 1,
    strategicNotes: 'Primary French Mediterranean port and Europe’s foremost subsea fiber-optic landing hub.',
  },
  // Non-IMEC Additional Levantine Ports (p. 13)
  {
    id: 'port-beirut',
    kind: 'port',
    pillar: 'transport',
    name: 'Port of Beirut',
    shortLabel: 'Beirut',
    country: 'Lebanon',
    coordinates: [35.513, 33.901],
    maxAnnualCapacity: '0.8 MTEU/y',
    teuNumeric: 0.8,
    cargoType: 'Container & General Cargo (Non-IMEC Levantine)',
    ownershipOperators: 'Port of Beirut Authority / CMA CGM terminal concession',
    expansionNeed: 'Not integrated into IMEC',
    role: 'levantine-alt',
    tier: 3,
    strategicNotes: 'Potential Levantine redundancy port, though outside IMEC with limited capacity and political integration hurdles.',
  },
  {
    id: 'port-tripoli',
    kind: 'port',
    pillar: 'transport',
    name: 'Port of Tripoli',
    shortLabel: 'Tripoli',
    country: 'Lebanon',
    coordinates: [35.826, 34.45],
    maxAnnualCapacity: '0.4 MTEU/year',
    teuNumeric: 0.4,
    cargoType: 'Container & Bulk (Non-IMEC Levantine)',
    ownershipOperators: 'Port of Tripoli Authority',
    expansionNeed: 'Not integrated into IMEC',
    role: 'levantine-alt',
    tier: 3,
    strategicNotes: 'Northern Lebanese port offering modest capacity; not part of formal IMEC corridor plans.',
  },
  {
    id: 'port-tartous',
    kind: 'port',
    pillar: 'transport',
    name: 'Port of Tartous',
    shortLabel: 'Tartous',
    country: 'Syria',
    coordinates: [35.879, 34.905],
    maxAnnualCapacity: 'Est. 0.5 MTEU/year',
    teuNumeric: 0.5,
    cargoType: 'Multi-purpose (Non-IMEC Levantine)',
    ownershipOperators: 'Subject to separate modernization programmes',
    expansionNeed: 'Not integrated into IMEC',
    role: 'levantine-alt',
    tier: 3,
    strategicNotes: 'Subject to separate modernization programmes; potential IMEC integration remains uncertain.',
  },
  {
    id: 'port-latakia',
    kind: 'port',
    pillar: 'transport',
    name: 'Port of Latakia',
    shortLabel: 'Latakia',
    country: 'Syria',
    coordinates: [35.768, 35.519],
    maxAnnualCapacity: '>1.0 MTEU/year planned',
    teuNumeric: 1.0,
    cargoType: 'Multi-purpose (Non-IMEC Levantine)',
    ownershipOperators: 'Subject to separate modernization programmes',
    expansionNeed: 'Not integrated into IMEC',
    role: 'levantine-alt',
    tier: 3,
    strategicNotes: 'Planned >1.0 MTEU/year capacity under separate modernization initiatives outside IMEC.',
  },
];

// ── Pillar 1: Key Overland Rail Junctions & Cross-Border Terminals ────────
export interface RailHubNode {
  id: string;
  kind: 'rail-hub';
  pillar: 'transport';
  name: string;
  shortLabel: string;
  country: string;
  coordinates: [number, number];
  hubType: 'Inland Dry Port' | 'Cross-Border Gap' | 'Rail Junction';
  status: string;
  strategicNotes: string;
}

export const RAIL_HUBS: RailHubNode[] = [
  {
    id: 'hub-riyadh',
    kind: 'rail-hub',
    pillar: 'transport',
    name: 'Riyadh Dry Port & Rail Nexus',
    shortLabel: 'Riyadh Rail Hub',
    country: 'Saudi Arabia',
    coordinates: [46.725, 24.64],
    hubType: 'Inland Dry Port',
    status: 'Built & Operational',
    strategicNotes: 'Central inland hub connecting Saudi East Train (from Dammam) with the North–South Railway toward Al-Haditha.',
  },
  {
    id: 'hub-ghuweifat',
    kind: 'rail-hub',
    pillar: 'transport',
    name: 'Al-Ghuweifat / Al-Batha Border Crossing',
    shortLabel: 'Ghuweifat–Batha',
    country: 'UAE – Saudi Arabia',
    coordinates: [51.59, 24.122],
    hubType: 'Cross-Border Gap',
    status: 'Not Built (Design/Tender May 2026)',
    strategicNotes: 'Critical missing rail interface between Etihad Rail (UAE) and the Saudi East Train / Planned GCC Railway.',
  },
  {
    id: 'hub-al-haditha',
    kind: 'rail-hub',
    pillar: 'transport',
    name: 'Al-Haditha / Qurayyat Railhead',
    shortLabel: 'Al-Haditha',
    country: 'Saudi Arabia – Jordan',
    coordinates: [37.16, 31.455],
    hubType: 'Cross-Border Gap',
    status: 'Saudi Railhead Operational; Cross-Border Not Built',
    strategicNotes: 'Northern terminus of Saudi Arabia’s North–South Railway; no rail line currently continues across the border into Jordan.',
  },
  {
    id: 'hub-beit-shean',
    kind: 'rail-hub',
    pillar: 'transport',
    name: 'Sheikh Hussein – Beit She’an / Bisan Crossing',
    shortLabel: 'Beit She’an / Bisan',
    country: 'Jordan – Israel',
    coordinates: [35.536, 32.5],
    hubType: 'Cross-Border Gap',
    status: 'Cross-Border Not Built',
    strategicNotes: 'Proposed Jordan River crossing linking Jordan to Israel’s built New Jezreel Valley railway; one of IMEC’s most politically contested bottlenecks.',
  },
];

// ── Table 3: Overland Railway Segments ────────────────────────────────────
export type RailOperationalStatus = 'built' | 'under-construction' | 'not-built';

export interface RailwaySegment {
  id: string;
  kind: 'railway';
  pillar: 'transport';
  name: string;
  countrySection: string;
  details: string;
  capacity: string;
  operationalStatus: RailOperationalStatus;
  statusLabel: string;
  coordinates: [number, number][];
}

export const RAILWAYS: RailwaySegment[] = [
  {
    id: 'rail-hafeet',
    kind: 'railway',
    pillar: 'transport',
    name: 'Hafeet Rail (Oman – UAE)',
    countrySection: 'Oman – UAE',
    details: 'Connects Sohar Port in Oman to Al Ain and the UAE national rail network / Abu Dhabi.',
    capacity: 'Up to 15,000 tonnes/train; 270–276 TEU/trip (no published annual capacity yet)',
    operationalStatus: 'under-construction',
    statusLabel: 'Under Construction (~40% completed, Apr 2026)',
    coordinates: [
      [56.63, 24.496],
      [56.18, 24.31],
      [55.76, 24.207],
      [55.12, 24.26],
      [54.625, 24.3],
    ],
  },
  {
    id: 'rail-etihad',
    kind: 'railway',
    pillar: 'transport',
    name: 'Etihad Rail Freight Network',
    countrySection: 'UAE',
    details: 'Ghuweifat–Fujairah freight trunk via Abu Dhabi, Khalifa Port/KIZAD, Jebel Ali, and the northern emirates.',
    capacity: 'Up to 50 Mt/y (~3.6 MTEU/y indicative equivalent)',
    operationalStatus: 'built',
    statusLabel: 'Built & Operational',
    coordinates: [
      [56.366, 25.161],
      [55.72, 25.18],
      [55.061, 25.011],
      [54.656, 24.803],
      [54.625, 24.3],
      [52.73, 24.11],
      [51.595, 24.124],
    ],
  },
  {
    id: 'rail-uae-ksa-gap',
    kind: 'railway',
    pillar: 'transport',
    name: 'UAE – Saudi Arabia Cross-Border Link',
    countrySection: 'UAE – Saudi Arabia',
    details: 'Al-Ghuweifat / Al-Batha border crossing linking Etihad Rail to the Saudi East Train network at Haradh or Dammam.',
    capacity: 'Not yet established',
    operationalStatus: 'not-built',
    statusLabel: 'Not Built (Design/Tender phase, May 2026)',
    coordinates: [
      [51.595, 24.124],
      [50.45, 24.13],
      [49.067, 24.145],
    ],
  },
  {
    id: 'rail-gcc-planned',
    kind: 'railway',
    pillar: 'transport',
    name: 'Planned GCC Railway (Saudi Coastal Section)',
    countrySection: 'Saudi Arabia',
    details: 'Dammam / Al-Khafji → Al-Batha to the UAE border, connecting onward to Etihad Rail at Ghuweifat.',
    capacity: 'Part of GCC regional rail grid',
    operationalStatus: 'not-built',
    statusLabel: 'Not Built (Design Consultancy Tender, May 2026)',
    coordinates: [
      [48.491, 28.439],
      [49.658, 27.005],
      [50.175, 26.433],
      [50.65, 25.45],
      [51.58, 24.12],
    ],
  },
  {
    id: 'rail-saudi-east',
    kind: 'railway',
    pillar: 'transport',
    name: 'Saudi East Train (Dammam ↔ Riyadh)',
    countrySection: 'Saudi Arabia',
    details: 'Riyadh → Al-Hofuf → Dammam, linking Saudi Arabia’s Gulf ports to the Riyadh Dry Port.',
    capacity: '30 Mt/y combined Saudi freight carried (2025); ~2.1 MTEU/y equivalent',
    operationalStatus: 'built',
    statusLabel: 'Built & Operational',
    coordinates: [
      [50.175, 26.433],
      [49.678, 25.937],
      [49.588, 25.383],
      [49.067, 24.145],
      [47.85, 24.38],
      [46.725, 24.64],
    ],
  },
  {
    id: 'rail-saudi-north-south',
    kind: 'railway',
    pillar: 'transport',
    name: 'Saudi North–South Railway',
    countrySection: 'Saudi Arabia',
    details: 'Riyadh → Al-Haditha / Qurayyat, running northwest toward the Jordanian border.',
    capacity: '30 Mt/y combined Saudi freight carried (2025); ~2.1 MTEU/y equivalent',
    operationalStatus: 'built',
    statusLabel: 'Built & Operational',
    coordinates: [
      [46.725, 24.64],
      [45.35, 25.45],
      [43.975, 26.326],
      [41.69, 27.511],
      [40.206, 29.97],
      [37.16, 31.455],
    ],
  },
  {
    id: 'rail-ksa-jordan-gap',
    kind: 'railway',
    pillar: 'transport',
    name: 'Saudi Arabia – Jordan Cross-Border Link',
    countrySection: 'Saudi Arabia – Jordan',
    details: 'Saudi rail reaches Al-Haditha; no rail line currently continues across the border into Jordan.',
    capacity: 'Not yet established',
    operationalStatus: 'not-built',
    statusLabel: 'Not Built',
    coordinates: [
      [37.16, 31.455],
      [36.68, 31.78],
      [36.094, 32.072],
    ],
  },
  {
    id: 'rail-aqaba-project',
    kind: 'railway',
    pillar: 'transport',
    name: 'Jordan Aqaba Rail Project',
    countrySection: 'Jordan',
    details: 'Links Jordanian phosphate/potash mining hubs to Port of Aqaba, forming the foundation for a national network.',
    capacity: '16 Mt/y of phosphate & potash (~1.14 MTEU/y)',
    operationalStatus: 'not-built',
    statusLabel: 'Not Built ($2.3B UAE build/operate deal, Apr 2026)',
    coordinates: [
      [36.094, 32.072],
      [36.02, 31.05],
      [35.98, 30.08],
      [35.317, 29.8],
      [35.012, 29.527],
    ],
  },
  {
    id: 'rail-jordan-israel-gap',
    kind: 'railway',
    pillar: 'transport',
    name: 'Jordan – Israel Cross-Border Link',
    countrySection: 'Jordan – Israel',
    details: 'Proposed Sheikh Hussein–Jordan River crossing connecting northern Jordan to Beit She’an / Bisan.',
    capacity: 'Not yet established',
    operationalStatus: 'not-built',
    statusLabel: 'Not Built (Politically Contested Bottleneck)',
    coordinates: [
      [36.094, 32.072],
      [35.85, 32.48],
      [35.576, 32.497],
      [35.497, 32.502],
    ],
  },
  {
    id: 'rail-jezreel-valley',
    kind: 'railway',
    pillar: 'transport',
    name: 'New Jezreel Valley Railway',
    countrySection: 'Israel',
    details: 'Built domestic railway running from Beit She’an / Bisan via Afula to Haifa Port.',
    capacity: 'No line-specific freight capacity publicly verified',
    operationalStatus: 'built',
    statusLabel: 'Built',
    coordinates: [
      [35.497, 32.502],
      [35.29, 32.608],
      [35.14, 32.69],
      [34.989, 32.818],
    ],
  },
];

// ── Table 4: Subsea Cable Systems (8 Systems) ─────────────────────────────
export interface SubseaCable {
  id: string;
  kind: 'subsea-cable';
  pillar: 'digital';
  name: string;
  route: string;
  ownership: string;
  supplier: string;
  designCapacity: string;
  status: 'Active / Scaling' | 'Under Development' | 'Proposed';
  strategicNotes: string;
  coordinates: [number, number][];
}

export const SUBSEA_CABLES: SubseaCable[] = [
  {
    id: 'cable-blue-raman',
    kind: 'subsea-cable',
    pillar: 'digital',
    name: 'Blue & Raman',
    route: 'EU ↔ India through Israel and Saudi Arabia',
    ownership: 'Google, Sparkle, Zain Omantel Intl.',
    supplier: 'ASN (France)',
    designCapacity: '218 Tbps',
    status: 'Under Development',
    strategicNotes:
      'Diversifies Europe–Asia data traffic away from Egypt’s Suez–Red Sea corridor via Israeli, Jordanian, and Saudi landings.',
    coordinates: [
      [5.37, 43.297],
      [7.4, 43.45],
      [8.946, 44.406],
      [10.8, 41.9],
      [13.4, 39.3],
      [15.62, 38.22],
      [19.8, 36.2],
      [24.018, 35.514],
      [29.5, 33.9],
      [34.782, 32.085],
      [35.012, 29.527],
      [35.696, 27.351],
      [37.8, 24.0],
      [39.16, 21.466],
      [41.2, 16.4],
      [43.33, 12.6],
      [48.8, 13.4],
      [54.006, 16.935],
      [62.8, 17.7],
      [72.858, 18.948],
    ],
  },
  {
    id: 'cable-emc',
    kind: 'subsea-cable',
    pillar: 'digital',
    name: 'East to Med Corridor (EMC West-1 & West-2)',
    route: 'EU ↔ Saudi Arabia through Israel',
    ownership: 'EMC Subsea Cable Co. Ltd',
    supplier: 'ASN (France)',
    designCapacity: 'Not publicly specified',
    status: 'Under Development',
    strategicNotes: 'Links European Mediterranean hubs via Greece, Cyprus, and Israel to Saudi Arabia.',
    coordinates: [
      [5.37, 43.297],
      [7.5, 43.3],
      [8.946, 44.406],
      [11.2, 41.5],
      [15.62, 38.18],
      [20.6, 36.9],
      [23.728, 37.984],
      [27.2, 35.8],
      [33.04, 34.68],
      [34.782, 32.085],
      [35.012, 29.527],
      [36.3, 26.8],
      [38.063, 24.089],
      [39.16, 21.466],
    ],
  },
  {
    id: 'cable-iex',
    kind: 'subsea-cable',
    pillar: 'digital',
    name: 'India–Europe–Xpress (IEX)',
    route: 'EU ↔ India through Egypt and Saudi Arabia',
    ownership: 'Reliance Jio Infocomm and China Mobile',
    supplier: 'SubCom (USA)',
    designCapacity: '200 Tbps',
    status: 'Active / Scaling',
    strategicNotes: 'High-capacity India–Europe system transiting Saudi Arabia and Egypt, combining a U.S. supplier with Reliance Jio and China Mobile.',
    coordinates: [
      [72.858, 18.948],
      [63.5, 18.3],
      [54.006, 16.935],
      [48.2, 13.2],
      [43.145, 11.588],
      [41.4, 15.8],
      [39.16, 21.466],
      [38.063, 24.089],
      [34.9, 27.3],
      [32.55, 29.967],
      [29.918, 31.2],
      [24.018, 35.514],
      [19.2, 35.8],
      [14.2, 36.8],
      [10.8, 39.2],
      [8.48, 44.31],
      [5.37, 43.297],
    ],
  },
  {
    id: 'cable-medusa',
    kind: 'subsea-cable',
    pillar: 'digital',
    name: 'Medusa',
    route: 'EU ↔ Syria, Lebanon and Egypt',
    ownership: 'AFR-IX telecom',
    supplier: 'ASN (France)',
    designCapacity: '480 Tbps',
    status: 'Under Development',
    strategicNotes: 'High-capacity Mediterranean system (480 Tbps design capacity) connecting Atlantic/EU hubs directly to Egypt, Cyprus, Lebanon, and Syria.',
    coordinates: [
      [-9.139, 38.722],
      [-7.8, 36.3],
      [-5.4, 36.0],
      [-1.0, 37.8],
      [2.173, 41.385],
      [5.37, 43.297],
      [7.8, 40.6],
      [12.59, 37.65],
      [16.2, 35.9],
      [21.5, 34.9],
      [24.018, 35.514],
      [29.918, 31.2],
      [32.6, 33.4],
      [33.04, 34.68],
      [35.513, 33.901],
      [35.879, 34.905],
    ],
  },
  {
    id: 'cable-greenmed',
    kind: 'subsea-cable',
    pillar: 'digital',
    name: 'GreenMed System',
    route: 'EU ↔ Jordan',
    ownership: 'Sparkle',
    supplier: 'ASN (France)',
    designCapacity: 'Not publicly specified',
    status: 'Under Development',
    strategicNotes: 'Adriatic–Ionian–Crete corridor linking Italy and Southeastern Europe to Aqaba in Jordan.',
    coordinates: [
      [16.87, 41.12],
      [19.0, 39.8],
      [20.8, 37.5],
      [24.018, 35.514],
      [29.2, 33.5],
      [33.4, 31.8],
      [35.012, 29.527],
    ],
  },
  {
    id: 'cable-2africa',
    kind: 'subsea-cable',
    pillar: 'digital',
    name: '2Africa',
    route: 'EU ↔ Africa ↔ India',
    ownership: 'Bayobab, China Mobile, Meta, Orange, Telecom Egypt, Vodafone, WIOCC, center3',
    supplier: 'ASN (France)',
    designCapacity: '180 Tbps',
    status: 'Active / Scaling',
    strategicNotes: 'Consortium subsea network integrating center3 (Saudi Arabia), Telecom Egypt, Oman, and India along the Red Sea and Arabian Sea.',
    coordinates: [
      [5.37, 43.297],
      [8.946, 44.406],
      [11.4, 40.8],
      [15.62, 38.12],
      [19.6, 35.4],
      [25.8, 33.8],
      [32.3, 31.26],
      [32.55, 29.97],
      [34.9, 27.1],
      [38.063, 24.089],
      [39.16, 21.466],
      [41.1, 16.0],
      [43.145, 11.588],
      [49.8, 13.8],
      [54.006, 16.935],
      [58.8, 21.2],
      [58.54, 23.61],
      [65.5, 21.5],
      [72.858, 18.948],
    ],
  },
  {
    id: 'cable-andromeda',
    kind: 'subsea-cable',
    pillar: 'digital',
    name: 'Andromeda (Proposed)',
    route: 'EU ↔ Israel connected to landing stations in Saudi Arabia',
    ownership: 'Etisalat Group, Exelera, Grid Telecom',
    supplier: 'Not publicly specified',
    designCapacity: 'Not publicly specified',
    status: 'Proposed',
    strategicNotes: 'Proposed Greece–Israel–Saudi Arabia link; viability depends on commercial demand and regional political acceptance.',
    coordinates: [
      [23.728, 37.984],
      [26.8, 36.0],
      [30.5, 35.1],
      [33.04, 34.68],
      [34.782, 32.085],
      [35.012, 29.527],
      [36.5, 26.5],
      [39.16, 21.466],
    ],
  },
  {
    id: 'cable-silklink',
    kind: 'subsea-cable',
    pillar: 'digital',
    name: 'SilkLink',
    route: 'EU ↔ Saudi Arabia through Syria',
    ownership: '75% Saudi Telecom Company, 25% Syrian Sovereign Fund',
    supplier: 'Not publicly specified',
    designCapacity: 'Up to 100 Tbps',
    status: 'Proposed',
    strategicNotes: 'Alternative Levant route connecting EU Mediterranean landings to Saudi Arabia across Syria.',
    coordinates: [
      [24.018, 35.514],
      [29.5, 34.9],
      [33.04, 34.68],
      [35.879, 34.905],
      [36.292, 33.513],
      [37.4, 31.6],
      [42.1, 28.1],
      [46.725, 24.64],
    ],
  },
];

// ── Table 5 (+ Table 6 Saudi AI Hub Law): Data Centre Ecosystems (9) ──────
export interface DataCenterEcosystem {
  id: string;
  kind: 'data-center';
  pillar: 'digital';
  name: string;
  shortLabel: string;
  country: string;
  primaryHubs: string;
  coordinates: [number, number];
  operationalItLoadMW: string;
  operationalNumericMW: number;
  outlook2030MW: string;
  strategicNotes: string;
  aiHubLawCategories?: {
    category: string;
    operator: string;
    purpose: string;
    jurisdiction: string;
  }[];
}

export const DATA_CENTERS: DataCenterEcosystem[] = [
  {
    id: 'dc-india',
    kind: 'data-center',
    pillar: 'digital',
    name: 'India Data Centre Ecosystem',
    shortLabel: 'India (~1,500 MW)',
    country: 'India',
    primaryHubs: 'Mumbai · Chennai · Noida',
    coordinates: [73.45, 19.65],
    operationalItLoadMW: '~1,500 MW',
    operationalNumericMW: 1500,
    outlook2030MW: '~3,000–8,000 MW',
    strategicNotes: 'Massive scaling phase driven by domestic digital transformation and India’s role as IMEC’s eastern digital anchor.',
  },
  {
    id: 'dc-uae',
    kind: 'data-center',
    pillar: 'digital',
    name: 'UAE Data Centre Ecosystem',
    shortLabel: 'UAE (~400 MW)',
    country: 'UAE',
    primaryHubs: 'Dubai · Abu Dhabi',
    coordinates: [55.35, 25.25],
    operationalItLoadMW: '~400 MW',
    operationalNumericMW: 400,
    outlook2030MW: '~1,000–1,500 MW',
    strategicNotes: 'Shifting from consumer to sovereign regional provider; exposed to kinetic disruption during March–April 2026 drone strikes.',
  },
  {
    id: 'dc-saudi',
    kind: 'data-center',
    pillar: 'digital',
    name: 'Saudi Arabia Sovereign Cloud & AI Ecosystem',
    shortLabel: 'KSA (~300–350 MW)',
    country: 'Saudi Arabia',
    primaryHubs: 'Riyadh · Jeddah · Dammam (center3)',
    coordinates: [46.675, 24.714],
    operationalItLoadMW: '~300–350 MW',
    operationalNumericMW: 325,
    outlook2030MW: '~1,300–1,500 MW',
    strategicNotes:
      'State-backed sovereign cloud push led by STC’s center3. Draft Global AI Hub Law (2025) proposes “data embassy” regimes (not yet in force).',
    aiHubLawCategories: [
      {
        category: 'Private Hub',
        operator: 'Guest Country',
        purpose: 'Host Guest Country data/services',
        jurisdiction: 'Guest Country law (KSA infrastructure & immunities)',
      },
      {
        category: 'Extended Hub',
        operator: 'Approved Service Provider',
        purpose: 'Host Operator/Subscriber data',
        jurisdiction: 'Guest Country law (International law & KSA support)',
      },
      {
        category: 'Virtual Hub',
        operator: 'Authorized Service Provider',
        purpose: 'Host customer content',
        jurisdiction: 'Designated Foreign State law (KSA Competent Authority)',
      },
    ],
  },
  {
    id: 'dc-jordan',
    kind: 'data-center',
    pillar: 'digital',
    name: 'Jordan Data Centre Ecosystem',
    shortLabel: 'Jordan (~30 MW)',
    country: 'Jordan',
    primaryHubs: 'Amman · Aqaba',
    coordinates: [35.93, 31.954],
    operationalItLoadMW: '~30 MW',
    operationalNumericMW: 30,
    outlook2030MW: 'n/a (no robust figure)',
    strategicNotes: 'Small domestic IT load acting primarily as an emerging terrestrial bridge linked to Aqaba subsea landings.',
  },
  {
    id: 'dc-israel',
    kind: 'data-center',
    pillar: 'digital',
    name: 'Israel Data Centre Ecosystem',
    shortLabel: 'Israel (~300 MW)',
    country: 'Israel',
    primaryHubs: 'Tel Aviv · Haifa',
    coordinates: [34.782, 32.085],
    operationalItLoadMW: '~300 MW',
    operationalNumericMW: 300,
    outlook2030MW: '~532 MW',
    strategicNotes: 'Growing regional cloud & R&D hub; viability as an IMEC cable/data transit corridor remains conditioned by regional conflict and acceptance.',
  },
  {
    id: 'dc-greece',
    kind: 'data-center',
    pillar: 'digital',
    name: 'Greece Data Centre Ecosystem',
    shortLabel: 'Greece (~150 MW)',
    country: 'Greece',
    primaryHubs: 'Athens · Chania (Crete)',
    coordinates: [23.728, 37.984],
    operationalItLoadMW: '~150 MW',
    operationalNumericMW: 150,
    outlook2030MW: '“Several-hundred” (no single figure)',
    strategicNotes: 'Emerging Southeastern European digital gateway anchoring Crete/Athens cable landings.',
  },
  {
    id: 'dc-italy',
    kind: 'data-center',
    pillar: 'digital',
    name: 'Italy Data Centre Ecosystem',
    shortLabel: 'Italy (~500–700 MW)',
    country: 'Italy',
    primaryHubs: 'Milan · Genoa · Palermo',
    coordinates: [9.19, 45.464],
    operationalItLoadMW: '~500–700 MW',
    operationalNumericMW: 600,
    outlook2030MW: '>1,000 MW (early 2030s, indicative)',
    strategicNotes: 'Mature Southern European market reinforcing Milan as a primary Mediterranean-to-EU processing hub.',
  },
  {
    id: 'dc-france',
    kind: 'data-center',
    pillar: 'digital',
    name: 'France Data Centre Ecosystem',
    shortLabel: 'France (~566 MW)',
    country: 'France',
    primaryHubs: 'Marseille · Paris',
    coordinates: [5.37, 43.297],
    operationalItLoadMW: '~566 MW',
    operationalNumericMW: 566,
    outlook2030MW: '~1,800 MW',
    strategicNotes: 'Mature high-capacity ecosystem reinforcing Marseille as the Mediterranean’s premier subsea interconnection capital.',
  },
  {
    id: 'dc-germany',
    kind: 'data-center',
    pillar: 'digital',
    name: 'Germany Data Centre Ecosystem',
    shortLabel: 'Germany (~2,730 MW)',
    country: 'Germany',
    primaryHubs: 'Frankfurt · Munich',
    coordinates: [8.682, 50.111],
    operationalItLoadMW: '~2,730 MW',
    operationalNumericMW: 2730,
    outlook2030MW: '~4,850 MW',
    strategicNotes: 'Largest established European data-centre market along the corridor (~2,730 MW operational, scaling to ~4,850 MW by 2030).',
  },
];

// ── Table 7: Reported 2026 GCC Cloud Infrastructure Incidents ─────────────
export interface CloudIncidentNode {
  id: string;
  kind: 'cloud-incident';
  pillar: 'digital';
  name: string;
  shortLabel: string;
  location: string;
  date: string;
  target: string;
  attribution: string;
  coordinates: [number, number];
  strategicNotes: string;
}

export const CLOUD_INCIDENTS: CloudIncidentNode[] = [
  {
    id: 'incident-uae-aws',
    kind: 'cloud-incident',
    pillar: 'digital',
    name: 'UAE — Two AWS Facilities Hit by Drone Strikes',
    shortLabel: 'AWS UAE Strikes',
    location: 'UAE',
    date: 'March 2026',
    target: 'Two AWS cloud data centre facilities directly hit by drone strikes',
    attribution: 'Iran (IRGC)',
    coordinates: [55.14, 25.07],
    strategicNotes:
      'Illustrates the “resilience paradox”: concentrated cloud hubs are vital for AI and finance yet become kinetic targets during regional escalation (Reuters/BBC, March 2026).',
  },
  {
    id: 'incident-uae-oracle',
    kind: 'cloud-incident',
    pillar: 'digital',
    name: 'UAE — Oracle Dubai Facility Incident',
    shortLabel: 'Oracle UAE Incident',
    location: 'UAE',
    date: 'April 2026',
    target: 'Oracle facility / building incident (IRGC claimed strikes)',
    attribution: 'Iran (IRGC)',
    coordinates: [55.31, 25.19],
    strategicNotes: 'Reported April 2026 incident affecting Oracle’s Dubai data centre presence amid Gulf regional hostilities.',
  },
  {
    id: 'incident-bahrain-aws',
    kind: 'cloud-incident',
    pillar: 'digital',
    name: 'Bahrain — AWS Facilities Struck / Damaged',
    shortLabel: 'AWS Bahrain Strikes',
    location: 'Bahrain',
    date: 'March 2026',
    target: 'AWS facility affected by nearby drone strike & Bahrain facility reportedly struck / fire reported',
    attribution: 'Iran (IRGC)',
    coordinates: [50.558, 26.224],
    strategicNotes:
      'March 2026 drone and missile damage forcing multi-month repair downtime and underscoring the need for geographically separated redundancy.',
  },
];

// ── Table 8A: Hydrogen, Ammonia Export Hubs & Renewable Assets (4) ────────
export interface EnergyHubNode {
  id: string;
  kind: 'energy-hub';
  pillar: 'energy';
  name: string;
  shortLabel: string;
  region: string;
  coordinates: [number, number];
  renewableInfrastructure: string;
  outputCapacity: string;
  status: string;
  hubCategory: 'Export Hub' | 'Enabling Renewable Asset';
  strategicNotes: string;
}

export const ENERGY_HUBS: EnergyHubNode[] = [
  {
    id: 'ehub-neom',
    kind: 'energy-hub',
    pillar: 'energy',
    name: 'NEOM Green Hydrogen Project',
    shortLabel: 'NEOM H₂ Hub',
    region: 'Saudi Arabia',
    coordinates: [35.095, 28.02],
    renewableInfrastructure: '~4 GW solar and wind',
    outputCapacity: 'Up to 600 tonnes/day green hydrogen; up to 1.2 Mt/y green ammonia',
    status: 'Commissioning stage; commercial production expected in 2027',
    hubCategory: 'Export Hub',
    strategicNotes: 'Most advanced large-scale dedicated green-hydrogen and green-ammonia export project along the corridor.',
  },
  {
    id: 'ehub-shuaibah',
    kind: 'energy-hub',
    pillar: 'energy',
    name: 'Shuaibah PV IPP',
    shortLabel: 'Shuaibah PV (2.6 GW)',
    region: 'Saudi Arabia',
    coordinates: [39.533, 20.68],
    renewableInfrastructure: '2.6 GW solar PV',
    outputCapacity: 'No dedicated hydrogen/ammonia chain announced',
    status: 'Operational / grid-connected',
    hubCategory: 'Enabling Renewable Asset',
    strategicNotes: 'Enabling grid-connected renewable-energy asset rather than a dedicated hydrogen export hub.',
  },
  {
    id: 'ehub-kizad',
    kind: 'energy-hub',
    pillar: 'energy',
    name: 'KIZAD Hydrogen–Ammonia Project',
    shortLabel: 'KIZAD H₂ Hub',
    region: 'UAE',
    coordinates: [54.716, 24.748],
    renewableInfrastructure: '~2 GW proposed renewable-powered facility',
    outputCapacity: 'Green hydrogen, ammonia production, storage, bunkering and export planned',
    status: 'Proposed / development stage',
    hubCategory: 'Export Hub',
    strategicNotes: 'Planned TAQA / Abu Dhabi Ports green hydrogen-to-ammonia complex co-located with Khalifa Port.',
  },
  {
    id: 'ehub-kakinada',
    kind: 'energy-hub',
    pillar: 'energy',
    name: 'AM Green Kakinada',
    shortLabel: 'AM Green Kakinada',
    region: 'India',
    coordinates: [82.248, 16.989],
    renewableInfrastructure: '~4.5 GW solar & wind integrated with Greenko’s 1.68 GW / 10.8 GWh Pinnapuram pumped hydro storage',
    outputCapacity: '1.0 Mt/y green ammonia (backed by ~1.28 GW alkaline electrolyzers)',
    status: 'Under construction / Phased commercial production targeted for 2028',
    hubCategory: 'Export Hub',
    strategicNotes: 'India’s flagship renewable ammonia export mega-project on the east coast targeting European and Asian offtake.',
  },
];

// ── Table 8B: Hydrocarbon & Hydrogen Transport Infrastructure (4) ─────────
export interface EnergyPipeline {
  id: string;
  kind: 'pipeline';
  pillar: 'energy';
  name: string;
  fuelType: string;
  route: string;
  status: string;
  operational: boolean;
  strategicNotes: string;
  coordinates: [number, number][];
}

export const ENERGY_PIPELINES: EnergyPipeline[] = [
  {
    id: 'pipe-saudi-ew',
    kind: 'pipeline',
    pillar: 'energy',
    name: 'Saudi East–West Pipeline (Petroline)',
    fuelType: 'Crude-oil pipeline',
    route: 'Abqaiq / Eastern Province → Yanbu, Red Sea coast',
    status: 'Operational; bypasses the Strait of Hormuz',
    operational: true,
    strategicNotes:
      'Only mature resilience pipeline asset along the corridor: bypasses Hormuz, though onward Red Sea exports still face Bab el-Mandeb (southbound) or Suez (northbound).',
    coordinates: [
      [49.678, 25.937],
      [46.725, 24.64],
      [42.4, 24.25],
      [38.063, 24.089],
    ],
  },
  {
    id: 'pipe-eastmed',
    kind: 'pipeline',
    pillar: 'energy',
    name: 'EastMed Pipeline',
    fuelType: 'Natural-gas pipeline',
    route: 'Israel → Cyprus → Greece → Italy',
    status: 'Proposed / effectively stalled amid commercial, geopolitical and maritime-boundary constraints',
    operational: false,
    strategicNotes: 'Indirect/comparative Mediterranean project stalled by high costs, maritime-boundary disputes, and Turkish opposition.',
    coordinates: [
      [34.3, 32.9],
      [33.32, 34.72],
      [28.5, 34.8],
      [25.14, 35.34],
      [21.4, 38.2],
      [18.49, 40.14],
    ],
  },
  {
    id: 'pipe-south2',
    kind: 'pipeline',
    pillar: 'energy',
    name: 'SoutH2 Corridor',
    fuelType: 'Green-hydrogen corridor',
    route: 'Algeria → Tunisia → Italy → Austria → Germany',
    status: 'Planned; based largely on repurposed and new hydrogen infrastructure',
    operational: false,
    strategicNotes: 'EU-oriented green hydrogen backbone linking future North African renewable output to Italy, Austria, and Germany.',
    coordinates: [
      [3.27, 32.93],
      [8.83, 35.17],
      [10.9, 36.85],
      [12.59, 37.65],
      [13.4, 41.9],
      [11.35, 44.5],
      [13.58, 46.5],
      [11.4, 47.27],
      [11.58, 48.14],
    ],
  },
  {
    id: 'pipe-h2-poseidon',
    kind: 'pipeline',
    pillar: 'energy',
    name: 'H2 Poseidon',
    fuelType: 'Hydrogen pipeline',
    route: 'Greece → Italy',
    status: 'Planned',
    operational: false,
    strategicNotes: 'Planned Ionian Sea hydrogen pipeline connecting Greece to southern Italy.',
    coordinates: [
      [20.26, 39.5],
      [19.35, 39.85],
      [18.49, 40.14],
    ],
  },
];

// ── Table 9: Electricity HVDC Interconnectors (7) ─────────────────────────
export interface ElectricityInterconnector {
  id: string;
  kind: 'hvdc';
  pillar: 'energy';
  name: string;
  route: string;
  capacityMW: string;
  status: string;
  maturity: 'commissioning' | 'development' | 'concept';
  strategicNotes: string;
  coordinates: [number, number][];
}

export const ELECTRICITY_INTERCONNECTORS: ElectricityInterconnector[] = [
  {
    id: 'hvdc-egypt-ksa',
    kind: 'hvdc',
    pillar: 'energy',
    name: 'Egypt–Saudi Arabia Interconnection',
    route: 'Saudi Arabia ↔ Egypt',
    capacityMW: '3,000 MW (1,500 MW initial exchange rising to 3,000 MW)',
    status: 'Final testing / phased commissioning',
    maturity: 'commissioning',
    strategicNotes: 'Most advanced Gulf–Mediterranean electricity project, forming the first major electrical bridge between the GCC and North Africa.',
    coordinates: [
      [39.61, 24.47],
      [36.56, 28.38],
      [34.65, 28.05],
      [31.74, 30.14],
    ],
  },
  {
    id: 'hvdc-great-sea',
    kind: 'hvdc',
    pillar: 'energy',
    name: 'Great Sea Interconnector',
    route: 'Israel ↔ Cyprus ↔ Greece',
    capacityMW: '1,000 MW Phase I; 2,000 MW ultimate target',
    status: 'Under development; construction scheduling is being revised',
    maturity: 'development',
    strategicNotes: 'Subsea HVDC cable linking Israel, Cyprus, and Greece; execution plan and timetable remain under review.',
    coordinates: [
      [34.88, 32.44],
      [33.39, 34.83],
      [29.0, 35.15],
      [25.05, 35.4],
      [23.85, 37.9],
    ],
  },
  {
    id: 'hvdc-elmed',
    kind: 'hvdc',
    pillar: 'energy',
    name: 'ELMED Interconnector',
    route: 'Tunisia ↔ Italy',
    capacityMW: '600 MW',
    status: 'Development and permitting; target operation around 2028',
    maturity: 'development',
    strategicNotes: 'Enables North African renewable electricity exports directly into Sicily and the Italian grid.',
    coordinates: [
      [11.01, 37.05],
      [11.95, 37.42],
      [12.89, 37.73],
    ],
  },
  {
    id: 'hvdc-gregy',
    kind: 'hvdc',
    pillar: 'energy',
    name: 'GREGY Interconnector',
    route: 'Egypt ↔ Greece',
    capacityMW: '3,000 MW',
    status: 'Feasibility and development stage',
    maturity: 'development',
    strategicNotes: 'Intended to transmit Egyptian renewable generation directly across the Eastern Mediterranean to Greece and Europe.',
    coordinates: [
      [30.35, 30.39],
      [27.8, 33.8],
      [25.2, 36.2],
      [23.85, 37.9],
    ],
  },
  {
    id: 'hvdc-india-uae',
    kind: 'hvdc',
    pillar: 'energy',
    name: 'India–UAE HVDC Link',
    route: 'India ↔ UAE',
    capacityMW: '2,000 MW reported concept capacity',
    status: 'Feasibility / strategic concept under the OSOWOG framework',
    maturity: 'concept',
    strategicNotes: 'Ambitious subsea electricity concept under One Sun One World One Grid; requires seabed routing, financing, and power-market rules.',
    coordinates: [
      [69.705, 22.74],
      [63.0, 23.9],
      [56.366, 25.161],
    ],
  },
  {
    id: 'hvdc-india-ksa',
    kind: 'hvdc',
    pillar: 'energy',
    name: 'India–Saudi Arabia HVDC Link',
    route: 'India ↔ Saudi Arabia',
    capacityMW: '2,000 MW reported concept capacity',
    status: 'Feasibility / technical and regulatory groundwork',
    maturity: 'concept',
    strategicNotes: 'Strategic concept linking South Asian and Saudi electricity grids; early technical and regulatory groundwork only.',
    coordinates: [
      [69.705, 22.74],
      [61.8, 21.8],
      [56.2, 23.2],
      [50.175, 26.433],
    ],
  },
  {
    id: 'hvdc-eurogulf',
    kind: 'hvdc',
    pillar: 'energy',
    name: 'EuroGulf Interconnector',
    route: 'Saudi Arabia ↔ Egypt ↔ Cyprus ↔ EU',
    capacityMW: '2,000 MW proposed',
    status: 'Concept / under consideration',
    maturity: 'concept',
    strategicNotes: 'Long-distance electricity spine vision linking GCC, North Africa, and Europe; introduces shared cross-jurisdictional cyber/disruption risks.',
    coordinates: [
      [36.56, 28.38],
      [31.74, 30.14],
      [33.39, 34.83],
      [28.5, 36.2],
      [23.85, 37.9],
    ],
  },
];

// ── Strategic Maritime Chokepoints (pp. 9, 16, 27, 32) ────────────────────
export interface ChokepointNode {
  id: string;
  kind: 'chokepoint';
  pillar: 'security';
  name: string;
  shortLabel: string;
  coordinates: [number, number];
  riskLevel: 'Critical';
  affectedPillars: string;
  strategicNotes: string;
}

export const CHOKEPOINTS: ChokepointNode[] = [
  {
    id: 'choke-hormuz',
    kind: 'chokepoint',
    pillar: 'security',
    name: 'Strait of Hormuz',
    shortLabel: 'Strait of Hormuz',
    coordinates: [56.35, 26.58],
    riskLevel: 'Critical',
    affectedPillars: 'Transport (Jebel Ali, Khalifa, Dammam) · Energy · Subsea Cables',
    strategicNotes:
      'Navigation uncertainty exposes inner-Gulf ports and hydrocarbon flows; Fujairah, Omani ports (Salalah/Sohar/Duqm), and the Saudi East–West Pipeline provide partial bypass capacity.',
  },
  {
    id: 'choke-bab-el-mandeb',
    kind: 'chokepoint',
    pillar: 'security',
    name: 'Bab el-Mandeb Strait',
    shortLabel: 'Bab el-Mandeb',
    coordinates: [43.33, 12.6],
    riskLevel: 'Critical',
    affectedPillars: 'Maritime Shipping · Subsea Cables · Energy Exports from Yanbu',
    strategicNotes:
      'Primary maritime and subsea-cable chokepoint connecting the Indian Ocean to the Red Sea; patrolled defensively by EUNAVFOR Aspides and Atalanta.',
  },
  {
    id: 'choke-suez',
    kind: 'chokepoint',
    pillar: 'security',
    name: 'Suez Canal & Egyptian Corridor',
    shortLabel: 'Suez Canal',
    coordinates: [32.35, 30.58],
    riskLevel: 'Critical',
    affectedPillars: 'Maritime Trade (~1B t/y) · Global Internet (~17% global / 90% EU–Asia traffic)',
    strategicNotes:
      'Handles ~1 billion tonnes of annual maritime trade and ~90% of Europe–Asia internet traffic. IMEC seeks route diversification, not wholesale replacement.',
  },
];

// ── Table 10: Defense & Security Cooperation Mechanisms (8) ───────────────
export interface SecurityMechanism {
  id: string;
  kind: 'security-mechanism';
  pillar: 'security';
  name: string;
  shortLabel: string;
  participants: string;
  primaryRole: string;
  statusLimitation: string;
  imecRelevance: string;
  anchorCoordinates: [number, number];
  zonePolygon?: [number, number][][];
}

export const SECURITY_MECHANISMS: SecurityMechanism[] = [
  {
    id: 'sec-atalanta',
    kind: 'security-mechanism',
    pillar: 'security',
    name: 'EUNAVFOR Atalanta',
    shortLabel: 'EUNAVFOR Atalanta',
    participants: 'EU and contributing states',
    primaryRole: 'Maritime security, counter-piracy, maritime-domain awareness, and monitoring of risks to critical subsea infrastructure in the western Indian Ocean and Red Sea.',
    statusLimitation: 'Operational since 2008; mandate and tasks updated in 2026.',
    imecRelevance: 'Supports shipping security and situational awareness along Indian Ocean and Red Sea approaches.',
    anchorCoordinates: [53.5, 13.8],
    zonePolygon: [[
      [43.8, 11.2],
      [62.0, 11.2],
      [63.5, 20.5],
      [56.5, 22.0],
      [51.0, 15.2],
      [43.8, 12.8],
      [43.8, 11.2],
    ]],
  },
  {
    id: 'sec-aspides',
    kind: 'security-mechanism',
    pillar: 'security',
    name: 'EUNAVFOR Aspides',
    shortLabel: 'EUNAVFOR Aspides',
    participants: 'EU and contributing states',
    primaryRole: 'Defensive protection of civilian shipping in the Red Sea, Gulf of Aden, and adjacent waters.',
    statusLimitation: 'Mandate extended until 28 February 2027; protects vessels but cannot eliminate regional missile, drone, or mine threats.',
    imecRelevance: 'Protects the Red Sea maritime segment that connects IMEC-related ports with European markets.',
    anchorCoordinates: [39.5, 18.2],
    zonePolygon: [[
      [33.0, 28.5],
      [36.5, 26.8],
      [41.5, 18.5],
      [44.2, 12.4],
      [42.2, 11.8],
      [37.5, 18.2],
      [32.5, 27.5],
      [33.0, 28.5],
    ]],
  },
  {
    id: 'sec-eu-cable-toolbox',
    kind: 'security-mechanism',
    pillar: 'security',
    name: 'EU Submarine Cable Security Toolbox',
    shortLabel: 'EU Cable Security Toolbox',
    participants: 'European Union',
    primaryRole: 'Cable-route resilience, risk assessment, monitoring, repair readiness, landing-point protection, and supply-chain diversification.',
    statusLimitation: 'Non-binding policy and risk-mitigation framework; not an EU operational military command.',
    imecRelevance: 'Supports protection of IMEC-related subsea cables and Mediterranean landing points.',
    anchorCoordinates: [17.8, 37.2],
    zonePolygon: [[
      [3.5, 43.8],
      [15.0, 44.8],
      [27.5, 39.0],
      [33.5, 35.2],
      [27.0, 33.0],
      [12.0, 35.5],
      [3.5, 38.5],
      [3.5, 43.8],
    ]],
  },
  {
    id: 'sec-us-saudi',
    kind: 'security-mechanism',
    pillar: 'security',
    name: 'US–Saudi Defense Partnership',
    shortLabel: 'US–Saudi Defense',
    participants: 'Saudi Arabia and United States',
    primaryRole: 'Long-standing military cooperation, training, arms sales, intelligence exchange, and protection of regional energy infrastructure.',
    statusLimitation: 'Strong bilateral relationship, but not a formal treaty-based collective-security guarantee. Saudi hedging also includes the Aug 2026 Mecca Joint Defense Agreement (KSA–Turkey–Pakistan).',
    imecRelevance: 'Important for the security of Saudi energy, port, and logistics nodes relevant to IMEC.',
    anchorCoordinates: [44.5, 24.5],
    zonePolygon: [[
      [36.5, 29.8],
      [49.8, 28.5],
      [51.5, 23.0],
      [44.5, 18.5],
      [38.5, 21.0],
      [36.5, 29.8],
    ]],
  },
  {
    id: 'sec-india-uae',
    kind: 'security-mechanism',
    pillar: 'security',
    name: 'India–UAE Strategic Defence Partnership Framework',
    shortLabel: 'India–UAE Defence',
    participants: 'India and UAE',
    primaryRole: 'Defence-industrial collaboration, technology transfer, innovation, maritime security, cyber defence, and secure communications.',
    statusLimitation: 'Agreed in May 2026; implementation depends on specific industrial and operational agreements.',
    imecRelevance: 'Strengthens security links between India and a principal Gulf logistics and digital hub.',
    anchorCoordinates: [63.5, 22.8],
  },
  {
    id: 'sec-uae-israel',
    kind: 'security-mechanism',
    pillar: 'security',
    name: 'UAE–Israel Defence Cooperation',
    shortLabel: 'UAE–Israel Defence',
    participants: 'UAE and Israel',
    primaryRole: 'Defence-industrial contacts, counter-drone technologies, air-defence procurement, and security cooperation following the Abraham Accords.',
    statusLimitation: 'Public evidence of an integrated Gulf-wide operational air-defence architecture remains limited.',
    imecRelevance: 'Potentially relevant to the protection of UAE ports, logistics hubs, energy facilities, and data infrastructure.',
    anchorCoordinates: [53.2, 24.0],
  },
  {
    id: 'sec-india-israel',
    kind: 'security-mechanism',
    pillar: 'security',
    name: 'India–Israel Defence-Industrial Cooperation',
    shortLabel: 'India–Israel Defence',
    participants: 'India and Israel',
    primaryRole: 'Defence trade, supply of weapons, ammunition, military components, and dual-use items alongside longer-standing technology cooperation.',
    statusLimitation: 'Amnesty International identified 2,596 shipments of small arms, ammunition, and military vehicles from India to Israel since 7 October 2023.',
    imecRelevance: 'Extends beyond technology exchange into active defence-industrial supply chains.',
    anchorCoordinates: [35.3, 31.3],
  },
  {
    id: 'sec-i2u2',
    kind: 'security-mechanism',
    pillar: 'security',
    name: 'I2U2 Minilateral Framework',
    shortLabel: 'I2U2',
    participants: 'India, Israel, UAE, and United States',
    primaryRole: 'Cooperation on investment, water, food security, energy, transport, space, health, and technology.',
    statusLimitation: 'Economic and technology framework; not a collective-defence alliance.',
    imecRelevance: 'A minilateral policy framework whose relevance to IMEC is indirect.',
    anchorCoordinates: [58.0, 20.8],
  },
];

// ── National Visions & Strategic Interests ────────────────────────────────
export interface NationalVision {
  id: string;
  country: string;
  shortCountry: string;
  vision: string;
  explanation: string;
  announcedDate: string;
  announcedNote?: string;
  center: [number, number];
  bounds: [[number, number], [number, number]];
}

export const NATIONAL_VISIONS: NationalVision[] = [
  {
    id: 'vision-india-viksit',
    country: 'India',
    shortCountry: 'India',
    vision: 'Viksit Bharat @2047',
    explanation:
      'Blueprint to transform India into a developed economy by its 100th year of independence through manufacturing, exports, and digital public infrastructure.',
    announcedDate: 'December 11, 2023',
    announcedNote: 'Formal launch; initiated 2022–2023',
    center: [75.5, 20.5],
    bounds: [
      [67.5, 11.0],
      [85.0, 28.5],
    ],
  },
  {
    id: 'vision-india-maritime',
    country: 'India',
    shortCountry: 'India',
    vision: 'Maritime India Vision 2030',
    explanation:
      '10-year plan to overhaul ports, boost cargo capacity to 2,600M tonnes, and build mega-transshipment hubs (e.g., Vadhavan) to anchor global trade.',
    announcedDate: 'November 2020',
    center: [71.8, 20.5],
    bounds: [
      [67.5, 14.5],
      [83.5, 24.5],
    ],
  },
  {
    id: 'vision-uae-2031',
    country: 'UAE',
    shortCountry: 'UAE',
    vision: 'We the UAE 2031',
    explanation:
      'National strategy to double GDP, position the UAE as a premier global trade/logistics hub, and lead in AI, cloud, and digital economy exports.',
    announcedDate: 'November 22, 2022',
    center: [54.8, 24.5],
    bounds: [
      [51.4, 22.6],
      [56.8, 26.2],
    ],
  },
  {
    id: 'vision-ksa-2030',
    country: 'Saudi Arabia',
    shortCountry: 'Saudi Arabia',
    vision: 'Saudi Vision 2030',
    explanation:
      'Economic diversification away from oil by turning KSA into a tri-continental logistics, green hydrogen, and regional cloud/data center hub.',
    announcedDate: 'April 25, 2016',
    center: [44.5, 24.5],
    bounds: [
      [35.0, 18.0],
      [51.8, 32.0],
    ],
  },
  {
    id: 'vision-jordan-emv',
    country: 'Jordan',
    shortCountry: 'Jordan',
    vision: 'Economic Modernization Vision (2022–2033)',
    explanation:
      '10-year roadmap targeting 1 million new jobs and 5.6% GDP growth by turning Jordan into a regional transit, logistics, and Levant digital buffer hub.',
    announcedDate: 'June 6, 2022',
    announcedNote: 'Runs through 2033',
    center: [36.2, 31.2],
    bounds: [
      [34.6, 29.0],
      [39.2, 33.4],
    ],
  },
  {
    id: 'vision-israel-2048',
    country: 'Israel',
    shortCountry: 'Israel',
    vision: 'Israel 2048 Vision',
    explanation:
      'Centennial strategic frameworks focused on integrating Israel as a regional tech, cybersecurity, and Mediterranean-Red Sea land-bridge hub by its 100th year.',
    announcedDate: '2023–2026',
    announcedNote: '75th-anniversary & centennial policy initiatives',
    center: [34.9, 31.8],
    bounds: [
      [33.8, 29.5],
      [36.2, 33.5],
    ],
  },
  {
    id: 'vision-eu-gateway',
    country: 'European Union',
    shortCountry: 'EU',
    vision: 'EU Global Gateway (2021–2027 / 2030)',
    explanation:
      '€300B strategy to build trusted, sustainable physical and digital infrastructure worldwide, securing European digital sovereignty and supply chains.',
    announcedDate: 'December 1, 2021',
    announcedNote: 'Aligned with 2030 Digital Decade',
    center: [12.5, 43.0],
    bounds: [
      [2.5, 36.0],
      [25.5, 51.5],
    ],
  },
];

// ── Unified Search & Selection Union ──────────────────────────────────────
export type CorridorAsset =
  | MaritimeLeg
  | PortNode
  | RailHubNode
  | RailwaySegment
  | SubseaCable
  | DataCenterEcosystem
  | CloudIncidentNode
  | EnergyHubNode
  | EnergyPipeline
  | ElectricityInterconnector
  | ChokepointNode
  | SecurityMechanism;

export const ALL_CORRIDOR_ASSETS: CorridorAsset[] = [
  ...PORTS,
  ...RAIL_HUBS,
  ...RAILWAYS,
  ...MARITIME_LEGS,
  ...SUBSEA_CABLES,
  ...DATA_CENTERS,
  ...CLOUD_INCIDENTS,
  ...ENERGY_HUBS,
  ...ENERGY_PIPELINES,
  ...ELECTRICITY_INTERCONNECTORS,
  ...CHOKEPOINTS,
  ...SECURITY_MECHANISMS,
];

export const PILLAR_LABELS: Record<PillarId, string> = {
  transport: 'Pillar 1 · Transport & Logistics',
  digital: 'Pillar 2 · Digital & Data Connectivity',
  energy: 'Pillar 3 · Energy Integration',
  security: 'Pillar 4 · Security & Chokepoints',
};

export const ASSET_KIND_LABELS: Record<AssetKind, string> = {
  'maritime-leg': 'Maritime Sea Lane',
  port: 'Maritime Port',
  'rail-hub': 'Rail Terminal / Border',
  railway: 'Overland Railway',
  'subsea-cable': 'Subsea Cable System',
  'data-center': 'Data Centre Ecosystem',
  'cloud-incident': '2026 Cloud Incident',
  'energy-hub': 'Energy / H₂ Export Hub',
  pipeline: 'Hydrocarbon / H₂ Pipeline',
  hvdc: 'HVDC Interconnector',
  chokepoint: 'Strategic Chokepoint',
  'security-mechanism': 'Security Framework',
};

export function getAssetFocusTarget(asset: CorridorAsset): {
  center: [number, number];
  zoom: number;
  bounds?: [[number, number], [number, number]];
} {
  switch (asset.kind) {
    case 'port':
    case 'rail-hub':
    case 'data-center':
    case 'cloud-incident':
    case 'energy-hub':
    case 'chokepoint':
      return {
        center: asset.coordinates,
        zoom: asset.kind === 'data-center' ? 5.2 : 6.4,
      };
    case 'security-mechanism': {
      if (asset.zonePolygon && asset.zonePolygon[0].length > 0) {
        const pts = asset.zonePolygon[0];
        const lons = pts.map((p) => p[0]);
        const lats = pts.map((p) => p[1]);
        return {
          center: asset.anchorCoordinates,
          zoom: 4.5,
          bounds: [
            [Math.min(...lons), Math.min(...lats)],
            [Math.max(...lons), Math.max(...lats)],
          ],
        };
      }
      return { center: asset.anchorCoordinates, zoom: 4.8 };
    }
    case 'maritime-leg':
    case 'railway':
    case 'subsea-cable':
    case 'pipeline':
    case 'hvdc': {
      const pts = asset.coordinates;
      const lons = pts.map((p) => p[0]);
      const lats = pts.map((p) => p[1]);
      const mid = pts[Math.floor(pts.length / 2)];
      return {
        center: mid,
        zoom: 4.6,
        bounds: [
          [Math.min(...lons), Math.min(...lats)],
          [Math.max(...lons), Math.max(...lats)],
        ],
      };
    }
  }
}
