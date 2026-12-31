import { MoonPhaseKey } from '../types/weather';

const SYNODIC_MONTH = 29.53058867;

export interface SunTrackerState {
  progress: number; // 0 = sunrise, 0.5 = noon, 1 = sunset
  isDaytime: boolean;
  altitudeFactor: number; // 0..1 sine curve
  positionKey: 'sunEastMorning' | 'sunMiddayHigh' | 'sunWestEvening' | 'sunBelowHorizon';
  shadowDirection: number; // -1 (left) to +1 (right)
  shadowLength: number; // 0.15 (shortest at noon) to 1.0 (longest at horizon)
  minutesOfDay: number;
  sunriseMinutes: number;
  sunsetMinutes: number;
}

export interface MoonInfo {
  phaseKey: MoonPhaseKey;
  illumination: number; // 0..100
  ageDays: number;
  moonriseLabel: string;
  moonsetLabel: string;
  moonProgress: number; // 0..1 when above horizon
  isMoonVisible: boolean;
  phaseEmoji: string;
}

/** Parse "YYYY-MM-DDTHH:mm" local ISO string into minutes since midnight */
export function parseLocalIsoMinutes(iso: string): number {
  const match = iso.match(/T(\d{2}):(\d{2})/);
  if (!match) return 360;
  return parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
}

/** Format minutes since midnight (0..1439) to 12-hour readable string */
export function formatMinutes12h(totalMins: number): string {
  const normalized = ((Math.round(totalMins) % 1440) + 1440) % 1440;
  const h24 = Math.floor(normalized / 60);
  const m = normalized % 60;
  const ampm = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const mm = m < 10 ? `0${m}` : `${m}`;
  return `${h12}:${mm} ${ampm}`;
}

/** Compute current minutes of day in the selected location's timezone */
export function getLocationNowMinutes(utcOffsetSeconds: number): number {
  const nowUtcMs = Date.now();
  const localMs = nowUtcMs + utcOffsetSeconds * 1000;
  const d = new Date(localMs);
  return d.getUTCHours() * 60 + d.getUTCMinutes();
}

export function getSunTrackerState(
  minutesOfDay: number,
  sunriseIso: string,
  sunsetIso: string
): SunTrackerState {
  const sunriseMinutes = parseLocalIsoMinutes(sunriseIso);
  const sunsetMinutes = parseLocalIsoMinutes(sunsetIso);
  const dayLength = Math.max(60, sunsetMinutes - sunriseMinutes);
  const rawProgress = (minutesOfDay - sunriseMinutes) / dayLength;
  const isDaytime = minutesOfDay >= sunriseMinutes && minutesOfDay <= sunsetMinutes;
  const progress = Math.max(0, Math.min(1, rawProgress));
  const altitudeFactor = isDaytime ? Math.sin(progress * Math.PI) : 0;

  let positionKey: SunTrackerState['positionKey'];
  if (!isDaytime) {
    positionKey = 'sunBelowHorizon';
  } else if (progress < 0.36) {
    positionKey = 'sunEastMorning';
  } else if (progress > 0.64) {
    positionKey = 'sunWestEvening';
  } else {
    positionKey = 'sunMiddayHigh';
  }

  // Morning (progress 0 -> sun on left / East): shadow points RIGHT (+1)
  // Noon (progress 0.5 -> sun overhead): shadow centered (0), shortest
  // Evening (progress 1 -> sun on right / West): shadow points LEFT (-1)
  const shadowDirection = (0.5 - progress) * 2;
  const shadowLength = isDaytime ? 0.16 + Math.abs(shadowDirection) * 0.84 : 0;

  return {
    progress,
    isDaytime,
    altitudeFactor,
    positionKey,
    shadowDirection,
    shadowLength,
    minutesOfDay,
    sunriseMinutes,
    sunsetMinutes,
  };
}

/**
 * Compute moon phase, illumination, and approximate moonrise/moonset times
 * relative to sunrise/sunset using synodic elongation (~48.8 min shift/day).
 */
export function getMoonInfo(
  date: Date,
  sunriseIso: string,
  sunsetIso: string,
  minutesOfDay: number
): MoonInfo {
  // Known New Moon reference: 2000-01-06 18:14 UTC
  const knownNewMoonMs = Date.UTC(2000, 0, 6, 18, 14, 0);
  const daysSinceRef = (date.getTime() - knownNewMoonMs) / 86400000;
  let ageDays = daysSinceRef % SYNODIC_MONTH;
  if (ageDays < 0) ageDays += SYNODIC_MONTH;

  const phaseRatio = ageDays / SYNODIC_MONTH; // 0..1
  const illumination = Math.round(((1 - Math.cos(2 * Math.PI * phaseRatio)) / 2) * 100);

  let phaseKey: MoonPhaseKey;
  let phaseEmoji: string;
  if (ageDays < 1.84566 || ageDays >= 27.68493) {
    phaseKey = 'newMoon';
    phaseEmoji = '🌑';
  } else if (ageDays < 5.53699) {
    phaseKey = 'waxingCrescent';
    phaseEmoji = '🌒';
  } else if (ageDays < 9.22831) {
    phaseKey = 'firstQuarter';
    phaseEmoji = '🌓';
  } else if (ageDays < 12.91963) {
    phaseKey = 'waxingGibbous';
    phaseEmoji = '🌔';
  } else if (ageDays < 16.61096) {
    phaseKey = 'fullMoon';
    phaseEmoji = '🌕';
  } else if (ageDays < 20.30228) {
    phaseKey = 'waningGibbous';
    phaseEmoji = '🌖';
  } else if (ageDays < 23.99361) {
    phaseKey = 'lastQuarter';
    phaseEmoji = '🌗';
  } else {
    phaseKey = 'waningCrescent';
    phaseEmoji = '🌘';
  }

  const sunriseMins = parseLocalIsoMinutes(sunriseIso);
  const sunsetMins = parseLocalIsoMinutes(sunsetIso);
  const shiftMinutes = phaseRatio * 1440;
  const moonriseRaw = (sunriseMins + shiftMinutes) % 1440;
  const moonsetRaw = (sunsetMins + shiftMinutes) % 1440;

  // Approximate progress across night/visible arc
  let nightElapsed = minutesOfDay - sunsetMins;
  if (nightElapsed < 0) nightElapsed += 1440;
  const nightLength = Math.max(60, 1440 - (sunsetMins - sunriseMins));
  const isMoonVisible = minutesOfDay >= sunsetMins || minutesOfDay <= sunriseMins;
  const moonProgress = isMoonVisible
    ? Math.max(0, Math.min(1, nightElapsed / nightLength))
    : 0.5;

  return {
    phaseKey,
    illumination,
    ageDays,
    moonriseLabel: formatMinutes12h(moonriseRaw),
    moonsetLabel: formatMinutes12h(moonsetRaw),
    moonProgress,
    isMoonVisible,
    phaseEmoji,
  };
}
