import { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Reanimated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/context/ThemeContext";

interface HeaderProps {
  totalCount: number;
  completedCount: number;
}

export function Header({ totalCount, completedCount }: HeaderProps) {
  const { colors, toggleTheme } = useTheme();
  const headerOpacity = useRef(new Animated.Value(0)).current;
  const headerTranslateY = useRef(new Animated.Value(14)).current;
  const counterScale = useRef(new Animated.Value(1)).current;
  const iconScale = useSharedValue(1);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerOpacity, {
        toValue: 1,
        duration: 380,
        useNativeDriver: true,
      }),
      Animated.timing(headerTranslateY, {
        toValue: 0,
        duration: 380,
        useNativeDriver: true,
      }),
    ]).start();
  }, [headerOpacity, headerTranslateY]);

  useEffect(() => {
    Animated.sequence([
      Animated.spring(counterScale, {
        toValue: 1.15,
        useNativeDriver: true,
      }),
      Animated.spring(counterScale, {
        toValue: 1,
        useNativeDriver: true,
      }),
    ]).start();
  }, [completedCount, totalCount, counterScale]);

  const handleToggleTheme = () => {
    toggleTheme();
  };

  const doubleTapTheme = Gesture.Tap()
    .numberOfTaps(2)
    .maxDuration(250)
    .onStart(() => {
      iconScale.value = withSequence(
        withSpring(1.3, { damping: 8, stiffness: 280 }),
        withSpring(1, { damping: 12, stiffness: 200 }),
      );
      runOnJS(handleToggleTheme)();
    });

  const animatedIconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: iconScale.value }],
  }));

  return (
    <GestureDetector gesture={doubleTapTheme}>
      <Animated.View
        style={[
          styles.header,
          {
            opacity: headerOpacity,
            transform: [{ translateY: headerTranslateY }],
          },
        ]}
      >
        <View style={styles.titleRow}>
          <Reanimated.View style={animatedIconStyle}>
            <Ionicons
              name="checkmark-done-circle"
              size={28}
              color={colors.primary}
            />
          </Reanimated.View>
          <Text style={[styles.title, { color: colors.text }]}>
            Мій Список Завдань
          </Text>
        </View>
        <Animated.Text
          style={[
            styles.subtitle,
            { color: colors.textMuted, transform: [{ scale: counterScale }] },
          ]}
        >
          {totalCount > 0
            ? `Виконано ${completedCount} з ${totalCount} завдань`
            : "Додайте своє перше завдання"}
        </Animated.Text>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: 18,
    alignItems: "center",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
  },
  subtitle: {
    fontSize: 14,
  },
});
