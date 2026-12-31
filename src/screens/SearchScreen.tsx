import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { AppTheme } from '../theme/themes';
import { Language, LocationItem } from '../types/weather';
import { t } from '../i18n/translations';
import { POPULAR_CITIES, searchCities } from '../services/weatherApi';
import { GlassCard } from '../components/GlassCard';

interface SearchScreenProps {
  theme: AppTheme;
  lang: Language;
  defaultLocation: LocationItem | null;
  savedLocations: LocationItem[];
  onSelectLocation: (loc: LocationItem) => void;
  onSetDefault: (loc: LocationItem) => void;
  onToggleSave: (loc: LocationItem) => void;
}

export const SearchScreen: React.FC<SearchScreenProps> = ({
  theme,
  lang,
  defaultLocation,
  savedLocations,
  onSelectLocation,
  onSetDefault,
  onToggleSave,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<LocationItem[]>([]);
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const [geoMsg, setGeoMsg] = useState<string | null>(null);

  useEffect(() => {
    if (query.trim().length < 2) {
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
  }, [query, lang]);

  const isSame = (a: LocationItem | null, b: LocationItem) =>
    a !== null &&
    Math.abs(a.latitude - b.latitude) < 0.01 &&
    Math.abs(a.longitude - b.longitude) < 0.01;

  const isSaved = (loc: LocationItem) => savedLocations.some((s) => isSame(s, loc));

  const handleUseCurrentGps = async () => {
    setLocating(true);
    setGeoMsg(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setGeoMsg(t(lang, 'locationPermissionDenied'));
        return;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      let cityName = 'My Location';
      let country = '';
      try {
        const rev = await Location.reverseGeocodeAsync({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
        if (rev[0]) {
          cityName = rev[0].city || rev[0].subregion || rev[0].region || cityName;
          country = rev[0].country || '';
        }
      } catch {}
      const loc: LocationItem = {
        id: `gps_${pos.coords.latitude.toFixed(2)}_${pos.coords.longitude.toFixed(2)}`,
        name: cityName,
        country,
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      };
      onSelectLocation(loc);
    } catch {
      setGeoMsg(t(lang, 'locationPermissionDenied'));
    } finally {
      setLocating(false);
    }
  };

  const renderLocationRow = (loc: LocationItem) => {
    const def = isSame(defaultLocation, loc);
    const saved = isSaved(loc);
    return (
      <GlassCard key={`${loc.id}_${loc.latitude}`} theme={theme} style={styles.locCard}>
        <View style={styles.locRow}>
          <TouchableOpacity
            style={styles.locMain}
            onPress={() => onSelectLocation(loc)}
            activeOpacity={0.75}
          >
            <View style={[styles.pinCircle, { backgroundColor: theme.accentSoft }]}>
              <Ionicons
                name={def ? 'home' : 'location'}
                size={18}
                color={theme.accent}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.locName, { color: theme.textPrimary }]}>{loc.name}</Text>
              <Text style={[styles.locSub, { color: theme.textMuted }]}>
                {[loc.admin1, loc.country].filter(Boolean).join(', ')}
              </Text>
            </View>
          </TouchableOpacity>

          <View style={styles.locActions}>
            <TouchableOpacity
              onPress={() => onSetDefault(loc)}
              style={[
                styles.smallBtn,
                {
                  backgroundColor: def ? theme.accent : theme.glassBgStrong,
                  borderColor: def ? theme.accent : theme.glassBorder,
                },
              ]}
            >
              <Ionicons
                name={def ? 'home' : 'home-outline'}
                size={15}
                color={def ? '#FFFFFF' : theme.textSecondary}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => onToggleSave(loc)}
              style={[
                styles.smallBtn,
                {
                  backgroundColor: saved ? `${theme.warning}25` : theme.glassBgStrong,
                  borderColor: saved ? theme.warning : theme.glassBorder,
                },
              ]}
            >
              <Ionicons
                name={saved ? 'bookmark' : 'bookmark-outline'}
                size={15}
                color={saved ? theme.warning : theme.textSecondary}
              />
            </TouchableOpacity>
          </View>
        </View>
      </GlassCard>
    );
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={[styles.pageTitle, { color: theme.textPrimary }]}>
        {t(lang, 'searchTitle')}
      </Text>
      <Text style={[styles.hint, { color: theme.textMuted }]}>
        {t(lang, 'defaultLocationHint')}
      </Text>

      <GlassCard theme={theme} strong noPadding style={styles.searchBox}>
        <View style={styles.searchInner}>
          <Ionicons name="search" size={18} color={theme.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t(lang, 'searchPlaceholder')}
            placeholderTextColor={theme.textMuted}
            style={[styles.input, { color: theme.textPrimary }]}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={18} color={theme.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </GlassCard>

      <TouchableOpacity
        onPress={handleUseCurrentGps}
        disabled={locating}
        style={[styles.gpsBtn, { backgroundColor: theme.accent }]}
      >
        {locating ? (
          <ActivityIndicator size="small" color="#FFFFFF" />
        ) : (
          <Ionicons name="navigate" size={17} color="#FFFFFF" />
        )}
        <Text style={styles.gpsText}>
          {locating ? t(lang, 'locating') : t(lang, 'useCurrentLocation')}
        </Text>
      </TouchableOpacity>

      {geoMsg && <Text style={[styles.geoMsg, { color: theme.danger }]}>{geoMsg}</Text>}

      {searching && (
        <ActivityIndicator size="small" color={theme.accent} style={{ marginVertical: 14 }} />
      )}

      {query.trim().length >= 2 && !searching && (
        <View style={styles.section}>
          {results.length === 0 ? (
            <Text style={[styles.emptyText, { color: theme.textMuted }]}>
              {t(lang, 'noResults')}
            </Text>
          ) : (
            results.map(renderLocationRow)
          )}
        </View>
      )}

      {savedLocations.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            {t(lang, 'savedLocations')}
          </Text>
          {savedLocations.map(renderLocationRow)}
        </View>
      )}

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
          {t(lang, 'popularCities')}
        </Text>
        {POPULAR_CITIES.map(renderLocationRow)}
      </View>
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
  hint: {
    fontSize: 12,
    marginTop: 4,
    marginBottom: 14,
    lineHeight: 17,
  },
  searchBox: {
    borderRadius: 20,
    marginBottom: 12,
  },
  searchInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  input: {
    flex: 1,
    fontSize: 15,
  },
  gpsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 18,
    marginBottom: 14,
  },
  gpsText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  geoMsg: {
    fontSize: 12,
    marginBottom: 10,
    textAlign: 'center',
    fontWeight: '600',
  },
  section: {
    marginTop: 8,
    gap: 9,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 2,
    marginLeft: 4,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    marginVertical: 12,
  },
  locCard: {
    borderRadius: 18,
  },
  locRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  locMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  pinCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locName: {
    fontSize: 15,
    fontWeight: '700',
  },
  locSub: {
    fontSize: 12,
    marginTop: 1,
  },
  locActions: {
    flexDirection: 'row',
    gap: 6,
  },
  smallBtn: {
    width: 34,
    height: 34,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
