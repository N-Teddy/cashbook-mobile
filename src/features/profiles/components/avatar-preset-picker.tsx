import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Palette, Spacing } from '@/constants/theme';
import {
  AVATAR_PRESETS,
  type AvatarPreset,
} from '@/features/profiles/constants/avatar-presets.constants';

interface AvatarPresetPickerProps {
  selectedPreset: AvatarPreset;
  onSelectPreset: (preset: AvatarPreset) => void;
}

export function AvatarPresetPicker({ selectedPreset, onSelectPreset }: AvatarPresetPickerProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Choose Space Icon</Text>

      {/* Selected Preview */}
      <View style={styles.previewRow}>
        <View style={[styles.previewBadge, { backgroundColor: selectedPreset.bgColor }]}>
          <Ionicons name={selectedPreset.iconName} size={30} color={selectedPreset.iconColor} />
        </View>
        <View>
          <Text style={styles.previewLabel}>{selectedPreset.label}</Text>
          <Text style={styles.previewHint}>Tap an icon below to customize</Text>
        </View>
      </View>

      {/* Horizontal Presets Strip */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.presetsStrip}
      >
        {AVATAR_PRESETS.map((preset) => {
          const isSelected = preset.id === selectedPreset.id;
          return (
            <TouchableOpacity
              key={preset.id}
              style={[
                styles.presetItem,
                { backgroundColor: preset.bgColor },
                isSelected && styles.presetItemSelected,
              ]}
              onPress={() => onSelectPreset(preset)}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={preset.label}
            >
              <Ionicons name={preset.iconName} size={22} color={preset.iconColor} />
              {isSelected ? (
                <View style={styles.checkRing}>
                  <Ionicons name="checkmark" size={10} color={Palette.white} />
                </View>
              ) : null}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: Spacing.two,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.forestGreen,
    marginBottom: Spacing.one,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: Spacing.two,
    backgroundColor: Palette.white,
    padding: 12,
    borderRadius: 18,
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  previewBadge: {
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewLabel: {
    fontSize: 15,
    fontWeight: '800',
    color: Palette.forestGreen,
  },
  previewHint: {
    fontSize: 11,
    color: Palette.textSecondary,
    marginTop: 2,
  },
  presetsStrip: {
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  presetItem: {
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  presetItemSelected: {
    borderColor: Palette.forestGreen,
    transform: [{ scale: 1.06 }],
  },
  checkRing: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: Palette.forestGreen,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: Palette.white,
  },
});
