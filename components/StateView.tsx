import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { COLORS, SPACING } from '../constants/theme';

interface StateViewProps {
  type: 'loading' | 'error' | 'empty' | 'no-results';
  title?: string;
  subtitle?: string;
  onRetry?: () => void;
}

export const StateView = ({ type, title, subtitle, onRetry }: StateViewProps) => {
  if (type === 'loading') {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Yükleniyor...</Text>
      </View>
    );
  }
  const defaults = {
    error: {
      icon: '⚠️',
      title: title || 'Bir şeyler ters gitti',
      subtitle: subtitle || 'Veri yüklenirken bir hata oluştu. Lütfen bağlantınızı kontrol edin.',
    },
    empty: {
      icon: '🎵',
      title: title || 'Henüz öğe yok',
      subtitle: subtitle || 'Eklediğiniz veya keşfettiğiniz öğeler burada görünecek.',
    },
    'no-results': {
      icon: '🔍',
      title: title || 'Sonuç bulunamadı',
      subtitle: subtitle || 'Farklı bir yazım veya arama terimi deneyin.',
    },
  }[type];

  return (
    <View style={styles.container}>
      <View style={styles.iconCircle}>
        <Text style={styles.iconText}>{defaults.icon}</Text>
      </View>
      <Text style={styles.title}>{defaults.title}</Text>
      <Text style={styles.subtitle}>{defaults.subtitle}</Text>
      {/* hata verme durumu veya sonuç bulunamadı durumu tekrar deneyebiliyoruz */}
      {type === 'error' && onRetry && (
        <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
          <Text style={styles.retryText}>Tekrar Dene</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
    minHeight: 220,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconText: {
    fontSize: 24,
    opacity: 0.8,
  },
  title: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 6,
    textAlign: 'center',
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
    maxWidth: 240,
    marginBottom: 16,
  },
  loadingText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginTop: 10,
  },
  retryButton: {
    backgroundColor: COLORS.secondary,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
  },
  retryText: {
    color: COLORS.text,
    fontWeight: '600',
    fontSize: 13,
  },
});