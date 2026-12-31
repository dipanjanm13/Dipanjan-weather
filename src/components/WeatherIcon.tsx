import React from 'react';
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg';

interface WeatherIconProps {
  code: number;
  isDay?: boolean;
  size?: number;
}

export const WeatherIcon: React.FC<WeatherIconProps> = ({
  code,
  isDay = true,
  size = 48,
}) => {
  const isClear = code === 0 || code === 1;
  const isPartlyCloudy = code === 2;
  const isOvercast = code === 3;
  const isFog = code === 45 || code === 48;
  const isDrizzle = code >= 51 && code <= 57;
  const isRain = (code >= 61 && code <= 67) || (code >= 80 && code <= 82);
  const isSnow = (code >= 71 && code <= 77) || code === 85 || code === 86;
  const isThunder = code >= 95;

  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Defs>
        <RadialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#FFE066" stopOpacity="1" />
          <Stop offset="65%" stopColor="#FFA726" stopOpacity="0.95" />
          <Stop offset="100%" stopColor="#FF8F00" stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id="cloudGrad" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
          <Stop offset="100%" stopColor="#D7E6F8" stopOpacity="0.95" />
        </LinearGradient>
        <LinearGradient id="darkCloud" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor="#E2ECF9" stopOpacity="1" />
          <Stop offset="100%" stopColor="#94A9C7" stopOpacity="0.95" />
        </LinearGradient>
        <LinearGradient id="moonGrad" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
          <Stop offset="100%" stopColor="#BFD7FF" stopOpacity="1" />
        </LinearGradient>
      </Defs>

      {isClear && isDay && (
        <G>
          <Circle cx="32" cy="32" r="26" fill="url(#sunGlow)" opacity="0.35" />
          <Circle cx="32" cy="32" r="14" fill="#FFD54F" />
          <Circle cx="28" cy="28" r="5" fill="#FFF8E1" opacity="0.55" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const x1 = 32 + Math.cos(rad) * 19;
            const y1 = 32 + Math.sin(rad) * 19;
            const x2 = 32 + Math.cos(rad) * 25;
            const y2 = 32 + Math.sin(rad) * 25;
            return (
              <Line
                key={deg}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#FFCA28"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            );
          })}
        </G>
      )}

      {isClear && !isDay && (
        <G>
          <Circle cx="32" cy="32" r="22" fill="#DCE8FF" opacity="0.16" />
          <Path
            d="M38 15 A17 17 0 1 0 49 41 A13 13 0 1 1 38 15 Z"
            fill="url(#moonGrad)"
          />
          <Circle cx="46" cy="18" r="2" fill="#FFF8DC" />
          <Circle cx="52" cy="26" r="1.4" fill="#FFF8DC" />
          <Circle cx="18" cy="20" r="1.3" fill="#FFF8DC" />
        </G>
      )}

      {isPartlyCloudy && (
        <G>
          {isDay ? (
            <G>
              <Circle cx="41" cy="23" r="14" fill="url(#sunGlow)" opacity="0.35" />
              <Circle cx="41" cy="23" r="9.5" fill="#FFD54F" />
            </G>
          ) : (
            <Path
              d="M44 13 A10 10 0 1 0 51 28 A8 8 0 1 1 44 13 Z"
              fill="url(#moonGrad)"
            />
          )}
          <Path
            d="M17 47 H46 A9 9 0 0 0 46 29 H44.5 A12 12 0 0 0 21.5 27.5 A10 10 0 0 0 17 47 Z"
            fill="url(#cloudGrad)"
          />
        </G>
      )}

      {(isOvercast || isFog) && (
        <G>
          <Path
            d="M22 36 H49 A8 8 0 0 0 49 20 H47.5 A10.5 10.5 0 0 0 28 19 A8.5 8.5 0 0 0 22 36 Z"
            fill="#B7CBE4"
            opacity="0.7"
          />
          <Path
            d="M15 47 H46 A9 9 0 0 0 46 29 H44 A11.5 11.5 0 0 0 22 28 A9.5 9.5 0 0 0 15 47 Z"
            fill="url(#cloudGrad)"
          />
          {isFog && (
            <G stroke="#B0C4DE" strokeWidth="2.8" strokeLinecap="round">
              <Line x1="16" y1="53" x2="46" y2="53" />
              <Line x1="21" y1="58" x2="42" y2="58" />
            </G>
          )}
        </G>
      )}

      {(isDrizzle || isRain) && (
        <G>
          <Path
            d="M15 40 H47 A9 9 0 0 0 47 22 H45 A11.5 11.5 0 0 0 22.5 21 A9.5 9.5 0 0 0 15 40 Z"
            fill="url(#darkCloud)"
          />
          <G stroke="#38BDF8" strokeWidth="3" strokeLinecap="round">
            <Line x1="22" y1="45" x2="19" y2="54" />
            <Line x1="32" y1="45" x2="29" y2="57" />
            <Line x1="42" y1="45" x2="39" y2="54" />
          </G>
        </G>
      )}

      {isSnow && (
        <G>
          <Path
            d="M15 40 H47 A9 9 0 0 0 47 22 H45 A11.5 11.5 0 0 0 22.5 21 A9.5 9.5 0 0 0 15 40 Z"
            fill="url(#cloudGrad)"
          />
          <Circle cx="22" cy="48" r="2.6" fill="#E0F2FE" />
          <Circle cx="32" cy="54" r="2.8" fill="#FFFFFF" />
          <Circle cx="42" cy="48" r="2.6" fill="#E0F2FE" />
        </G>
      )}

      {isThunder && (
        <G>
          <Path
            d="M15 39 H47 A9 9 0 0 0 47 21 H45 A11.5 11.5 0 0 0 22.5 20 A9.5 9.5 0 0 0 15 39 Z"
            fill="url(#darkCloud)"
          />
          <Path d="M34 38 L25 51 H32 L29 61 L42 46 H34.5 L38 38 Z" fill="#FACC15" />
          <Line x1="20" y1="44" x2="17" y2="51" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
          <Line x1="46" y1="44" x2="43" y2="51" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
        </G>
      )}
    </Svg>
  );
};
