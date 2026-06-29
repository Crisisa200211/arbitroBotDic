import { ReactNode } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type ScreenProps = {
  children: ReactNode;
  scroll?: boolean;
  contentContainerStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
  onRefresh?: () => void;
  refreshing?: boolean;
};

export function Screen({
  children,
  scroll = false,
  contentContainerStyle,
  style,
  onRefresh,
  refreshing = false,
}: ScreenProps) {
  if (scroll) {
    return (
      <SafeAreaView edges={['top']} style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={[styles.scrollContent, contentContainerStyle]}
          refreshControl={
            onRefresh ? (
              <RefreshControl onRefresh={onRefresh} refreshing={refreshing} tintColor="#58c466" />
            ) : undefined
          }
          showsVerticalScrollIndicator={false}
          style={[styles.container, style]}>
          {children}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <View style={[styles.container, styles.defaultContent, contentContainerStyle, style]}>
        {children}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: '#081b2b',
    flex: 1,
  },
  container: {
    backgroundColor: '#081b2b',
    flex: 1,
  },
  defaultContent: {
    padding: 20,
  },
  scrollContent: {
    paddingBottom: 24,
  },
});
