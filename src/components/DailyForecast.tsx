import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { AppTheme } from '../theme/themes';
import { DailyPoint, Language, TempUnit } from '../types/weather';
import { t } from '../i18n/translations';
import { formatTempValue } from '../services/weatherApi';
import { GlassCard } from './GlassCard';
import { WeatherIcon } from './WeatherIcon';

interface DailyForecastProps {
  theme: AppTheme;
  lang: Language;
  unit: TempUnit;
  daily: DailyPoint[];
}

const WEEKDAYS: Record<Language, string[]> = {
  bn: ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  hi: ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'],
};

export const DailyForecast: React.FC<DailyForecastProps> = ({ theme, lang, unit, daily }) => {
  const minAll = Math.min(...daily.map((d) => d.tempMin));
  const maxAll = Math.max(...daily.map((d) => d.tempMax));
  const range = Math.max(1, maxAll - minAll);

  return (
    <GlassCard theme={theme} style={styles.card}>
      <View style={styles.header}>
        <Ionicons name="calendar-outline" size={17} color={theme.accent} />
        <Text style={[styles.title, { color: theme.textPrimary }]}>
          {t(lang, 'weeklyForecast')}
        </Text>
      </View>

      {daily.map((item, idx) => {
        const dt = new Date(`${item.date}T12:00:00`);
        const dayName = idx === 0 ? t(lang, 'today') : WEEKDAYS[lang][dt.getDay()];
        const leftPct = ((item.tempMin - minAll) / range) * 100;
        const widthPct = Math.max(10, ((item.tempMax - item.tempMin) / range) * 100);

        return (
          <View
            key={item.date}
            style={[
              styles.row,
              idx < daily.length - 1
                ? { borderBottomWidth: 1, borderBottomColor: theme.glassBorder }
                : undefined,
            ]}
          >
            <Text style={[styles.dayText, { color: theme.textPrimary }]}>{dayName}</Text>
            <View style={styles.iconCol}>
              <WeatherIcon code={item.weatherCode} isDay size={30} />
              <Text style={[styles.rainText, { color: '#38BDF8' }]}>
                {item.precipitationProbability}%
              </Text>
            </View>
            <Text style={[styles.minText, { color: theme.textMuted }]}>
              {formatTempValue(item.tempMin, unit)}°
            </Text>
            <View style={[styles.barTrack, { backgroundColor: theme.glassBorder }]}>
              <LinearGradient
                colors={['#38BDF8', '#FBBF24', '#F97316']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[
                  styles.barFill,
                  { left: `${leftPct}%` as any, width: `${widthPct}%` as any },
                ]}
              />
            </View>
            <Text style={[styles.maxText, { color: theme.textPrimary }]}>
              {formatTempValue(item.tempMax, unit)}°
            </Text>
          </View>
        );
      })}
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
    marginBottom: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    gap: 8,
  },
  dayText: {
    width: 48,
    fontSize: 14,
    fontWeight: '700',
  },
  iconCol: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 64,
    gap: 4,
  },
  rainText: {
    fontSize: 11,
    fontWeight: '700',
  },
  minText: {
    width: 30,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'right',
  },
  barTrack: {
    flex: 1,
    height: 7,
    borderRadius: 4,
    overflow: 'hidden',
    position: 'relative',
  },
  barFill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    borderRadius: 4,
  },
  maxText: {
    width: 30,
    fontSize: 14,
    fontWeight: '700',
  },
});
