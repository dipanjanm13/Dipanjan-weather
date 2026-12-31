import React, { useMemo, useState } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  PanResponder,
  LayoutChangeEvent,
} from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { AppTheme } from '../theme/themes';
import { Language } from '../types/weather';
import { t } from '../i18n/translations';
import {
  formatMinutes12h,
  getLocationNowMinutes,
  getMoonInfo,
  getSunTrackerState,
} from '../services/astronomy';
import { GlassCard } from './GlassCard';

interface SunMoonTrackerProps {
  theme: AppTheme;
  lang: Language;
  sunriseIso: string;
  sunsetIso: string;
  utcOffsetSeconds: number;
}

export const SunMoonTracker: React.FC<SunMoonTrackerProps> = ({
  theme,
  lang,
  sunriseIso,
  sunsetIso,
  utcOffsetSeconds,
}) => {
  const [scrubMinutes, setScrubMinutes] = useState<number | null>(null);
  const [sliderWidth, setSliderWidth] = useState(260);

  const liveMinutes = getLocationNowMinutes(utcOffsetSeconds);
  const activeMinutes = scrubMinutes ?? liveMinutes;

  const sun = useMemo(
    () => getSunTrackerState(activeMinutes, sunriseIso, sunsetIso),
    [activeMinutes, sunriseIso, sunsetIso]
  );

  const moon = useMemo(
    () => getMoonInfo(new Date(), sunriseIso, sunsetIso, activeMinutes),
    [sunriseIso, sunsetIso, activeMinutes]
  );

  // SVG coordinate system: 320 x 190
  const svgW = 320;
  const horizonY = 148;
  const arcCenterX = 160;
  const arcRx = 122;
  const arcRy = 104;

  // Parametric arc angle: PI (left / East) -> PI/2 (top / Overhead) -> 0 (right / West)
  const sunAngle = Math.PI * (1 - sun.progress);
  const sunX = arcCenterX + arcRx * Math.cos(sunAngle);
  const sunY = horizonY - arcRy * Math.sin(sunAngle);

  // Moon position when sun is below horizon
  const moonAngle = Math.PI * (1 - moon.moonProgress);
  const moonX = arcCenterX + arcRx * Math.cos(moonAngle);
  const moonY = horizonY - arcRy * Math.sin(moonAngle);

  // Dynamic shadow ellipse beneath the standing human figure
  const shadowLenPx = sun.isDaytime ? 16 + sun.shadowLength * 52 : 0;
  const shadowOffsetX = sun.isDaytime ? sun.shadowDirection * (shadowLenPx * 0.55) : 0;

  // Dynamic sky hue behind the arc
  const skyTopColor = sun.isDaytime
    ? sun.altitudeFactor < 0.3
      ? '#FF9E6D'
      : '#38BDF8'
    : '#0F172A';
  const skyBottomColor = sun.isDaytime
    ? sun.altitudeFactor < 0.3
      ? '#FFE3A8'
      : '#BAE6FD'
    : '#1E293B';

  const handleTrackPress = (locX: number) => {
    const ratio = Math.max(0, Math.min(1, locX / Math.max(1, sliderWidth)));
    setScrubMinutes(Math.round(ratio * 1439));
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (e) => handleTrackPress(e.nativeEvent.locationX),
        onPanResponderMove: (e) => handleTrackPress(e.nativeEvent.locationX),
      }),
    [sliderWidth]
  );

  const onSliderLayout = (e: LayoutChangeEvent) => {
    setSliderWidth(e.nativeEvent.layout.width);
  };

  const knobLeftPct = `${(activeMinutes / 1439) * 100}%`;

  const quickTimes = [
    { label: '06:30', mins: 390 },
    { label: '12:00', mins: 720 },
    { label: '17:15', mins: 1035 },
    { label: '21:30', mins: 1290 },
  ];

  // Progress arc path up to current sun/moon position
  const activeX = sun.isDaytime ? sunX : moonX;
  const activeY = sun.isDaytime ? sunY : moonY;
  const activeStartX = arcCenterX - arcRx;
  const activeArcPath = `M ${activeStartX} ${horizonY} A ${arcRx} ${arcRy} 0 0 1 ${activeX} ${activeY}`;

  return (
    <GlassCard theme={theme} style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.titleWrap}>
          <Ionicons
            name={sun.isDaytime ? 'sunny' : 'moon'}
            size={18}
            color={sun.isDaytime ? theme.sunColor : theme.accent}
          />
          <Text style={[styles.title, { color: theme.textPrimary }]}>
            {t(lang, 'sunMoonTitle')}
          </Text>
        </View>
        <View style={[styles.timePill, { backgroundColor: theme.accentSoft }]}>
          <Text style={[styles.timePillText, { color: theme.accent }]}>
            {formatMinutes12h(activeMinutes)}
          </Text>
        </View>
      </View>

      {/* Live Sky Arc with Human Figure & Dynamic Shadow */}
      <View style={styles.svgContainer}>
        <Svg width="100%" height={190} viewBox={`0 0 ${svgW} 190`}>
          <Defs>
            <LinearGradient id="skyBackdrop" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor={skyTopColor} stopOpacity={theme.isDark ? 0.42 : 0.34} />
              <Stop offset="100%" stopColor={skyBottomColor} stopOpacity={0.04} />
            </LinearGradient>
            <RadialGradient id="activeSunHalo" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor="#FFE066" stopOpacity="1" />
              <Stop offset="55%" stopColor="#FFB300" stopOpacity="0.65" />
              <Stop offset="100%" stopColor="#FF8F00" stopOpacity="0" />
            </RadialGradient>
            <RadialGradient id="activeMoonHalo" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
              <Stop offset="55%" stopColor="#93C5FD" stopOpacity="0.45" />
              <Stop offset="100%" stopColor="#93C5FD" stopOpacity="0" />
            </RadialGradient>
            <LinearGradient id="groundGrad" x1="0" y1="0" x2="0" y2="1">
              <Stop
                offset="0%"
                stopColor={sun.isDaytime ? '#34D399' : '#334155'}
                stopOpacity={sun.isDaytime ? 0.35 : 0.45}
              />
              <Stop offset="100%" stopColor="#0F172A" stopOpacity="0.02" />
            </LinearGradient>
          </Defs>

          {/* Rounded Sky Backdrop Dome */}
          <Rect x="8" y="8" width="304" height="140" rx="22" fill="url(#skyBackdrop)" />

          {/* Night Stars */}
          {!sun.isDaytime && (
            <G opacity="0.8">
              <Circle cx="54" cy="36" r="1.4" fill="#FFFFFF" />
              <Circle cx="92" cy="24" r="1.1" fill="#E0F2FE" />
              <Circle cx="132" cy="40" r="1.6" fill="#FFFFFF" />
              <Circle cx="204" cy="28" r="1.2" fill="#E0F2FE" />
              <Circle cx="242" cy="46" r="1.5" fill="#FFFFFF" />
              <Circle cx="272" cy="32" r="1.1" fill="#FFFFFF" />
            </G>
          )}

          {/* Ground Ribbon */}
          <Rect x="8" y={horizonY} width="304" height="32" rx="10" fill="url(#groundGrad)" />
          <Line
            x1="22"
            y1={horizonY}
            x2="298"
            y2={horizonY}
            stroke={theme.glassBorder}
            strokeWidth="1.5"
          />

          {/* Full Dashed Trajectory Arc */}
          <Path
            d={`M ${arcCenterX - arcRx} ${horizonY} A ${arcRx} ${arcRy} 0 0 1 ${arcCenterX + arcRx} ${horizonY}`}
            fill="none"
            stroke={theme.textMuted}
            strokeWidth="1.8"
            strokeDasharray="5 5"
            opacity={0.55}
          />

          {/* Active Travelled Arc */}
          <Path
            d={activeArcPath}
            fill="none"
            stroke={sun.isDaytime ? theme.sunColor : '#93C5FD'}
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Faint Light Ray from Sun to Human */}
          {sun.isDaytime && (
            <Line
              x1={sunX}
              y1={sunY}
              x2={arcCenterX}
              y2={horizonY - 26}
              stroke="#FFE066"
              strokeWidth="1.2"
              strokeDasharray="3 4"
              opacity={0.48}
            />
          )}

          {/* Dynamic Cast Shadow on the Ground */}
          {sun.isDaytime && (
            <Ellipse
              cx={arcCenterX + shadowOffsetX}
              cy={horizonY + 2}
              rx={shadowLenPx * 0.65}
              ry={4.8}
              fill="#0F172A"
              opacity={0.28 + sun.altitudeFactor * 0.14}
            />
          )}
          {!sun.isDaytime && (
            <Ellipse
              cx={arcCenterX}
              cy={horizonY + 2}
              rx={16}
              ry={3.8}
              fill="#000000"
              opacity={0.25}
            />
          )}

          {/* Standing Human Figure (Centered under the Sky Dome) */}
          <G transform={`translate(${arcCenterX}, ${horizonY})`}>
            {/* Head */}
            <Circle
              cx="0"
              cy="-39"
              r="5.5"
              fill={sun.isDaytime ? theme.textPrimary : '#E2E8F0'}
            />
            {/* Rim Light on Head facing the Sun */}
            {sun.isDaytime && (
              <Circle
                cx={sun.progress < 0.5 ? -2 : sun.progress > 0.5 ? 2 : 0}
                cy="-41"
                r="2.2"
                fill="#FFE066"
                opacity="0.7"
              />
            )}
            {/* Torso */}
            <Path
              d="M -5.5 -32 C -6 -32, 6 -32, 5.5 -32 L 7.5 -15 L -7.5 -15 Z"
              fill={sun.isDaytime ? theme.accent : '#60A5FA'}
            />
            {/* Arms */}
            <Line
              x1="-6"
              y1="-30"
              x2="-11"
              y2="-17"
              stroke={sun.isDaytime ? theme.textPrimary : '#CBD5E1'}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <Line
              x1="6"
              y1="-30"
              x2="11"
              y2="-17"
              stroke={sun.isDaytime ? theme.textPrimary : '#CBD5E1'}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            {/* Legs */}
            <Line
              x1="-3.5"
              y1="-15"
              x2="-5"
              y2="0"
              stroke={sun.isDaytime ? theme.textPrimary : '#E2E8F0'}
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <Line
              x1="3.5"
              y1="-15"
              x2="5"
              y2="0"
              stroke={sun.isDaytime ? theme.textPrimary : '#E2E8F0'}
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          </G>

          {/* Moving Sun or Moon Orb */}
          {sun.isDaytime ? (
            <G>
              <Circle cx={sunX} cy={sunY} r="22" fill="url(#activeSunHalo)" />
              <Circle cx={sunX} cy={sunY} r="10.5" fill="#FFD54F" />
              <Circle cx={sunX - 2.5} cy={sunY - 2.5} r="3.5" fill="#FFFBEB" opacity="0.7" />
            </G>
          ) : (
            <G>
              <Circle cx={moonX} cy={moonY} r="20" fill="url(#activeMoonHalo)" />
              <Circle cx={moonX} cy={moonY} r="9.5" fill="#E2E8F0" />
              <Circle cx={moonX + 3.5} cy={moonY - 2.5} r="7.5" fill="#1E293B" />
            </G>
          )}
        </Svg>

        {/* Compass Horizon Labels */}
        <View style={styles.compassRow}>
          <Text style={[styles.compassLabel, { color: theme.textMuted }]}>
            {t(lang, 'east')}
          </Text>
          <Text style={[styles.compassStatus, { color: theme.textPrimary }]}>
            {t(lang, sun.positionKey)}
          </Text>
          <Text style={[styles.compassLabel, { color: theme.textMuted }]}>
            {t(lang, 'west')}
          </Text>
        </View>
      </View>

      {/* Interactive Time Scrubber */}
      <View style={styles.scrubberWrap}>
        <Text style={[styles.scrubHint, { color: theme.textMuted }]}>
          {t(lang, 'timeScrubHint')}
        </Text>
        <View
          style={styles.sliderTouchArea}
          onLayout={onSliderLayout}
          {...panResponder.panHandlers}
        >
          <View style={[styles.sliderTrack, { backgroundColor: theme.glassBorder }]}>
            <View
              style={[
                styles.sliderFill,
                {
                  width: knobLeftPct as any,
                  backgroundColor: sun.isDaytime ? theme.sunColor : theme.accent,
                },
              ]}
            />
          </View>
          <View
            style={[
              styles.sliderThumb,
              {
                left: knobLeftPct as any,
                backgroundColor: sun.isDaytime ? theme.sunColor : '#E0F2FE',
                borderColor: '#FFFFFF',
              },
            ]}
          />
        </View>
        <View style={styles.quickRow}>
          {quickTimes.map((qt) => (
            <TouchableOpacity
              key={qt.label}
              onPress={() => setScrubMinutes(qt.mins)}
              style={[
                styles.quickChip,
                {
                  backgroundColor:
                    Math.abs(activeMinutes - qt.mins) < 20 ? theme.accentSoft : theme.glassBg,
                  borderColor: theme.glassBorder,
                },
              ]}
            >
              <Text style={[styles.quickChipText, { color: theme.textSecondary }]}>
                {qt.label}
              </Text>
            </TouchableOpacity>
          ))}
          {scrubMinutes !== null && (
            <TouchableOpacity
              onPress={() => setScrubMinutes(null)}
              style={[styles.quickChip, { backgroundColor: theme.accent, borderColor: theme.accent }]}
            >
              <Text style={[styles.quickChipText, { color: '#FFFFFF' }]}>
                {t(lang, 'resetLive')}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Sunrise / Sunset / Moonrise / Moonset Grid */}
      <View style={styles.timingsGrid}>
        <View style={[styles.timingBox, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
          <Ionicons name="sunny-outline" size={18} color="#F59E0B" />
          <Text style={[styles.timingLabel, { color: theme.textMuted }]}>
            {t(lang, 'sunrise')}
          </Text>
          <Text style={[styles.timingValue, { color: theme.textPrimary }]}>
            {formatMinutes12h(sun.sunriseMinutes)}
          </Text>
        </View>
        <View style={[styles.timingBox, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
          <Ionicons name="partly-sunny-outline" size={18} color="#F97316" />
          <Text style={[styles.timingLabel, { color: theme.textMuted }]}>
            {t(lang, 'sunset')}
          </Text>
          <Text style={[styles.timingValue, { color: theme.textPrimary }]}>
            {formatMinutes12h(sun.sunsetMinutes)}
          </Text>
        </View>
        <View style={[styles.timingBox, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
          <Ionicons name="moon-outline" size={18} color={theme.accent} />
          <Text style={[styles.timingLabel, { color: theme.textMuted }]}>
            {t(lang, 'moonrise')}
          </Text>
          <Text style={[styles.timingValue, { color: theme.textPrimary }]}>
            {moon.moonriseLabel}
          </Text>
        </View>
        <View style={[styles.timingBox, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
          <Ionicons name="cloudy-night-outline" size={18} color="#818CF8" />
          <Text style={[styles.timingLabel, { color: theme.textMuted }]}>
            {t(lang, 'moonset')}
          </Text>
          <Text style={[styles.timingValue, { color: theme.textPrimary }]}>
            {moon.moonsetLabel}
          </Text>
        </View>
      </View>

      {/* Moon Phase Footer Badge */}
      <View style={[styles.moonPhaseBar, { backgroundColor: theme.accentSoft }]}>
        <Text style={styles.moonEmoji}>{moon.phaseEmoji}</Text>
        <View style={{ flex: 1 }}>
          <Text style={[styles.moonPhaseTitle, { color: theme.textPrimary }]}>
            {t(lang, 'moonPhase')}: {t(lang, moon.phaseKey)}
          </Text>
          <Text style={[styles.moonPhaseSub, { color: theme.textSecondary }]}>
            {moon.illumination}% {t(lang, 'illumination')}
          </Text>
        </View>
      </View>
    </GlassCard>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  titleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  timePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  timePillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  svgContainer: {
    width: '100%',
    alignItems: 'center',
  },
  compassRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: -12,
    paddingHorizontal: 10,
  },
  compassLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  compassStatus: {
    fontSize: 12,
    fontWeight: '600',
  },
  scrubberWrap: {
    marginTop: 12,
  },
  scrubHint: {
    fontSize: 11,
    marginBottom: 6,
    textAlign: 'center',
  },
  sliderTouchArea: {
    height: 28,
    justifyContent: 'center',
    position: 'relative',
  },
  sliderTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  sliderFill: {
    height: '100%',
    borderRadius: 3,
  },
  sliderThumb: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: 10,
    marginLeft: -10,
    borderWidth: 2,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  quickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
    marginTop: 8,
  },
  quickChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
  },
  quickChipText: {
    fontSize: 11,
    fontWeight: '600',
  },
  timingsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 14,
  },
  timingBox: {
    width: '48%',
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: 'center',
    gap: 3,
  },
  timingLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
  timingValue: {
    fontSize: 15,
    fontWeight: '700',
  },
  moonPhaseBar: {
    marginTop: 10,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  moonEmoji: {
    fontSize: 28,
  },
  moonPhaseTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  moonPhaseSub: {
    fontSize: 12,
    marginTop: 2,
  },
});
