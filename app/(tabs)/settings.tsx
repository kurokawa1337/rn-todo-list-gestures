import { useEffect } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useTheme } from "@/context/ThemeContext";

export default function SettingsScreen() {
  const { isDarkMode, toggleTheme, colors } = useTheme();

  const clearCompleted = useMutation(api.todos.clearCompleted);
  const clearAll = useMutation(api.todos.clearAll);

  const themeRotation = useSharedValue(0);
  const themeScale = useSharedValue(1);
  const holdScale = useSharedValue(1);
  const holdProgress = useSharedValue(0);

  useEffect(() => {
    themeRotation.value = withTiming(themeRotation.value + 360, {
      duration: 450,
      easing: Easing.out(Easing.cubic),
    });
    themeScale.value = withSequence(
      withSpring(1.25, { damping: 10, stiffness: 260 }),
      withSpring(1, { damping: 12, stiffness: 200 }),
    );
  }, [isDarkMode, themeRotation, themeScale]);

  const animatedThemeIconStyle = useAnimatedStyle(() => ({
    transform: [
      { rotate: `${themeRotation.value}deg` },
      { scale: themeScale.value },
    ],
  }));

  const animatedHoldButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: holdScale.value }],
  }));

  const animatedHoldBarStyle = useAnimatedStyle(() => ({
    width: `${holdProgress.value * 100}%`,
  }));

  const handleClearCompleted = () => {
    Alert.alert(
      "Очистити виконані",
      "Ви впевнені, що хочете видалити всі виконані завдання?",
      [
        { text: "Скасувати", style: "cancel" },
        {
          text: "Видалити",
          style: "destructive",
          onPress: async () => {
            try {
              const res = await clearCompleted();
              Alert.alert("Успішно", `Видалено ${res.deletedCount} завдань`);
            } catch (err) {
              Alert.alert("Помилка", "Не вдалося очистити виконані завдання.");
              console.error(err);
            }
          },
        },
      ],
    );
  };

  const handleClearAll = () => {
    Alert.alert(
      "Видалити ВСІ завдання",
      "Цю дію неможливо буде скасувати. Видалити всі завдання з хмари?",
      [
        { text: "Скасувати", style: "cancel" },
        {
          text: "Видалити все",
          style: "destructive",
          onPress: async () => {
            try {
              const res = await clearAll();
              Alert.alert(
                "Успішно",
                `Базу очищено. Видалено ${res.deletedCount} завдань`,
              );
            } catch (err) {
              Alert.alert("Помилка", "Не вдалося очистити базу.");
              console.error(err);
            }
          },
        },
      ],
    );
  };

  const longPressGesture = Gesture.LongPress()
    .minDuration(1200)
    .onBegin(() => {
      holdScale.value = withTiming(0.95, { duration: 1200 });
      holdProgress.value = withTiming(1, { duration: 1200 });
    })
    .onStart(() => {
      holdScale.value = withSpring(1.04);
      runOnJS(handleClearAll)();
    })
    .onFinalize(() => {
      holdScale.value = withSpring(1);
      holdProgress.value = withTiming(0, { duration: 200 });
    });

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.bg }]}
      edges={["top"]}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={[styles.title, { color: colors.text }]}>
          Налаштування
        </Text>

        <Text style={[styles.sectionHeader, { color: colors.textMuted }]}>
          ОФОРМЛЕННЯ
        </Text>
        <View
          style={[
            styles.rowCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.rowLeft}>
            <Animated.View style={animatedThemeIconStyle}>
              <Ionicons
                name={isDarkMode ? "moon" : "sunny"}
                size={22}
                color={isDarkMode ? "#A78BFA" : "#F59E0B"}
              />
            </Animated.View>
            <Text style={[styles.rowText, { color: colors.text }]}>
              Темна тема
            </Text>
          </View>
          <Switch value={isDarkMode} onValueChange={toggleTheme} />
        </View>

        <Text style={[styles.sectionHeader, { color: colors.textMuted }]}>
          КЕРУВАННЯ ХМАРОЮ CONVEX
        </Text>

        <TouchableOpacity
          style={[
            styles.actionButton,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          onPress={handleClearCompleted}
        >
          <Ionicons name="checkmark-done" size={20} color="#F59E0B" />
          <Text style={[styles.actionButtonText, { color: colors.text }]}>
            Видалити виконані завдання
          </Text>
        </TouchableOpacity>

        <GestureDetector gesture={longPressGesture}>
          <Animated.View
            style={[
              styles.dangerButton,
              {
                backgroundColor: colors.surface,
                borderColor: colors.danger,
              },
              animatedHoldButtonStyle,
            ]}
          >
            <Animated.View
              style={[
                styles.holdProgressBar,
                { backgroundColor: colors.dangerBg },
                animatedHoldBarStyle,
              ]}
            />
            <View style={styles.dangerButtonContent}>
              <Ionicons name="trash" size={20} color={colors.danger} />
              <Text style={[styles.actionButtonText, { color: colors.danger }]}>
                Утримуйте 1.2 сек для видалення всіх
              </Text>
            </View>
          </Animated.View>
        </GestureDetector>

        <Text style={[styles.versionText, { color: colors.textMuted }]}>
          Todo App v6.0 (Gesture Handler v2 + Reanimated)
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 12,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: "700",
    marginTop: 16,
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  rowCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  rowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  rowText: {
    fontSize: 16,
    fontWeight: "500",
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
  },
  dangerButton: {
    position: "relative",
    overflow: "hidden",
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
  },
  holdProgressBar: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
  },
  dangerButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
  },
  actionButtonText: {
    fontSize: 15,
    fontWeight: "500",
  },
  versionText: {
    textAlign: "center",
    marginTop: 32,
    fontSize: 12,
  },
});
