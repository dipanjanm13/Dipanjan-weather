import React from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppTheme } from '../theme/themes';
import { Language, LocationItem, TempUnit, WeatherBundle } from '../types/weather';
import { getWeatherConditionKey, t } from '../i18n/translations';
import { formatTemp, formatTempValue, getSmartTipsKeys } from '../services/weatherApi';
import { GlassCard } from '../components/GlassCard';
import { WeatherIcon } from '../components/WeatherIcon';
import { AlertBanner } from '../components/AlertBanner';
import { HourlyChart } from '../components/HourlyChart';
import { SunMoonTracker } from '../components/SunMoonTracker';
import { MetricGrid } from '../components/MetricGrid';
import { DailyForecast } from '../components/DailyForecast';

interface HomeScreenProps {
  theme: AppTheme;
  lang: Language;
  unit: TempUnit;
  bundle: WeatherBundle | null;
  activeLocation: LocationItem;
  defaultLocation: LocationItem | null;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onSetDefault: (loc: LocationItem) => void;
  onCycleLanguage: () => void;
  onOpenSearch: () => void;
}

function formatUpdatedTime(ts: number): string {
  const d = new Date(ts);
  const h = d.getHours();
  const m = d.getMinutes();
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const mm = m < 10 ? `0${m}` : `${m}`;
  return `${h12}:${mm} ${ampm}`;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  theme,
  lang,
  unit,
  bundle,
  activeLocation,
  defaultLocation,
  loading,
  error,
  onRefresh,
  onSetDefault,
  onCycleLanguage,
  onOpenSearch,
}) => {
  const isDefault =
    defaultLocation !== null &&
    Math.abs(defaultLocation.latitude - activeLocation.latitude) < 0.01 &&
    Math.abs(defaultLocation.longitude - activeLocation.longitude) < 0.01;

  const langBadge = lang === 'bn' ? 'বাংলা' : lang === 'hi' ? 'हिन्दी' : 'EN';

  if (loading && !bundle) {
    return (
      <View style={styles.centerState}>
        <ActivityIndicator size="large" color={theme.accent} />
        <Text style={[styles.loadingText, { color: theme.textPrimary }]}>
          {t(lang, 'loading')}
        </Text>
      </View>
    );
  }

  if (!bundle && error) {
    return (
      <View style={styles.centerState}>
        <GlassCard theme={theme} style={styles.errorCard}>
          <Ionicons name="cloud-offline-outline" size={44} color={theme.textMuted} />
          <Text style={[styles.errorTitle, { color: theme.textPrimary }]}>
            {t(lang, 'offlineNote')}
          </Text>
          <TouchableOpacity
            onPress={onRefresh}
            style={[styles.retryBtn, { backgroundColor: theme.accent }]}
          >
            <Text style={styles.retryText}>{t(lang, 'retry')}</Text>
          </TouchableOpacity>
        </GlassCard>
      </View>
    );
  }

  if (!bundle) return null;

  const today = bundle.daily[0];
  const tips = getSmartTipsKeys(bundle);

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={onRefresh} tintColor={theme.accent} />
      }
    >
      {/* Top Location & Quick Actions Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.locBtn} onPress={onOpenSearch} activeOpacity={0.75}>
          <Ionicons name="location" size={20} color={theme.accent} />
          <View style={{ flexShrink: 1 }}>
            <Text style={[styles.locName, { color: theme.textPrimary }]} numberOfLines={1}>
              {bundle.location.name}
            </Text>
            <Text style={[styles.locSub, { color: theme.textMuted }]} numberOfLines={1}>
              {[bundle.location.admin1, bundle.location.country].filter(Boolean).join(', ')}
            </Text>
          </View>
          <Ionicons name="chevron-down" size={16} color={theme.textMuted} />
        </TouchableOpacity>

        <View style={styles.topActions}>
          <TouchableOpacity
            onPress={onCycleLanguage}
            style={[
              styles.iconPill,
              { backgroundColor: theme.glassBgStrong, borderColor: theme.glassBorder },
            ]}
          >
            <Text style={[styles.langText, { color: theme.textPrimary }]}>{langBadge}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={onRefresh}
            style={[
              styles.iconCircle,
              { backgroundColor: theme.glassBgStrong, borderColor: theme.glassBorder },
            ]}
          >
            <Ionicons name="refresh" size={18} color={theme.textPrimary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Default Home Location Status / Action Pill */}
      <View style={styles.statusRow}>
        <TouchableOpacity
          onPress={() => onSetDefault(bundle.location)}
          style={[
            styles.defaultPill,
            {
              backgroundColor: isDefault ? theme.accentSoft : theme.glassBg,
              borderColor: isDefault ? theme.accent : theme.glassBorder,
            },
          ]}
        >
          <Ionicons
            name={isDefault ? 'home' : 'home-outline'}
            size={13}
            color={isDefault ? theme.accent : theme.textSecondary}
          />
          <Text
            style={[
              styles.defaultPillText,
              { color: isDefault ? theme.accent : theme.textSecondary },
            ]}
          >
            {isDefault ? t(lang, 'isDefault') : t(lang, 'setAsDefault')}
          </Text>
        </TouchableOpacity>

        <Text style={[styles.updatedText, { color: theme.textMuted }]}>
          {t(lang, 'lastUpdated')}: {formatUpdatedTime(bundle.fetchedAt)}
        </Text>
      </View>

      {/* Offline Mode Banner */}
      {bundle.isOfflineCache && (
        <View
          style={[
            styles.offlineBanner,
            { backgroundColor: `${theme.warning}22`, borderColor: theme.warning },
          ]}
        >
          <Ionicons name="cloud-offline-outline" size={16} color={theme.warning} />
          <Text style={[styles.offlineText, { color: theme.textPrimary }]}>
            {t(lang, 'offlineBanner')}
          </Text>
        </View>
      )}

      {/* Hero Glass Temperature Card */}
      <GlassCard theme={theme} strong intensity={34} style={styles.heroCard}>
        <View style={styles.heroRow}>
          <View style={styles.heroLeft}>
            <Text style={[styles.heroTemp, { color: theme.textPrimary }]}>
              {formatTempValue(bundle.current.temp, unit)}°
            </Text>
            <Text style={[styles.heroUnit, { color: theme.textSecondary }]}>
              {unit === 'C' ? 'C' : 'F'}
            </Text>
          </View>
          <WeatherIcon code={bundle.current.weatherCode} isDay={bundle.current.isDay} size={86} />
        </View>

        <Text style={[styles.heroCondition, { color: theme.textPrimary }]}>
          {t(lang, getWeatherConditionKey(bundle.current.weatherCode))}
        </Text>

        <View style={styles.heroMetaRow}>
          <View style={[styles.heroChip, { backgroundColor: theme.accentSoft }]}>
            <Ionicons name="thermometer-outline" size={13} color={theme.accent} />
            <Text style={[styles.heroChipText, { color: theme.textPrimary }]}>
              {t(lang, 'feelsLike')} {formatTemp(bundle.current.feelsLike, unit)}
            </Text>
          </View>
          {today && (
            <View style={[styles.heroChip, { backgroundColor: theme.glassBg }]}>
              <Text style={[styles.heroChipText, { color: theme.textSecondary }]}>
                ↑ {formatTempValue(today.tempMax, unit)}°  ↓ {formatTempValue(today.tempMin, unit)}°
              </Text>
            </View>
          )}
        </View>
      </GlassCard>

      {/* Severe Weather / AQI Alerts */}
      <AlertBanner theme={theme} lang={lang} alerts={bundle.alerts} />

      {/* Smart Clothing & Safety Tips */}
      <GlassCard theme={theme} style={styles.tipsCard}>
        <View style={styles.tipsHeader}>
          <Ionicons name="sparkles" size={17} color={theme.accent} />
          <Text style={[styles.tipsTitle, { color: theme.textPrimary }]}>
            {t(lang, 'smartAdviceTitle')}
          </Text>
        </View>
        {tips.map((tipKey) => (
          <View key={tipKey} style={styles.tipItem}>
            <View style={[styles.tipDot, { backgroundColor: theme.accent }]} />
            <Text style={[styles.tipText, { color: theme.textSecondary }]}>{t(lang, tipKey)}</Text>
          </View>
        ))}
      </GlassCard>

      {/* Hourly Forecast */}
      <HourlyChart theme={theme} lang={lang} unit={unit} hourly={bundle.hourly} />

      {/* SIGNATURE FEATURE: Sun & Moon Position Tracker with Human Figure Animation */}
      {today && (
        <SunMoonTracker
          theme={theme}
          lang={lang}
          sunriseIso={today.sunrise}
          sunsetIso={today.sunset}
          utcOffsetSeconds={bundle.utcOffsetSeconds}
        />
      )}

      {/* AQI + Detailed Weather Metrics Grid */}
      <MetricGrid
        theme={theme}
        lang={lang}
        unit={unit}
        current={bundle.current}
        aqi={bundle.aqi}
      />

      {/* 7-Day Forecast */}
      <DailyForecast theme={theme} lang={lang} unit={unit} daily={bundle.daily} />

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 100,
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
    fontWeight: '600',
  },
  errorCard: {
    alignItems: 'center',
    width: '100%',
    maxWidth: 320,
    gap: 12,
  },
  errorTitle: {
    fontSize: 15,
    textAlign: 'center',
    fontWeight: '600',
  },
  retryBtn: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 16,
  },
  retryText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  locBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  locName: {
    fontSize: 20,
    fontWeight: '800',
  },
  locSub: {
    fontSize: 11,
    fontWeight: '500',
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconPill: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
  },
  langText: {
    fontSize: 12,
    fontWeight: '700',
  },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  defaultPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
  },
  defaultPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  updatedText: {
    fontSize: 11,
    fontWeight: '500',
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
  },
  offlineText: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  heroCard: {
    marginBottom: 16,
  },
  heroRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  heroTemp: {
    fontSize: 66,
    fontWeight: '800',
    lineHeight: 74,
  },
  heroUnit: {
    fontSize: 22,
    fontWeight: '700',
    marginTop: 12,
    marginLeft: -4,
  },
  heroCondition: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 4,
  },
  heroMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  heroChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  heroChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  tipsCard: {
    marginBottom: 16,
  },
  tipsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 3,
  },
  tipDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  tipText: {
    fontSize: 13,
    lineHeight: 19,
    flex: 1,
  },
  bottomSpacer: {
    height: 20,
  },
});
