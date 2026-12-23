import { useEffect } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  Easing,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useTheme } from "@/context/ThemeContext";

export default function StatsScreen() {
  const { colors } = useTheme();
  const stats = useQuery(api.todos.getStats);
  const progress = useSharedValue(0);

  useEffect(() => {
    if (stats) {
      progress.value = withTiming(stats.percentage, {
        duration: 600,
        easing: Easing.out(Easing.cubic),
      });
    }
  }, [stats?.percentage, progress]);

  const animatedBarStyle = useAnimatedStyle(() => ({
    width: `${progress.value}%`,
  }));

  if (stats === undefined) {
    return (
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: colors.bg }]}
        edges={["top"]}
      >
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textMuted }]}>
            Завантаження аналітики...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const cards = [
    {
      id: "total",
      label: "Всього завдань",
      value: stats.total.toString(),
      icon: "list" as const,
      accent: colors.primary,
      delay: 0,
    },
    {
      id: "active",
      label: "В процесі",
      value: stats.active.toString(),
      icon: "time" as const,
      accent: "#f59e0b",
      delay: 90,
    },
    {
      id: "completed",
      label: "Виконано",
      value: stats.completed.toString(),
      icon: "checkmark-done-circle" as const,
      accent: colors.success,
      delay: 180,
    },
    {
      id: "percentage",
      label: "Прогрес",
      value: `${stats.percentage}%`,
      icon: "trending-up" as const,
      accent: "#8b5cf6",
      delay: 270,
    },
  ];

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.bg }]}
      edges={["top"]}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>
            Статистика
          </Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            Аналітика завдань у реальному часі
          </Text>
        </View>

        <View style={styles.grid}>
          {cards.map((item) => (
            <Animated.View
              key={item.id}
              entering={FadeInDown.delay(item.delay).duration(350)}
              style={[
                styles.statCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              <View
                style={[
                  styles.iconBadge,
                  { backgroundColor: `${item.accent}20` },
                ]}
              >
                <Ionicons name={item.icon} size={26} color={item.accent} />
              </View>
              <Text style={[styles.statValue, { color: colors.text }]}>
                {item.value}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>
                {item.label}
              </Text>
            </Animated.View>
          ))}
        </View>

        <Animated.View
          entering={FadeInDown.delay(340).duration(350)}
          style={[
            styles.progressCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={styles.progressHeader}>
            <Text style={[styles.progressTitle, { color: colors.text }]}>
              Загальний прогрес
            </Text>
            <Text style={[styles.progressPercent, { color: colors.primary }]}>
              {stats.percentage}%
            </Text>
          </View>
          <View
            style={[
              styles.progressTrack,
              { backgroundColor: colors.surfaceSecondary },
            ]}
          >
            <Animated.View
              style={[
                styles.progressFill,
                { backgroundColor: colors.success },
                animatedBarStyle,
              ]}
            />
          </View>
          <Text style={[styles.progressHint, { color: colors.textMuted }]}>
            {stats.total === 0
              ? "Додайте завдання на головній вкладці"
              : `Виконано ${stats.completed} із ${stats.total} запланованих справ`}
          </Text>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 14,
  },
  container: {
    padding: 16,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
  },
  subtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    width: "48%",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    alignItems: "center",
    gap: 6,
  },
  iconBadge: {
    width: 46,
    height: 46,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "700",
  },
  statLabel: {
    fontSize: 13,
    fontWeight: "500",
  },
  progressCard: {
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  progressTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  progressPercent: {
    fontSize: 16,
    fontWeight: "700",
  },
  progressTrack: {
    height: 10,
    borderRadius: 6,
    overflow: "hidden",
    marginBottom: 10,
  },
  progressFill: {
    height: "100%",
    borderRadius: 6,
  },
  progressHint: {
    fontSize: 13,
  },
});
