import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppTheme } from '../theme/themes';
import { AirQualityData, CurrentWeather, Language, TempUnit } from '../types/weather';
import { t } from '../i18n/translations';
import { formatTemp, getAqiColor } from '../services/weatherApi';
import { GlassCard } from './GlassCard';

interface MetricGridProps {
  theme: AppTheme;
  lang: Language;
  unit: TempUnit;
  current: CurrentWeather;
  aqi: AirQualityData | null;
}

const AQI_LABEL_KEY: Record<AirQualityData['category'], string> = {
  good: 'aqiGood',
  moderate: 'aqiModerate',
  sensitive: 'aqiSensitive',
  unhealthy: 'aqiUnhealthy',
  veryUnhealthy: 'aqiVeryUnhealthy',
  hazardous: 'aqiHazardous',
};

export const MetricGrid: React.FC<MetricGridProps> = ({ theme, lang, unit, current, aqi }) => {
  const cards = [
    {
      key: 'feels',
      icon: 'thermometer-outline' as const,
      label: t(lang, 'feelsLike'),
      value: formatTemp(current.feelsLike, unit),
      color: '#F97316',
    },
    {
      key: 'humidity',
      icon: 'water-outline' as const,
      label: t(lang, 'humidity'),
      value: `${current.humidity}%`,
      color: '#38BDF8',
    },
    {
      key: 'wind',
      icon: 'speedometer-outline' as const,
      label: t(lang, 'wind'),
      value: `${Math.round(current.windSpeed)} ${t(lang, 'kmh')}`,
      color: '#10B981',
    },
    {
      key: 'uv',
      icon: 'sunny-outline' as const,
      label: t(lang, 'uvIndex'),
      value: current.uvIndex.toFixed(1),
      color: '#F59E0B',
    },
    {
      key: 'pressure',
      icon: 'analytics-outline' as const,
      label: t(lang, 'pressure'),
      value: `${current.pressure} ${t(lang, 'hpa')}`,
      color: '#818CF8',
    },
    {
      key: 'visibility',
      icon: 'eye-outline' as const,
      label: t(lang, 'visibility'),
      value: `${current.visibility} ${t(lang, 'km')}`,
      color: '#2DD4BF',
    },
  ];

  const aqiColor = aqi ? getAqiColor(aqi.category) : theme.accent;

  return (
    <View style={styles.wrap}>
      {aqi && (
        <GlassCard theme={theme} style={styles.aqiCard}>
          <View style={styles.aqiHeader}>
            <View style={styles.aqiTitleRow}>
              <Ionicons name="leaf-outline" size={18} color={aqiColor} />
              <Text style={[styles.aqiTitle, { color: theme.textPrimary }]}>
                {t(lang, 'aqi')}
              </Text>
            </View>
            <View style={[styles.aqiBadge, { backgroundColor: `${aqiColor}25` }]}>
              <Text style={[styles.aqiBadgeText, { color: aqiColor }]}>
                {t(lang, AQI_LABEL_KEY[aqi.category])}
              </Text>
            </View>
          </View>
          <View style={styles.aqiBody}>
            <Text style={[styles.aqiNumber, { color: theme.textPrimary }]}>{aqi.usAqi}</Text>
            <View style={styles.aqiDetails}>
              <Text style={[styles.aqiDetailText, { color: theme.textSecondary }]}>
                {t(lang, 'pm25')}: <Text style={{ fontWeight: '700' }}>{aqi.pm2_5}</Text> µg/m³
              </Text>
              <Text style={[styles.aqiDetailText, { color: theme.textSecondary }]}>
                {t(lang, 'pm10')}: <Text style={{ fontWeight: '700' }}>{aqi.pm10}</Text> µg/m³
              </Text>
            </View>
          </View>
          <View style={[styles.aqiBarTrack, { backgroundColor: theme.glassBorder }]}>
            <View
              style={[
                styles.aqiBarFill,
                {
                  width: `${Math.min(100, (aqi.usAqi / 300) * 100)}%` as any,
                  backgroundColor: aqiColor,
                },
              ]}
            />
          </View>
        </GlassCard>
      )}

      <View style={styles.grid}>
        {cards.map((c) => (
          <View key={c.key} style={styles.gridCell}>
            <GlassCard theme={theme} style={styles.metricCard}>
              <View style={styles.metricHeader}>
                <Ionicons name={c.icon} size={17} color={c.color} />
                <Text style={[styles.metricLabel, { color: theme.textMuted }]}>{c.label}</Text>
              </View>
              <Text style={[styles.metricValue, { color: theme.textPrimary }]}>{c.value}</Text>
            </GlassCard>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 16,
    gap: 12,
  },
  aqiCard: {
    marginBottom: 2,
  },
  aqiHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  aqiTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  aqiTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  aqiBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  aqiBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  aqiBody: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    gap: 18,
  },
  aqiNumber: {
    fontSize: 38,
    fontWeight: '800',
  },
  aqiDetails: {
    gap: 4,
  },
  aqiDetailText: {
    fontSize: 13,
  },
  aqiBarTrack: {
    height: 7,
    borderRadius: 4,
    marginTop: 12,
    overflow: 'hidden',
  },
  aqiBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
  },
  gridCell: {
    width: '48.5%',
  },
  metricCard: {
    borderRadius: 20,
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  metricLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  metricValue: {
    fontSize: 20,
    fontWeight: '700',
  },
});
