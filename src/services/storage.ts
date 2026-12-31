import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppSettings, ComparePair, LocationItem, WeatherBundle } from '../types/weather';

const KEYS = {
  SETTINGS: 'weather_app_settings_v1',
  DEFAULT_LOC: 'weather_app_default_loc_v1',
  SAVED_LOCS: 'weather_app_saved_locs_v1',
  COMPARE_PAIR: 'weather_app_compare_pair_v1',
  CACHE_PREFIX: 'weather_cache_v1_',
};

export const DEFAULT_SETTINGS: AppSettings = {
  language: 'bn',
  theme: 'glassLight',
  unit: 'C',
};

function cacheKey(loc: LocationItem): string {
  return `${KEYS.CACHE_PREFIX}${loc.latitude.toFixed(2)}_${loc.longitude.toFixed(2)}`;
}

export async function loadSettings(): Promise<AppSettings> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch {}
}

export async function loadDefaultLocation(): Promise<LocationItem | null> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.DEFAULT_LOC);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function saveDefaultLocation(loc: LocationItem): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.DEFAULT_LOC, JSON.stringify(loc));
  } catch {}
}

export async function loadSavedLocations(): Promise<LocationItem[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.SAVED_LOCS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveSavedLocations(locs: LocationItem[]): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.SAVED_LOCS, JSON.stringify(locs));
  } catch {}
}

export async function loadComparePair(): Promise<ComparePair> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.COMPARE_PAIR);
    return raw ? JSON.parse(raw) : { primary: null, secondary: null };
  } catch {
    return { primary: null, secondary: null };
  }
}

export async function saveComparePair(pair: ComparePair): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.COMPARE_PAIR, JSON.stringify(pair));
  } catch {}
}

export async function cacheWeatherBundle(bundle: WeatherBundle): Promise<void> {
  try {
    await AsyncStorage.setItem(cacheKey(bundle.location), JSON.stringify(bundle));
  } catch {}
}

export async function loadCachedWeatherBundle(loc: LocationItem): Promise<WeatherBundle | null> {
  try {
    const raw = await AsyncStorage.getItem(cacheKey(loc));
    if (!raw) return null;
    const parsed: WeatherBundle = JSON.parse(raw);
    return { ...parsed, isOfflineCache: true };
  } catch {
    return null;
  }
}

export async function countCachedLocations(): Promise<number> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    return keys.filter((k) => k.startsWith(KEYS.CACHE_PREFIX)).length;
  } catch {
    return 0;
  }
}

export async function clearWeatherCache(): Promise<void> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const targets = keys.filter((k) => k.startsWith(KEYS.CACHE_PREFIX));
    if (targets.length > 0) {
      await AsyncStorage.multiRemove(targets);
    }
  } catch {}
}
