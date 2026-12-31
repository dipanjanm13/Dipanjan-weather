import {
  AirQualityData,
  AqiCategory,
  Language,
  LocationItem,
  TempUnit,
  WeatherAlert,
  WeatherBundle,
} from '../types/weather';

const GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const AQI_URL = 'https://air-quality-api.open-meteo.com/v1/air-quality';

export const POPULAR_CITIES: LocationItem[] = [
  {
    id: 'kolkata',
    name: 'Kolkata',
    admin1: 'West Bengal',
    country: 'India',
    latitude: 22.5726,
    longitude: 88.3639,
    timezone: 'Asia/Kolkata',
  },
  {
    id: 'dhaka',
    name: 'Dhaka',
    admin1: 'Dhaka Division',
    country: 'Bangladesh',
    latitude: 23.8103,
    longitude: 90.4125,
    timezone: 'Asia/Dhaka',
  },
  {
    id: 'delhi',
    name: 'New Delhi',
    admin1: 'Delhi',
    country: 'India',
    latitude: 28.6139,
    longitude: 77.209,
    timezone: 'Asia/Kolkata',
  },
  {
    id: 'mumbai',
    name: 'Mumbai',
    admin1: 'Maharashtra',
    country: 'India',
    latitude: 19.076,
    longitude: 72.8777,
    timezone: 'Asia/Kolkata',
  },
  {
    id: 'chattogram',
    name: 'Chattogram',
    admin1: 'Chattogram Division',
    country: 'Bangladesh',
    latitude: 22.3569,
    longitude: 91.7832,
    timezone: 'Asia/Dhaka',
  },
  {
    id: 'london',
    name: 'London',
    admin1: 'England',
    country: 'United Kingdom',
    latitude: 51.5072,
    longitude: -0.1276,
    timezone: 'Europe/London',
  },
];

export function formatTemp(tempC: number, unit: TempUnit): string {
  if (unit === 'F') {
    return `${Math.round((tempC * 9) / 5 + 32)}°F`;
  }
  return `${Math.round(tempC)}°C`;
}

export function formatTempValue(tempC: number, unit: TempUnit): number {
  return unit === 'F' ? Math.round((tempC * 9) / 5 + 32) : Math.round(tempC);
}

export function getAqiCategory(aqi: number): AqiCategory {
  if (aqi <= 50) return 'good';
  if (aqi <= 100) return 'moderate';
  if (aqi <= 150) return 'sensitive';
  if (aqi <= 200) return 'unhealthy';
  if (aqi <= 300) return 'veryUnhealthy';
  return 'hazardous';
}

export function getAqiColor(category: AqiCategory): string {
  switch (category) {
    case 'good':
      return '#10B981';
    case 'moderate':
      return '#F59E0B';
    case 'sensitive':
      return '#F97316';
    case 'unhealthy':
      return '#EF4444';
    case 'veryUnhealthy':
      return '#A855F7';
    case 'hazardous':
      return '#991B1B';
  }
}

export async function searchCities(query: string, lang: Language): Promise<LocationItem[]> {
  const clean = query.trim();
  if (clean.length < 2) return [];
  const apiLang = lang === 'hi' ? 'hi' : lang === 'bn' ? 'en' : 'en';
  const url = `${GEO_URL}?name=${encodeURIComponent(clean)}&count=12&language=${apiLang}&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Geocoding failed');
  const data = await res.json();
  if (!data?.results) return [];
  return data.results.map((r: any) => ({
    id: `${r.id ?? `${r.latitude}_${r.longitude}`}`,
    name: r.name,
    admin1: r.admin1,
    country: r.country,
    latitude: r.latitude,
    longitude: r.longitude,
    timezone: r.timezone,
  }));
}

function buildAlerts(
  tempC: number,
  weatherCode: number,
  uv: number,
  windKmh: number,
  aqi: AirQualityData | null
): WeatherAlert[] {
  const alerts: WeatherAlert[] = [];
  if (tempC >= 38) {
    alerts.push({
      id: 'heat',
      severity: 'danger',
      titleKey: 'alertHeatTitle',
      descKey: 'alertHeatDesc',
      value: `${Math.round(tempC)}°C`,
    });
  }
  if (weatherCode >= 95 || weatherCode === 65 || weatherCode === 82) {
    alerts.push({
      id: 'storm',
      severity: 'danger',
      titleKey: 'alertStormTitle',
      descKey: 'alertStormDesc',
    });
  }
  if (uv >= 8) {
    alerts.push({
      id: 'uv',
      severity: 'warning',
      titleKey: 'alertUvTitle',
      descKey: 'alertUvDesc',
      value: `UV ${uv.toFixed(1)}`,
    });
  }
  if (windKmh >= 40) {
    alerts.push({
      id: 'wind',
      severity: 'warning',
      titleKey: 'alertWindTitle',
      descKey: 'alertWindDesc',
      value: `${Math.round(windKmh)} km/h`,
    });
  }
  if (aqi && aqi.usAqi >= 151) {
    alerts.push({
      id: 'aqi',
      severity: 'danger',
      titleKey: 'alertAqiTitle',
      descKey: 'alertAqiDesc',
      value: `AQI ${aqi.usAqi}`,
    });
  }
  return alerts;
}

export function getSmartTipsKeys(bundle: WeatherBundle): string[] {
  const tips: string[] = [];
  const { current, hourly, aqi } = bundle;
  const maxRainNext6 = hourly
    .slice(0, 6)
    .reduce((acc, h) => Math.max(acc, h.precipitationProbability || 0), 0);

  if (maxRainNext6 >= 45 || (current.weatherCode >= 51 && current.weatherCode <= 82) || current.weatherCode >= 95) {
    tips.push('tipUmbrella');
  }
  if (current.uvIndex >= 6 && current.isDay) {
    tips.push('tipSunscreen');
  }
  if (current.temp >= 32) {
    tips.push('tipHydrate');
  } else if (current.temp <= 10) {
    tips.push('tipColdHeavy');
  } else if (current.temp <= 18) {
    tips.push('tipWarmJacket');
  }
  if (aqi && aqi.usAqi >= 101) {
    tips.push('tipMask');
  }
  if (current.windSpeed >= 30) {
    tips.push('tipWindy');
  }
  if (tips.length === 0) {
    tips.push('tipPleasant');
  }
  return tips.slice(0, 3);
}

export async function fetchWeatherBundle(location: LocationItem): Promise<WeatherBundle> {
  const forecastParams = new URLSearchParams({
    latitude: location.latitude.toString(),
    longitude: location.longitude.toString(),
    current:
      'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,surface_pressure,wind_speed_10m,wind_direction_10m',
    hourly:
      'temperature_2m,relative_humidity_2m,precipitation_probability,weather_code,is_day,wind_speed_10m,visibility,uv_index',
    daily:
      'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max,wind_speed_10m_max',
    timezone: 'auto',
    forecast_days: '7',
  });

  const aqiParams = new URLSearchParams({
    latitude: location.latitude.toString(),
    longitude: location.longitude.toString(),
    current: 'us_aqi,european_aqi,pm10,pm2_5,nitrogen_dioxide,ozone',
    timezone: 'auto',
  });

  const [forecastRes, aqiRes] = await Promise.allSettled([
    fetch(`${FORECAST_URL}?${forecastParams.toString()}`),
    fetch(`${AQI_URL}?${aqiParams.toString()}`),
  ]);

  if (forecastRes.status !== 'fulfilled' || !forecastRes.value.ok) {
    throw new Error('Weather fetch failed');
  }

  const f = await forecastRes.value.json();

  let aqi: AirQualityData | null = null;
  if (aqiRes.status === 'fulfilled' && aqiRes.value.ok) {
    try {
      const a = await aqiRes.value.json();
      const usAqi = Math.round(a?.current?.us_aqi ?? 0);
      aqi = {
        usAqi,
        europeanAqi: Math.round(a?.current?.european_aqi ?? 0),
        pm2_5: Math.round((a?.current?.pm2_5 ?? 0) * 10) / 10,
        pm10: Math.round((a?.current?.pm10 ?? 0) * 10) / 10,
        no2: Math.round((a?.current?.nitrogen_dioxide ?? 0) * 10) / 10,
        o3: Math.round((a?.current?.ozone ?? 0) * 10) / 10,
        category: getAqiCategory(usAqi),
      };
    } catch {
      aqi = null;
    }
  }

  // Locate current hour index in hourly array
  const currentTimePrefix = (f.current?.time ?? '').slice(0, 13);
  const hourlyTimes: string[] = f.hourly?.time ?? [];
  let startIdx = hourlyTimes.findIndex((t) => t.startsWith(currentTimePrefix));
  if (startIdx < 0) startIdx = 0;

  const hourly = hourlyTimes.slice(startIdx, startIdx + 24).map((time: string, idx: number) => {
    const i = startIdx + idx;
    return {
      time,
      temp: f.hourly.temperature_2m[i] ?? f.current.temperature_2m,
      weatherCode: f.hourly.weather_code[i] ?? 0,
      precipitationProbability: f.hourly.precipitation_probability[i] ?? 0,
      isDay: (f.hourly.is_day[i] ?? 1) === 1,
      windSpeed: f.hourly.wind_speed_10m[i] ?? 0,
      humidity: f.hourly.relative_humidity_2m[i] ?? 0,
    };
  });

  const currentVisibilityM = f.hourly?.visibility?.[startIdx] ?? 10000;
  const currentUv = f.hourly?.uv_index?.[startIdx] ?? f.daily?.uv_index_max?.[0] ?? 0;

  const daily = (f.daily?.time ?? []).map((date: string, i: number) => ({
    date,
    weatherCode: f.daily.weather_code[i] ?? 0,
    tempMax: f.daily.temperature_2m_max[i] ?? 0,
    tempMin: f.daily.temperature_2m_min[i] ?? 0,
    precipitationProbability: f.daily.precipitation_probability_max[i] ?? 0,
    sunrise: f.daily.sunrise[i] ?? `${date}T06:00`,
    sunset: f.daily.sunset[i] ?? `${date}T18:00`,
    uvIndexMax: f.daily.uv_index_max[i] ?? 0,
    windSpeedMax: f.daily.wind_speed_10m_max[i] ?? 0,
  }));

  const current = {
    temp: f.current.temperature_2m,
    feelsLike: f.current.apparent_temperature,
    humidity: Math.round(f.current.relative_humidity_2m),
    windSpeed: f.current.wind_speed_10m,
    windDirection: f.current.wind_direction_10m ?? 0,
    pressure: Math.round(f.current.surface_pressure ?? 1013),
    visibility: Math.round((currentVisibilityM / 1000) * 10) / 10,
    weatherCode: f.current.weather_code ?? 0,
    isDay: (f.current.is_day ?? 1) === 1,
    uvIndex: Math.round(currentUv * 10) / 10,
    cloudCover: Math.round(f.current.cloud_cover ?? 0),
    precipitation: f.current.precipitation ?? 0,
  };

  const alerts = buildAlerts(current.temp, current.weatherCode, current.uvIndex, current.windSpeed, aqi);

  return {
    location: {
      ...location,
      timezone: f.timezone ?? location.timezone,
    },
    fetchedAt: Date.now(),
    timezone: f.timezone ?? 'UTC',
    utcOffsetSeconds: f.utc_offset_seconds ?? 0,
    current,
    hourly,
    daily,
    aqi,
    alerts,
  };
}
