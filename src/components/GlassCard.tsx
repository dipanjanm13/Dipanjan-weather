import React from 'react';
import { Platform, StyleSheet, View, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { AppTheme } from '../theme/themes';

interface GlassCardProps {
  theme: AppTheme;
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  strong?: boolean;
  intensity?: number;
  noPadding?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  theme,
  children,
  style,
  strong = false,
  intensity = 28,
  noPadding = false,
}) => {
  const bg = strong ? theme.glassBgStrong : theme.glassBg;

  return (
    <View
      style={[
        styles.outer,
        {
          borderColor: theme.glassBorder,
          shadowColor: theme.shadowColor,
          backgroundColor: Platform.OS === 'web' ? bg : 'transparent',
        },
        style,
      ]}
    >
      {Platform.OS === 'ios' ? (
        <BlurView
          intensity={intensity}
          tint={theme.isDark ? 'dark' : 'light'}
          style={[styles.blurFill, { backgroundColor: bg }]}
        >
          <View style={[styles.highlightTop, { backgroundColor: theme.glassHighlight }]} />
          <View style={[noPadding ? undefined : styles.content]}>{children}</View>
        </BlurView>
      ) : (
        <View
          style={[
            styles.blurFill,
            { backgroundColor: bg },
            Platform.OS === 'web'
              ? ({
                  backdropFilter: `blur(${Math.round(intensity * 0.7)}px) saturate(160%)`,
                  WebkitBackdropFilter: `blur(${Math.round(intensity * 0.7)}px) saturate(160%)`,
                } as any)
              : undefined,
          ]}
        >
          <View style={[styles.highlightTop, { backgroundColor: theme.glassHighlight }]} />
          <View style={[noPadding ? undefined : styles.content]}>{children}</View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  outer: {
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 20,
    elevation: 4,
  },
  blurFill: {
    width: '100%',
    position: 'relative',
  },
  highlightTop: {
    position: 'absolute',
    top: 0,
    left: 20,
    right: 20,
    height: 1,
    opacity: 0.55,
  },
  content: {
    padding: 16,
  },
});
