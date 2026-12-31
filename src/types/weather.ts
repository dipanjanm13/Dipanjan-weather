export type Language = 'bn' | 'en' | 'hi';

export type ThemeId = 'glassLight' | 'glassDark' | 'amoled' | 'aurora';

export type TempUnit = 'C' | 'F';

export type TabId = 'home' | 'compare' | 'search' | 'settings';

export interface LocationItem {
  id: string;
  name: string;
  admin1?: string;
  country?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
}

export interface CurrentWeather {
  temp: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  windDirection: number;
  pressure: number;
  visibility: number;
  weatherCode: number;
  isDay: boolean;
  uvIndex: number;
  cloudCover: number;
  precipitation: number;
}

export interface HourlyPoint {
  time: string;
  temp: number;
  weatherCode: number;
  precipitationProbability: number;
  isDay: boolean;
  windSpeed: number;
  humidity: number;
}

export interface DailyPoint {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  precipitationProbability: number;
  sunrise: string;
  sunset: string;
  uvIndexMax: number;
  windSpeedMax: number;
}

export type AqiCategory =
  | 'good'
  | 'moderate'
  | 'sensitive'
  | 'unhealthy'
  | 'veryUnhealthy'
  | 'hazardous';

export interface AirQualityData {
  usAqi: number;
  europeanAqi: number;
  pm2_5: number;
  pm10: number;
  no2: number;
  o3: number;
  category: AqiCategory;
}

export interface WeatherAlert {
  id: string;
  severity: 'info' | 'warning' | 'danger';
  titleKey: string;
  descKey: string;
  value?: string;
}

export interface WeatherBundle {
  location: LocationItem;
  fetchedAt: number;
  timezone: string;
  utcOffsetSeconds: number;
  current: CurrentWeather;
  hourly: HourlyPoint[];
  daily: DailyPoint[];
  aqi: AirQualityData | null;
  alerts: WeatherAlert[];
  isOfflineCache?: boolean;
}

export interface AppSettings {
  language: Language;
  theme: ThemeId;
  unit: TempUnit;
}

export interface ComparePair {
  primary: LocationItem | null;
  secondary: LocationItem | null;
}

export type MoonPhaseKey =
  | 'newMoon'
  | 'waxingCrescent'
  | 'firstQuarter'
  | 'waxingGibbous'
  | 'fullMoon'
  | 'waningGibbous'
  | 'lastQuarter'
  | 'waningCrescent';
