import type { SupportedLanguage } from "../i18n/useI18n";

export interface City {
  name: string;
  state: string;
  country: string;
  lat: number;
  lon: number;
  timezone: string;
}

export interface BirthInput {
  name: string;
  sex: "Male" | "Female" | "Other";
  place: string;
  date: string;
  time: string;
  language: SupportedLanguage;
  latitude?: number;
  longitude?: number;
  timezone?: string;
}

export interface ResolvedLocation {
  place: string;
  latitude: number;
  longitude: number;
  timezone: string;
  utcOffset: string;
}

export interface PlanetPosition {
  id: string;
  name: string;
  longitude: number;
  rashi: number;
  rashiName: string;
  degreeInSign: number;
  dms: string;
  nakshatra: number;
  nakshatraName: string;
  nakshatraLord: string;
  pada: number;
  house: number;
  isRetrograde: boolean;
  isCombust: boolean;
  dignity: string;
}

export interface PanchangaInfo {
  tithi: number;
  tithiName: string;
  paksha: string;
  yoga: number;
  yogaName: string;
  karana: number;
  karanaName: string;
  nakshatra: number;
  nakshatraName: string;
  pada: number;
  vara: string;
}

export interface KeralaPanchanga {
  kollavarsham: string;
  malayalamYear: number;
  malayalamMonth: string;
  malayalamMonthIdx: number;
  malayalamDay: number;
  weekdayIdx: number;
  dinam: string;
  dinamMalayalam: string;
  nakshatra: string;
  nakshatraIdx: number;
  pada: number;
  nakshatraStart: string;
  nakshatraEnd: string;
  tithi: string;
  paksham: string;
  yogam: string;
  karanam: string;
  gana: string;
  yoni: string;
  pakshi: string;
  devata: string;
  mrigam: string;
  gothram: string;
  bhutham: string;
  sunrise: string;
  sunset: string;
}

export interface AvakhadaInfo {
  lagnaLord: string;
  rashiLord: string;
  nakshatraLord: string;
  gana: string;
  nadi: string;
  varna: string;
  yoni: string;
  tatva: string;
  luckyStone: string;
  luckyColor: string;
  luckyNumber: number;
  luckyDay: string;
}

export interface SouthIndianCell {
  rashi: number;
  rashiName: string;
  isLagna: boolean;
  planets: string[];
}

export interface NorthIndianCell {
  house: number;
  rashi: number;
  rashiName: string;
  isLagna: boolean;
  planets: string[];
}

export interface ChartData {
  southIndian: SouthIndianCell[];
  northIndian: NorthIndianCell[];
}

export interface BhavaCusp {
  house: number;
  cuspLon: number;
  startLon: number;
  endLon: number;
  rashi: number;
  rashiName: string;
  planets: string[];
}

export interface VargaCharts {
  d1Rashi: ChartData;
  d2Hora: ChartData;
  d3Drekkana: ChartData;
  d4Chaturthamsa: ChartData;
  d7Saptamsa: ChartData;
  d9Navamsa: ChartData;
  d10Dasamsa: ChartData;
  d12Dwadasamsa: ChartData;
  d16Shodasamsa: ChartData;
  d20Vimsamsa: ChartData;
  d24Chaturvimsamsa: ChartData;
  d27Bhamsa: ChartData;
  d30Trimsamsa: ChartData;
  d40Khavedamsa: ChartData;
  d45Akshavedamsa: ChartData;
  d60Shashtiamsa: ChartData;
  moonChart: ChartData;
  bhavaChalit: ChartData;
  bhavaCusps: BhavaCusp[];
}

export interface HouseLordInfo {
  house: number;
  rashi: number;
  rashiName: string;
  lord: string;
  planets: string[];
}

export interface AshtakavargaTable {
  planet: string;
  kind: string;
  bindus: number[];
  total: number;
  contributors?: string[];
  matrix?: number[][];
}

export interface AshtakavargaResult {
  bav: AshtakavargaTable[];
  sav: AshtakavargaTable;
  trikonaBav: AshtakavargaTable[];
  trikonaSav: AshtakavargaTable;
  ekadhipatyaBav: AshtakavargaTable[];
  ekadhipatyaSav: AshtakavargaTable;
  totalViews: number;
  allTables: AshtakavargaTable[];
}

export interface DashaBalance {
  lord: string;
  years: number;
  months: number;
  days: number;
  formatted: string;
}

export interface MahadashaEffect {
  key: string;
  titleKey: string;
  summaryKey: string;
  summary: string;
  positiveThemes: string[];
  cautionThemes: string[];
  remedyKey: string;
  remedy: string;
}

export interface PratyantardashaPeriod {
  lord: string;
  start: string;
  end: string;
  isCurrent: boolean;
  beforeBirth?: boolean;
}

export interface AntardashaPeriod {
  lord: string;
  start: string;
  end: string;
  isCurrent: boolean;
  beforeBirth?: boolean;
  pratyantardashas: PratyantardashaPeriod[];
}

export interface MahadashaPeriod {
  lord: string;
  years: number;
  start: string;
  end: string;
  isCurrent: boolean;
  effect: MahadashaEffect;
  antardashas: AntardashaPeriod[];
}

export interface DashaTimeline {
  birthNakshatraLord: string;
  balanceYears: number;
  balance: DashaBalance;
  currentMahadasha: string;
  currentAntardasha: string;
  currentPratyantardasha: string;
  mahadashas: MahadashaPeriod[];
  pratyantardashas: PratyantardashaPeriod[];
}

export interface YogaDoshaItem {
  id: string;
  name: string;
  category: string;
  present: boolean;
  status: string;
  statusKey?: string;
  params?: string[];
  severity?: string;
  description: string;
  remedy?: string;
}

export interface KujaDoshaReport {
  present: boolean;
  severity: string;
  fromLagna: boolean;
  lagnaHouse: number;
  fromMoon: boolean;
  moonHouse: number;
  fromVenus: boolean;
  venusHouse: number;
  cancellations: string[];
  cancellationKeys?: string[];
  summary: string;
  remedies: string[];
}

export interface GocharaItem {
  planet: string;
  transitRashi: number;
  transitRashiName: string;
  houseFromMoon: number;
  favourable: boolean;
  status: string;
  prediction: string;
}

export interface FavourablePeriod {
  kind: string;
  planet?: string;
  house?: number;
  title: string;
  timeframe: string;
  nature: string;
  description: string;
}

export interface GocharaReport {
  referenceDate: string;
  natalMoonRashi: number;
  natalMoonRashiName: string;
  transits: GocharaItem[];
  favourablePeriods: FavourablePeriod[];
}

export interface HoroscopeResult {
  input: BirthInput;
  location: ResolvedLocation;
  localTime: string;
  utcTime: string;
  julianDay: number;
  ayanamsa: number;
  ascendant: PlanetPosition;
  moonSign: number;
  moonSignName: string;
  sunSign: number;
  sunSignName: string;
  planets: PlanetPosition[];
  panchanga: PanchangaInfo;
  keralaPanchanga: KeralaPanchanga;
  avakhada: AvakhadaInfo;
  charts: ChartData;
  vargas: VargaCharts;
  houseLords: HouseLordInfo[];
  ashtakavarga: AshtakavargaResult;
  dasha: DashaTimeline;
  yogasAndDoshas: YogaDoshaItem[];
  kujaDosha: KujaDoshaReport;
  gochara: GocharaReport;
}

export interface PoruthamInput {
  bride: BirthInput;
  groom: BirthInput;
  language: SupportedLanguage;
}

export interface PoruthamPersonSummary {
  name: string;
  date: string;
  time: string;
  place: string;
  rashi: number;
  rashiLord: string;
  nakshatra: number;
  pada: number;
  gana: string;
  yoni: string;
  rajjuGroup: string;
  d1Chart: ChartData;
}

export interface PoruthamItem {
  id: string;
  key: string;
  lifeArea: string;
  brideValue: string;
  groomValue: string;
  points: number;
  maxPoints: number;
  statusKey: "uttamam" | "madhyamam" | "unsatisfactory" | string;
}

export interface KujaComparison {
  bride: KujaDoshaReport;
  groom: KujaDoshaReport;
  verdictKey: "compatible" | "cancellable" | "mismatch" | string;
}

export interface PapaPlanetRow {
  planet: string;
  lagnaHouse: number;
  lagnaPoint: number;
  moonHouse: number;
  moonPoint: number;
  venusHouse: number;
  venusPoint: number;
  total: number;
}

export interface PapaPersonScore {
  rows: PapaPlanetRow[];
  totalScore: number;
}

export interface PapasamyamReport {
  bride: PapaPersonScore;
  groom: PapaPersonScore;
  verdictKey: "balanced" | "favourable" | "unfavourable" | string;
}

export interface DashaSandhiConflict {
  brideLord: string;
  brideDate: string;
  groomLord: string;
  groomDate: string;
  gapMonths: number;
}

export interface DashaSandhiReport {
  brideBalance: DashaBalance;
  groomBalance: DashaBalance;
  conflicts: DashaSandhiConflict[];
  statusKey: "satisfactory" | "unsatisfactory" | string;
}

export interface PoruthamSummary {
  nakshatraStatusKey: string;
  papasamyamKey: string;
  dashaSandhiKey: string;
  kujaDoshaKey: string;
  recommendationKey: "recommended" | "average" | "not_recommended" | string;
}

export interface PoruthamResult {
  systemKey: string;
  bride: PoruthamPersonSummary;
  groom: PoruthamPersonSummary;
  poruthams: PoruthamItem[];
  totalScore: number;
  maxScore: number;
  kuja: KujaComparison;
  papasamyam: PapasamyamReport;
  dashaSandhi: DashaSandhiReport;
  summary: PoruthamSummary;
}
