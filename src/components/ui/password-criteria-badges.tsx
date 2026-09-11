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
  if (!password) {
    return null;
  }

  const strength = getStrength(password);

  return (
    <View style={styles.container}>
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: -Spacing.one,
    marginBottom: Spacing.two,
    paddingHorizontal: 2,
  },
  strengthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.half,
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
});
