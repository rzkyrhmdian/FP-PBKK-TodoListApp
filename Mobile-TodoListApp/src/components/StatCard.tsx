import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface StatCardProps {
  label: string;
  count: number | string;
  suffix?: string;
  backgroundColor: string;
  borderColor?: string;
  textColor: string;
  subTextColor?: string;
  progressPercent?: number;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  count,
  suffix,
  backgroundColor,
  borderColor = 'transparent',
  textColor,
  subTextColor,
  progressPercent,
}) => {
  return (
    <View style={[styles.card, { backgroundColor, borderColor }]}>
      <View style={styles.countRow}>
        <Text style={[styles.count, { color: textColor }]}>{count}</Text>
        {suffix ? (
          <Text style={[styles.suffix, { color: textColor }]}>{suffix}</Text>
        ) : null}
      </View>
      <Text style={[styles.label, { color: subTextColor || textColor }]} numberOfLines={2}>
        {label}
      </Text>
      {typeof progressPercent === 'number' && (
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${Math.min(100, Math.max(0, progressPercent))}%` },
            ]}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 13,
    borderRadius: 18,
    borderWidth: 1,
    justifyContent: 'center',
  },
  countRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 5,
    marginBottom: 3,
  },
  count: {
    fontSize: 22,
    fontWeight: '800',
  },
  suffix: {
    fontSize: 12,
    fontWeight: '700',
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    opacity: 0.9,
  },
  progressTrack: {
    marginTop: 8,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: '#10B981',
  },
});
