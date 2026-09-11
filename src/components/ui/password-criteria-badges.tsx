import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { Palette, Spacing } from '@/constants/theme';

interface PasswordCriteriaBadgesProps {
  password: string;
}

interface StrengthInfo {
  score: number;
  label: string;
  color: string;
}

function getStrength(password: string): StrengthInfo {
  if (!password) {
    return { score: 0, label: '', color: Palette.cardBorder };
  }

  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[a-z]/.test(password)) score += 1;
  if (/((?=.*\d)|(?=.*\W+))/.test(password)) score += 1;

  if (score <= 1) return { score: 1, label: 'Weak', color: '#E53935' };
  if (score === 2) return { score: 2, label: 'Fair', color: '#FB8C00' };
  if (score === 3) return { score: 3, label: 'Good', color: '#43A047' };
  return { score: 4, label: 'Strong', color: Palette.forestGreen };
}

export function PasswordCriteriaBadges({ password }: PasswordCriteriaBadgesProps) {
  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumberOrSymbol = /((?=.*\d)|(?=.*\W+))/.test(password);

  const strength = getStrength(password);
  const isTyping = password.length > 0;

  const criteria = [
    { id: 'len', label: '8+ characters', met: hasMinLength },
    { id: 'upper', label: 'Uppercase letter', met: hasUppercase },
    { id: 'lower', label: 'Lowercase letter', met: hasLowercase },
    { id: 'symbol', label: 'Number or symbol', met: hasNumberOrSymbol },
  ];

  return (
    <View style={styles.container}>
      {/* 4-Segment Strength Bar Header */}
      {isTyping && (
        <View style={styles.strengthRow}>
          <View style={styles.barsContainer}>
            {[1, 2, 3, 4].map((level) => {
              const isFilled = strength.score >= level;
              return (
                <View
                  key={level}
                  style={[styles.barSegment, isFilled && { backgroundColor: strength.color }]}
                />
              );
            })}
          </View>
          <Text style={[styles.strengthLabel, { color: strength.color }]}>{strength.label}</Text>
        </View>
      )}

      {/* Grid of criteria checklist */}
      <View style={styles.criteriaGrid}>
        {criteria.map((item) => (
          <View key={item.id} style={styles.criterionItem}>
            <Ionicons
              name={item.met ? 'checkmark-circle' : 'ellipse-outline'}
              size={15}
              color={item.met ? Palette.success : Palette.textMuted}
              style={styles.criterionIcon}
            />
            <Text style={[styles.criterionText, item.met && styles.criterionTextMet]}>
              {item.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: -Spacing.half,
    marginBottom: Spacing.two,
  },
  strengthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.one,
    paddingHorizontal: 2,
  },
  barsContainer: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    marginRight: Spacing.two,
  },
  barSegment: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: Palette.cardBorder,
  },
  strengthLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  criteriaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 6,
    columnGap: Spacing.two,
    backgroundColor: Palette.white,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  criterionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '46%',
  },
  criterionIcon: {
    marginRight: 6,
  },
  criterionText: {
    fontSize: 12,
    color: Palette.textSecondary,
    fontWeight: '500',
  },
  criterionTextMet: {
    color: Palette.forestGreen,
    fontWeight: '600',
  },
});
