import React, { useCallback, useEffect, useState } from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  AppSettings,
  ComparePair,
  Language,
  LocationItem,
  TabId,
  WeatherBundle,
} from './src/types/weather';
import { THEMES } from './src/theme/themes';
import { t } from './src/i18n/translations';
import { fetchWeatherBundle, POPULAR_CITIES } from './src/services/weatherApi';
import {
  cacheWeatherBundle,
  DEFAULT_SETTINGS,
  loadCachedWeatherBundle,
  loadComparePair,
  loadDefaultLocation,
  loadSavedLocations,
  loadSettings,
  saveComparePair,
  saveDefaultLocation,
  saveSavedLocations,
  saveSettings,
} from './src/services/storage';
import { HomeScreen } from './src/screens/HomeScreen';
import { CompareScreen } from './src/screens/CompareScreen';
import { SearchScreen } from './src/screens/SearchScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';

function WeatherAppRoot() {
  const [ready, setReady] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [defaultLocation, setDefaultLocation] = useState<LocationItem | null>(null);
  const [activeLocation, setActiveLocation] = useState<LocationItem>(POPULAR_CITIES[0]);
  const [savedLocations, setSavedLocations] = useState<LocationItem[]>([]);
  const [comparePair, setComparePair] = useState<ComparePair>({
    primary: POPULAR_CITIES[0],
    secondary: POPULAR_CITIES[1],
  });
  const [bundle, setBundle] = useState<WeatherBundle | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Hydrate persistent state from AsyncStorage on launch
  useEffect(() => {
    (async () => {
      const [s, defLoc, saved, pair] = await Promise.all([
        loadSettings(),
        loadDefaultLocation(),
        loadSavedLocations(),
        loadComparePair(),
      ]);
      setSettings(s);
      setSavedLocations(saved);
      if (defLoc) {
        setDefaultLocation(defLoc);
        setActiveLocation(defLoc);
      }
      setComparePair({
        primary: pair.primary ?? defLoc ?? POPULAR_CITIES[0],
        secondary: pair.secondary ?? POPULAR_CITIES[1],
      });
      setReady(true);
    })();
  }, []);

  const loadWeatherFor = useCallback(async (loc: LocationItem) => {
    setLoading(true);
    setError(null);
    // Show cached immediately if available for crisp instant offline-first UX
    const cached = await loadCachedWeatherBundle(loc);
    if (cached) {
      setBundle(cached);
    }
    try {
      const fresh = await fetchWeatherBundle(loc);
      setBundle(fresh);
      await cacheWeatherBundle(fresh);
    } catch {
      if (!cached) {
        setError('offline');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    loadWeatherFor(activeLocation);
  }, [ready, activeLocation.latitude, activeLocation.longitude]);

  const handleUpdateSettings = (partial: Partial<AppSettings>) => {
    const next = { ...settings, ...partial };
    setSettings(next);
    saveSettings(next);
  };

  const handleCycleLanguage = () => {
    const order: Language[] = ['bn', 'en', 'hi'];
    const idx = order.indexOf(settings.language);
    handleUpdateSettings({ language: order[(idx + 1) % order.length] });
  };

  const handleSetDefault = (loc: LocationItem) => {
    setDefaultLocation(loc);
    saveDefaultLocation(loc);
    // Ensure saved list includes it too
    setSavedLocations((prev) => {
      const exists = prev.some(
        (p) =>
          Math.abs(p.latitude - loc.latitude) < 0.01 &&
          Math.abs(p.longitude - loc.longitude) < 0.01
      );
      if (exists) return prev;
      const next = [loc, ...prev];
      saveSavedLocations(next);
      return next;
    });
    // Also update Compare primary to default if unchanged
    setComparePair((prev) => {
      const next = { ...prev, primary: loc };
      saveComparePair(next);
      return next;
    });
  };

  const handleToggleSave = (loc: LocationItem) => {
    setSavedLocations((prev) => {
      const exists = prev.some(
        (p) =>
          Math.abs(p.latitude - loc.latitude) < 0.01 &&
          Math.abs(p.longitude - loc.longitude) < 0.01
      );
      const next = exists
        ? prev.filter(
            (p) =>
              !(
                Math.abs(p.latitude - loc.latitude) < 0.01 &&
                Math.abs(p.longitude - loc.longitude) < 0.01
              )
          )
        : [loc, ...prev];
      saveSavedLocations(next);
      return next;
    });
  };

  const handleSelectLocation = (loc: LocationItem) => {
    setActiveLocation(loc);
    setActiveTab('home');
  };

  const handleUpdatePair = (pair: ComparePair) => {
    setComparePair(pair);
    saveComparePair(pair);
  };

  const theme = THEMES[settings.theme];
  const isDay = bundle?.current.isDay ?? true;
  const bgColors = isDay ? theme.bgGradient : theme.bgGradientNight;

  const tabs: { id: TabId; icon: keyof typeof Ionicons.glyphMap; labelKey: string }[] = [
    { id: 'home', icon: 'partly-sunny', labelKey: 'tabHome' },
    { id: 'compare', icon: 'git-compare', labelKey: 'tabCompare' },
    { id: 'search', icon: 'search', labelKey: 'tabSearch' },
    { id: 'settings', icon: 'settings', labelKey: 'tabSettings' },
  ];

  return (
    <LinearGradient colors={bgColors} style={styles.container}>
      <StatusBar style={theme.isDark || !isDay ? 'light' : 'dark'} />
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <View style={styles.screenArea}>
          {activeTab === 'home' && (
            <HomeScreen
              theme={theme}
              lang={settings.language}
              unit={settings.unit}
              bundle={bundle}
              activeLocation={activeLocation}
              defaultLocation={defaultLocation}
              loading={loading}
              error={error}
              onRefresh={() => loadWeatherFor(activeLocation)}
              onSetDefault={handleSetDefault}
              onCycleLanguage={handleCycleLanguage}
              onOpenSearch={() => setActiveTab('search')}
            />
          )}
          {activeTab === 'compare' && (
            <CompareScreen
              theme={theme}
              lang={settings.language}
              unit={settings.unit}
              comparePair={comparePair}
              savedLocations={savedLocations}
              defaultLocation={defaultLocation}
              onUpdatePair={handleUpdatePair}
            />
          )}
          {activeTab === 'search' && (
            <SearchScreen
              theme={theme}
              lang={settings.language}
              defaultLocation={defaultLocation}
              savedLocations={savedLocations}
              onSelectLocation={handleSelectLocation}
              onSetDefault={handleSetDefault}
              onToggleSave={handleToggleSave}
            />
          )}
          {activeTab === 'settings' && (
            <SettingsScreen
              theme={theme}
              settings={settings}
              defaultLocation={defaultLocation}
              onUpdateSettings={handleUpdateSettings}
              onOpenSearch={() => setActiveTab('search')}
            />
          )}
        </View>

        {/* Floating ColorOS-Style Glass Bottom Navigation Bar */}
        <View style={styles.tabBarOuter}>
          <View
            style={[
              styles.tabBar,
              {
                backgroundColor: theme.tabBarBg,
                borderColor: theme.tabBarBorder,
                shadowColor: theme.shadowColor,
              },
              Platform.OS === 'web'
                ? ({
                    backdropFilter: 'blur(22px) saturate(170%)',
                    WebkitBackdropFilter: 'blur(22px) saturate(170%)',
                  } as any)
                : undefined,
            ]}
          >
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <TouchableOpacity
                  key={tab.id}
                  onPress={() => setActiveTab(tab.id)}
                  style={[
                    styles.tabItem,
                    active ? { backgroundColor: theme.accentSoft } : undefined,
                  ]}
                  activeOpacity={0.75}
                >
                  <Ionicons
                    name={active ? tab.icon : (`${tab.icon}-outline` as any)}
                    size={21}
                    color={active ? theme.accent : theme.textMuted}
                  />
                  <Text
                    style={[
                      styles.tabLabel,
                      { color: active ? theme.accent : theme.textMuted },
                    ]}
                    numberOfLines={1}
                  >
                    {t(settings.language, tab.labelKey)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <WeatherAppRoot />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  screenArea: {
    flex: 1,
    maxWidth: 680,
    width: '100%',
    alignSelf: 'center',
  },
  tabBarOuter: {
    position: 'absolute',
    bottom: 14,
    left: 14,
    right: 14,
    alignItems: 'center',
  },
  tabBar: {
    flexDirection: 'row',
    width: '100%',
    maxWidth: 520,
    borderRadius: 28,
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 6,
    justifyContent: 'space-between',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 22,
    elevation: 10,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    borderRadius: 22,
    gap: 2,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '700',
  },
});
