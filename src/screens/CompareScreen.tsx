import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppTheme } from '../theme/themes';
import {
  ComparePair,
  Language,
  LocationItem,
  TempUnit,
  WeatherBundle,
} from '../types/weather';
import { getWeatherConditionKey, t } from '../i18n/translations';
import {
  fetchWeatherBundle,
  formatTemp,
  formatTempValue,
  POPULAR_CITIES,
  searchCities,
} from '../services/weatherApi';
import {
  cacheWeatherBundle,
  loadCachedWeatherBundle,
} from '../services/storage';
import { formatMinutes12h, parseLocalIsoMinutes } from '../services/astronomy';
import { GlassCard } from '../components/GlassCard';
import { WeatherIcon } from '../components/WeatherIcon';

interface CompareScreenProps {
  theme: AppTheme;
  lang: Language;
  unit: TempUnit;
  comparePair: ComparePair;
  savedLocations: LocationItem[];
  defaultLocation: LocationItem | null;
  onUpdatePair: (pair: ComparePair) => void;
}

export const CompareScreen: React.FC<CompareScreenProps> = ({
  theme,
  lang,
  unit,
  comparePair,
  savedLocations,
  defaultLocation,
  onUpdatePair,
}) => {
  const [bundleA, setBundleA] = useState<WeatherBundle | null>(null);
  const [bundleB, setBundleB] = useState<WeatherBundle | null>(null);
  const [loadingA, setLoadingA] = useState(false);
  const [loadingB, setLoadingB] = useState(false);
  const [pickingSlot, setPickingSlot] = useState<'primary' | 'secondary' | null>(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<LocationItem[]>([]);
  const [searching, setSearching] = useState(false);

  const primaryLoc = comparePair.primary ?? defaultLocation ?? POPULAR_CITIES[0];
  const secondaryLoc = comparePair.secondary ?? POPULAR_CITIES[1];

  const loadSlot = async (
    loc: LocationItem,
    setter: (b: WeatherBundle | null) => void,
    loader: (v: boolean) => void
  ) => {
    loader(true);
    try {
      const data = await fetchWeatherBundle(loc);
      setter(data);
      cacheWeatherBundle(data);
    } catch {
      const cached = await loadCachedWeatherBundle(loc);
      if (cached) setter(cached);
    } finally {
      loader(false);
    }
  };

  useEffect(() => {
    loadSlot(primaryLoc, setBundleA, setLoadingA);
  }, [primaryLoc.latitude, primaryLoc.longitude]);

  useEffect(() => {
    loadSlot(secondaryLoc, setBundleB, setLoadingB);
  }, [secondaryLoc.latitude, secondaryLoc.longitude]);

  useEffect(() => {
    if (!pickingSlot || query.trim().length < 2) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await searchCities(query, lang);
        setResults(res);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [query, pickingSlot, lang]);

  const handleSelectCity = (loc: LocationItem) => {
    if (pickingSlot === 'primary') {
      onUpdatePair({ primary: loc, secondary: secondaryLoc });
    } else if (pickingSlot === 'secondary') {
      onUpdatePair({ primary: primaryLoc, secondary: loc });
    }
    setPickingSlot(null);
    setQuery('');
    setResults([]);
  };

  const handleSwap = () => {
    onUpdatePair({ primary: secondaryLoc, secondary: primaryLoc });
  };

  const diffC =
    bundleA && bundleB ? Math.round(bundleA.current.temp - bundleB.current.temp) : null;
  const diffVal =
    diffC !== null ? (unit === 'F' ? Math.round((diffC * 9) / 5) : diffC) : null;

  const comparisonRows =
    bundleA && bundleB
      ? [
          {
            label: t(lang, 'feelsLike'),
            a: formatTemp(bundleA.current.feelsLike, unit),
            b: formatTemp(bundleB.current.feelsLike, unit),
          },
          {
            label: t(lang, 'humidity'),
            a: `${bundleA.current.humidity}%`,
            b: `${bundleB.current.humidity}%`,
          },
          {
            label: t(lang, 'wind'),
            a: `${Math.round(bundleA.current.windSpeed)} ${t(lang, 'kmh')}`,
            b: `${Math.round(bundleB.current.windSpeed)} ${t(lang, 'kmh')}`,
          },
          {
            label: t(lang, 'uvIndex'),
            a: bundleA.current.uvIndex.toFixed(1),
            b: bundleB.current.uvIndex.toFixed(1),
          },
          {
            label: t(lang, 'rainChance'),
            a: `${bundleA.daily[0]?.precipitationProbability ?? 0}%`,
            b: `${bundleB.daily[0]?.precipitationProbability ?? 0}%`,
          },
          {
            label: t(lang, 'aqi'),
            a: bundleA.aqi ? `${bundleA.aqi.usAqi}` : '—',
            b: bundleB.aqi ? `${bundleB.aqi.usAqi}` : '—',
          },
          {
            label: t(lang, 'sunrise'),
            a: bundleA.daily[0]
              ? formatMinutes12h(parseLocalIsoMinutes(bundleA.daily[0].sunrise))
              : '—',
            b: bundleB.daily[0]
              ? formatMinutes12h(parseLocalIsoMinutes(bundleB.daily[0].sunrise))
              : '—',
          },
          {
            label: t(lang, 'sunset'),
            a: bundleA.daily[0]
              ? formatMinutes12h(parseLocalIsoMinutes(bundleA.daily[0].sunset))
              : '—',
            b: bundleB.daily[0]
              ? formatMinutes12h(parseLocalIsoMinutes(bundleB.daily[0].sunset))
              : '—',
          },
        ]
      : [];

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
    >
      <Text style={[styles.pageTitle, { color: theme.textPrimary }]}>
        {t(lang, 'compareTitle')}
      </Text>
      <Text style={[styles.pageSub, { color: theme.textMuted }]}>
        {t(lang, 'compareSubtitle')}
      </Text>

      {/* Two City Selector Glass Cards + Swap */}
      <View style={styles.cardsRow}>
        <TouchableOpacity
          style={{ flex: 1 }}
          onPress={() => setPickingSlot('primary')}
          activeOpacity={0.8}
        >
          <GlassCard theme={theme} strong style={styles.cityCard}>
            <Text style={[styles.slotLabel, { color: theme.accent }]}>
              {t(lang, 'locationA')}
            </Text>
            <Text style={[styles.cityName, { color: theme.textPrimary }]} numberOfLines={1}>
              {primaryLoc.name}
            </Text>
            {loadingA ? (
              <ActivityIndicator size="small" color={theme.accent} style={{ marginVertical: 14 }} />
            ) : bundleA ? (
              <>
                <WeatherIcon
                  code={bundleA.current.weatherCode}
                  isDay={bundleA.current.isDay}
                  size={48}
                />
                <Text style={[styles.cityTemp, { color: theme.textPrimary }]}>
                  {formatTempValue(bundleA.current.temp, unit)}°{unit}
                </Text>
                <Text style={[styles.cityCond, { color: theme.textSecondary }]} numberOfLines={1}>
                  {t(lang, getWeatherConditionKey(bundleA.current.weatherCode))}
                </Text>
              </>
            ) : null}
            <Text style={[styles.tapChange, { color: theme.textMuted }]}>
              {t(lang, 'changeLocation')} ▾
            </Text>
          </GlassCard>
        </TouchableOpacity>

        <TouchableOpacity
          style={{ flex: 1 }}
          onPress={() => setPickingSlot('secondary')}
          activeOpacity={0.8}
        >
          <GlassCard theme={theme} strong style={styles.cityCard}>
            <Text style={[styles.slotLabel, { color: theme.warning }]}>
              {t(lang, 'locationB')}
            </Text>
            <Text style={[styles.cityName, { color: theme.textPrimary }]} numberOfLines={1}>
              {secondaryLoc.name}
            </Text>
            {loadingB ? (
              <ActivityIndicator size="small" color={theme.accent} style={{ marginVertical: 14 }} />
            ) : bundleB ? (
              <>
                <WeatherIcon
                  code={bundleB.current.weatherCode}
                  isDay={bundleB.current.isDay}
                  size={48}
                />
                <Text style={[styles.cityTemp, { color: theme.textPrimary }]}>
                  {formatTempValue(bundleB.current.temp, unit)}°{unit}
                </Text>
                <Text style={[styles.cityCond, { color: theme.textSecondary }]} numberOfLines={1}>
                  {t(lang, getWeatherConditionKey(bundleB.current.weatherCode))}
                </Text>
              </>
            ) : null}
            <Text style={[styles.tapChange, { color: theme.textMuted }]}>
              {t(lang, 'changeLocation')} ▾
            </Text>
          </GlassCard>
        </TouchableOpacity>
      </View>

      {/* Swap + Delta Pill */}
      <View style={styles.middleBar}>
        <TouchableOpacity
          onPress={handleSwap}
          style={[
            styles.swapBtn,
            { backgroundColor: theme.glassBgStrong, borderColor: theme.glassBorder },
          ]}
        >
          <Ionicons name="swap-horizontal" size={18} color={theme.accent} />
          <Text style={[styles.swapText, { color: theme.textPrimary }]}>
            {t(lang, 'swapLocations')}
          </Text>
        </TouchableOpacity>

        {diffVal !== null && (
          <View style={[styles.diffPill, { backgroundColor: theme.accentSoft }]}>
            <Text style={[styles.diffText, { color: theme.accent }]}>
              {diffVal === 0
                ? t(lang, 'sameTemp')
                : `${primaryLoc.name} ${Math.abs(diffVal)}°${unit} ${
                    diffVal > 0 ? t(lang, 'warmerBy') : t(lang, 'coolerBy')
                  }`}
            </Text>
          </View>
        )}
      </View>

      {/* Side-by-Side Table */}
      {comparisonRows.length > 0 && (
        <GlassCard theme={theme} style={styles.tableCard}>
          <View
            style={[
              styles.tableHeader,
              { borderBottomColor: theme.glassBorder },
            ]}
          >
            <Text style={[styles.tableHeadLabel, { color: theme.textMuted, flex: 1.2 }]}>
              {t(lang, 'metricLabel')}
            </Text>
            <Text
              style={[styles.tableHeadCity, { color: theme.accent, flex: 1 }]}
              numberOfLines={1}
            >
              {primaryLoc.name}
            </Text>
            <Text
              style={[styles.tableHeadCity, { color: theme.warning, flex: 1 }]}
              numberOfLines={1}
            >
              {secondaryLoc.name}
            </Text>
          </View>
          {comparisonRows.map((r, i) => (
            <View
              key={r.label}
              style={[
                styles.tableRow,
                i < comparisonRows.length - 1
                  ? { borderBottomWidth: 1, borderBottomColor: theme.glassBorder }
                  : undefined,
              ]}
            >
              <Text style={[styles.rowLabel, { color: theme.textSecondary, flex: 1.2 }]}>
                {r.label}
              </Text>
              <Text style={[styles.rowVal, { color: theme.textPrimary, flex: 1 }]}>{r.a}</Text>
              <Text style={[styles.rowVal, { color: theme.textPrimary, flex: 1 }]}>{r.b}</Text>
            </View>
          ))}
        </GlassCard>
      )}

      {/* Picker Modal */}
      <Modal
        visible={pickingSlot !== null}
        animationType="slide"
        transparent
        onRequestClose={() => setPickingSlot(null)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalSheet,
              {
                backgroundColor: theme.isDark ? '#111C33' : '#F4F8FF',
                borderColor: theme.glassBorder,
              },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>
                {t(lang, 'selectCity')}
              </Text>
              <TouchableOpacity onPress={() => setPickingSlot(null)}>
                <Ionicons name="close" size={24} color={theme.textPrimary} />
              </TouchableOpacity>
            </View>

            <View
              style={[
                styles.modalInputWrap,
                { backgroundColor: theme.glassBgStrong, borderColor: theme.glassBorder },
              ]}
            >
              <Ionicons name="search" size={18} color={theme.textMuted} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder={t(lang, 'searchCityToCompare')}
                placeholderTextColor={theme.textMuted}
                style={[styles.modalInput, { color: theme.textPrimary }]}
                autoFocus
              />
            </View>

            {searching && (
              <ActivityIndicator size="small" color={theme.accent} style={{ marginVertical: 10 }} />
            )}

            <ScrollView style={{ maxHeight: 360 }}>
              {(results.length > 0
                ? results
                : [...savedLocations, ...POPULAR_CITIES]
              ).map((city, idx) => (
                <TouchableOpacity
                  key={`${city.id}_${idx}`}
                  onPress={() => handleSelectCity(city)}
                  style={[styles.modalItem, { borderBottomColor: theme.glassBorder }]}
                >
                  <Ionicons name="location-outline" size={18} color={theme.accent} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.modalCityName, { color: theme.textPrimary }]}>
                      {city.name}
                    </Text>
                    <Text style={[styles.modalCitySub, { color: theme.textMuted }]}>
                      {[city.admin1, city.country].filter(Boolean).join(', ')}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 120,
  },
  pageTitle: {
    fontSize: 26,
    fontWeight: '800',
  },
  pageSub: {
    fontSize: 13,
    marginTop: 2,
    marginBottom: 14,
  },
  cardsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  cityCard: {
    alignItems: 'center',
    borderRadius: 22,
  },
  slotLabel: {
    fontSize: 11,
    fontWeight: '800',
    marginBottom: 2,
  },
  cityName: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 6,
  },
  cityTemp: {
    fontSize: 28,
    fontWeight: '800',
    marginTop: 2,
  },
  cityCond: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  tapChange: {
    fontSize: 11,
    marginTop: 8,
    fontWeight: '600',
  },
  middleBar: {
    marginVertical: 14,
    gap: 10,
    alignItems: 'center',
  },
  swapBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
  },
  swapText: {
    fontSize: 13,
    fontWeight: '700',
  },
  diffPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
  },
  diffText: {
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
  },
  tableCard: {
    marginBottom: 16,
  },
  tableHeader: {
    flexDirection: 'row',
    paddingBottom: 10,
    marginBottom: 4,
    borderBottomWidth: 1,
  },
  tableHeadLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  tableHeadCity: {
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 11,
    alignItems: 'center',
  },
  rowLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  rowVal: {
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 18,
    borderWidth: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  modalInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 10,
  },
  modalInput: {
    flex: 1,
    fontSize: 15,
  },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  modalCityName: {
    fontSize: 15,
    fontWeight: '700',
  },
  modalCitySub: {
    fontSize: 12,
    marginTop: 1,
  },
});
