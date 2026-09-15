import { StyleSheet, View } from 'react-native';
import { Palette } from '@/constants/theme';

export default function DashboardScreen() {
  return <View style={styles.container} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.warmCream,
  },
});
