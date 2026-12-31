import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppTheme } from '../theme/themes';
import { HourlyPoint, Language, TempUnit } from '../types/weather';
import { t } from '../i18n/translations';
import { formatTempValue } from '../services/weatherApi';
import { GlassCard } from './GlassCard';
import { WeatherIcon } from './WeatherIcon';

interface HourlyChartProps {
  theme: AppTheme;
  lang: Language;
  unit: TempUnit;
  hourly: HourlyPoint[];
}

export const HourlyChart: React.FC<HourlyChartProps> = ({ theme, lang, unit, hourly }) => {
  return (
    <GlassCard theme={theme} style={styles.card} noPadding>
      <View style={styles.header}>
        <Ionicons name="time-outline" size={17} color={theme.accent} />
        <Text style={[styles.title, { color: theme.textPrimary }]}>
          {t(lang, 'hourlyForecast')}
        </Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {hourly.slice(0, 18).map((item, idx) => {
          const hourLabel = idx === 0 ? t(lang, 'now') : item.time.slice(11, 16);
          return (
            <View
              key={item.time}
              style={[
                styles.hourItem,
                idx === 0
                  ? { backgroundColor: theme.accentSoft, borderColor: theme.accent }
                  : { backgroundColor: 'transparent', borderColor: theme.glassBorder },
              ]}
            >
              <Text style={[styles.hourText, { color: theme.textSecondary }]}>
                {hourLabel}
              </Text>
              <WeatherIcon code={item.weatherCode} isDay={item.isDay} size={34} />
              <Text style={[styles.tempText, { color: theme.textPrimary }]}>
                {formatTempValue(item.temp, unit)}°
              </Text>
              <View style={styles.rainBadge}>
                <Ionicons name="water" size={10} color="#38BDF8" />
                <Text style={[styles.rainText, { color: theme.textMuted }]}>
                  {item.precipitationProbability}%
                </Text>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </GlassCard>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingBottom: 16,
    gap: 8,
  },
  hourItem: {
    width: 68,
    borderRadius: 18,
    borderWidth: 1,
    paddingVertical: 10,
    alignItems: 'center',
    gap: 5,
  },
  hourText: {
    fontSize: 12,
    fontWeight: '600',
  },
  tempText: {
    fontSize: 16,
    fontWeight: '700',
  },
  rainBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  rainText: {
    fontSize: 10,
    fontWeight: '600',
  },
});
