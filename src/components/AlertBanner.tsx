import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppTheme } from '../theme/themes';
import { Language, WeatherAlert } from '../types/weather';
import { t } from '../i18n/translations';
import { GlassCard } from './GlassCard';

interface AlertBannerProps {
  theme: AppTheme;
  lang: Language;
  alerts: WeatherAlert[];
}

export const AlertBanner: React.FC<AlertBannerProps> = ({ theme, lang, alerts }) => {
  if (!alerts.length) return null;

  return (
    <View style={styles.wrap}>
      {alerts.map((alert) => {
        const accentColor =
          alert.severity === 'danger'
            ? theme.danger
            : alert.severity === 'warning'
              ? theme.warning
              : theme.accent;
        return (
          <GlassCard key={alert.id} theme={theme} style={styles.card}>
            <View style={styles.row}>
              <View style={[styles.iconCircle, { backgroundColor: `${accentColor}22` }]}>
                <Ionicons name="warning" size={18} color={accentColor} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.titleRow}>
                  <Text style={[styles.title, { color: theme.textPrimary }]}>
                    {t(lang, alert.titleKey)}
                  </Text>
                  {alert.value ? (
                    <Text style={[styles.badge, { color: accentColor }]}>{alert.value}</Text>
                  ) : null}
                </View>
                <Text style={[styles.desc, { color: theme.textSecondary }]}>
                  {t(lang, alert.descKey)}
                </Text>
              </View>
            </View>
          </GlassCard>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    gap: 10,
    marginBottom: 16,
  },
  card: {
    borderRadius: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
  },
  badge: {
    fontSize: 12,
    fontWeight: '800',
  },
  desc: {
    fontSize: 12,
    marginTop: 2,
    lineHeight: 17,
  },
});
