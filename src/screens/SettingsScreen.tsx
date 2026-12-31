import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { AppTheme, THEME_ORDER, THEMES } from '../theme/themes';
import { AppSettings, Language, LocationItem, ThemeId } from '../types/weather';
import { t } from '../i18n/translations';
import { clearWeatherCache, countCachedLocations } from '../services/storage';
import { GlassCard } from '../components/GlassCard';

interface SettingsScreenProps {
  theme: AppTheme;
  settings: AppSettings;
  defaultLocation: LocationItem | null;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  onOpenSearch: () => void;
}

const THEME_KEYS: Record<ThemeId, { title: string; desc: string }> = {
  glassLight: { title: 'themeGlassLight', desc: 'themeGlassLightDesc' },
  glassDark: { title: 'themeGlassDark', desc: 'themeGlassDarkDesc' },
  amoled: { title: 'themeAmoled', desc: 'themeAmoledDesc' },
  aurora: { title: 'themeAurora', desc: 'themeAuroraDesc' },
};

const LANGUAGES: { id: Language; native: string; sub: string }[] = [
  { id: 'bn', native: 'বাংলা', sub: 'Bengali' },
  { id: 'en', native: 'English', sub: 'English' },
  { id: 'hi', native: 'हिन्दी', sub: 'Hindi' },
];

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  theme,
  settings,
  defaultLocation,
  onUpdateSettings,
  onOpenSearch,
}) => {
  const lang = settings.language;
  const [cacheCount, setCacheCount] = useState(0);
  const [clearedMsg, setClearedMsg] = useState(false);

  useEffect(() => {
    countCachedLocations().then(setCacheCount);
  }, []);

  const handleClearCache = async () => {
    await clearWeatherCache();
    setCacheCount(0);
    setClearedMsg(true);
    setTimeout(() => setClearedMsg(false), 2500);
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
    >
      <Text style={[styles.pageTitle, { color: theme.textPrimary }]}>
        {t(lang, 'settingsTitle')}
      </Text>

      {/* Theme Picker (including ColorOS Glass Effect) */}
      <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
        {t(lang, 'themeSection')}
      </Text>
      <View style={styles.themeGrid}>
        {THEME_ORDER.map((id) => {
          const itemTheme = THEMES[id];
          const active = settings.theme === id;
          return (
            <TouchableOpacity
              key={id}
              style={styles.themeCell}
              onPress={() => onUpdateSettings({ theme: id })}
              activeOpacity={0.8}
            >
              <GlassCard
                theme={theme}
                strong={active}
                style={[
                  styles.themeCard,
                  active ? { borderColor: theme.accent, borderWidth: 2 } : undefined,
                ] as any}
              >
                <LinearGradient
                  colors={itemTheme.previewSwatches}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.swatchBar}
                >
                  {active && (
                    <View style={styles.checkBadge}>
                      <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                    </View>
                  )}
                </LinearGradient>
                <Text style={[styles.themeTitle, { color: theme.textPrimary }]}>
                  {t(lang, THEME_KEYS[id].title)}
                </Text>
                <Text style={[styles.themeDesc, { color: theme.textMuted }]}>
                  {t(lang, THEME_KEYS[id].desc)}
                </Text>
              </GlassCard>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Language Switcher */}
      <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
        {t(lang, 'languageSection')}
      </Text>
      <GlassCard theme={theme} style={styles.card}>
        <View style={styles.segmentRow}>
          {LANGUAGES.map((l) => {
            const active = settings.language === l.id;
            return (
              <TouchableOpacity
                key={l.id}
                onPress={() => onUpdateSettings({ language: l.id })}
                style={[
                  styles.langBtn,
                  {
                    backgroundColor: active ? theme.accent : theme.glassBg,
                    borderColor: active ? theme.accent : theme.glassBorder,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.langNative,
                    { color: active ? '#FFFFFF' : theme.textPrimary },
                  ]}
                >
                  {l.native}
                </Text>
                <Text
                  style={[
                    styles.langSub,
                    { color: active ? 'rgba(255,255,255,0.85)' : theme.textMuted },
                  ]}
                >
                  {l.sub}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </GlassCard>

      {/* Temperature Unit */}
      <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
        {t(lang, 'unitSection')}
      </Text>
      <GlassCard theme={theme} style={styles.card}>
        <View style={styles.segmentRow}>
          {(['C', 'F'] as const).map((u) => {
            const active = settings.unit === u;
            return (
              <TouchableOpacity
                key={u}
                onPress={() => onUpdateSettings({ unit: u })}
                style={[
                  styles.unitBtn,
                  {
                    backgroundColor: active ? theme.accent : theme.glassBg,
                    borderColor: active ? theme.accent : theme.glassBorder,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.unitText,
                    { color: active ? '#FFFFFF' : theme.textPrimary },
                  ]}
                >
                  °{u} ({u === 'C' ? 'Celsius' : 'Fahrenheit'})
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </GlassCard>

      {/* Default Home Location */}
      <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
        {t(lang, 'defaultLocationSection')}
      </Text>
      <GlassCard theme={theme} style={styles.card}>
        <View style={styles.rowBetween}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.infoMain, { color: theme.textPrimary }]}>
              {defaultLocation ? defaultLocation.name : t(lang, 'noDefaultSet')}
            </Text>
            {defaultLocation && (
              <Text style={[styles.infoSub, { color: theme.textMuted }]}>
                {[defaultLocation.admin1, defaultLocation.country].filter(Boolean).join(', ')}
              </Text>
            )}
          </View>
          <TouchableOpacity
            onPress={onOpenSearch}
            style={[styles.actionBtn, { backgroundColor: theme.accentSoft }]}
          >
            <Text style={[styles.actionBtnText, { color: theme.accent }]}>
              {t(lang, 'changeLocation')}
            </Text>
          </TouchableOpacity>
        </View>
      </GlassCard>

      {/* Offline Cache */}
      <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
        {t(lang, 'offlineSection')}
      </Text>
      <GlassCard theme={theme} style={styles.card}>
        <View style={styles.rowBetween}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.infoMain, { color: theme.textPrimary }]}>
              {t(lang, 'cachedCitiesCount')}: {cacheCount}
            </Text>
            {clearedMsg && (
              <Text style={[styles.clearedText, { color: theme.success }]}>
                {t(lang, 'cacheCleared')}
              </Text>
            )}
          </View>
          <TouchableOpacity
            onPress={handleClearCache}
            style={[styles.actionBtn, { backgroundColor: `${theme.danger}22` }]}
          >
            <Text style={[styles.actionBtnText, { color: theme.danger }]}>
              {t(lang, 'clearCache')}
            </Text>
          </TouchableOpacity>
        </View>
      </GlassCard>

      <Text style={[styles.versionText, { color: theme.textMuted }]}>
        {t(lang, 'appVersion')}
      </Text>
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
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 14,
    marginBottom: 8,
    marginLeft: 4,
  },
  themeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
  },
  themeCell: {
    width: '48.5%',
  },
  themeCard: {
    borderRadius: 20,
  },
  swatchBar: {
    height: 44,
    borderRadius: 12,
    marginBottom: 10,
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingRight: 8,
  },
  checkBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  themeDesc: {
    fontSize: 11,
    marginTop: 2,
  },
  card: {
    borderRadius: 20,
  },
  segmentRow: {
    flexDirection: 'row',
    gap: 8,
  },
  langBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
  },
  langNative: {
    fontSize: 15,
    fontWeight: '700',
  },
  langSub: {
    fontSize: 11,
    marginTop: 2,
  },
  unitBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
  },
  unitText: {
    fontSize: 13,
    fontWeight: '700',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  infoMain: {
    fontSize: 14,
    fontWeight: '700',
  },
  infoSub: {
    fontSize: 12,
    marginTop: 2,
  },
  actionBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  actionBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  clearedText: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 4,
  },
  versionText: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 22,
  },
});
