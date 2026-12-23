import { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  clamp,
  FadeInDown,
  FadeOutLeft,
  LinearTransition,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import type { Id } from "@/convex/_generated/dataModel";
import type { Todo } from "@/types";
import { useTheme } from "@/context/ThemeContext";

const ACTION_WIDTH = 88;
const SWIPE_COMPLETE_THRESHOLD = 90;

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: Id<"todos">) => Promise<void>;
  onDelete: (id: Id<"todos">) => Promise<void>;
  onEdit: (id: Id<"todos">, text: string) => Promise<void>;
}

export function TodoItem({ todo, onToggle, onDelete, onEdit }: TodoItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(todo.text);
  const [isUpdating, setIsUpdating] = useState(false);
  const { colors } = useTheme();

  const checkScale = useSharedValue(1);
  const cardScale = useSharedValue(1);
  const itemOpacity = useSharedValue(todo.isCompleted ? 0.55 : 1);
  const translateX = useSharedValue(0);
  const startX = useSharedValue(0);

  useEffect(() => {
    checkScale.value = withSequence(
      withSpring(1.25, { damping: 10, stiffness: 300 }),
      withSpring(1, { damping: 12, stiffness: 200 }),
    );
    itemOpacity.value = withTiming(todo.isCompleted ? 0.55 : 1, {
      duration: 220,
    });
  }, [todo.isCompleted, checkScale, itemOpacity]);

  const handleToggle = () => {
    onToggle(todo._id);
  };

  const handleDelete = () => {
    translateX.value = withSpring(0);
    onDelete(todo._id);
  };

  const panGesture = Gesture.Pan()
    .activeOffsetX([-10, 10])
    .failOffsetY([-10, 10])
    .onStart(() => {
      startX.value = translateX.value;
    })
    .onUpdate((event) => {
      translateX.value = clamp(
        startX.value + event.translationX,
        -ACTION_WIDTH - 20,
        SWIPE_COMPLETE_THRESHOLD + 20,
      );
    })
    .onEnd((event) => {
      if (translateX.value > SWIPE_COMPLETE_THRESHOLD) {
        translateX.value = withSpring(0, { damping: 16, stiffness: 180 });
        runOnJS(handleToggle)();
        return;
      }

      const shouldOpen =
        translateX.value < -ACTION_WIDTH / 2 || event.velocityX < -450;
      translateX.value = withSpring(shouldOpen ? -ACTION_WIDTH : 0, {
        damping: 16,
        stiffness: 180,
      });
    });

  const doubleTap = Gesture.Tap()
    .numberOfTaps(2)
    .maxDuration(250)
    .onStart(() => {
      cardScale.value = withSequence(
        withSpring(0.96, { damping: 10, stiffness: 300 }),
        withSpring(1, { damping: 12, stiffness: 200 }),
      );
      runOnJS(handleToggle)();
    });

  const singleTap = Gesture.Tap().onStart(() => {
    if (translateX.value < 0) {
      translateX.value = withSpring(0, { damping: 16, stiffness: 180 });
    }
  });

  const composedGesture = Gesture.Race(
    panGesture,
    Gesture.Exclusive(doubleTap, singleTap),
  );

  const animatedRowStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { scale: cardScale.value },
    ],
  }));

  const animatedCheckStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
  }));

  const animatedCardOpacityStyle = useAnimatedStyle(() => ({
    opacity: itemOpacity.value,
  }));

  const handleSave = async () => {
    const trimmed = editText.trim();
    if (!trimmed) {
      setEditText(todo.text);
      setIsEditing(false);
      return;
    }

    if (trimmed !== todo.text) {
      try {
        setIsUpdating(true);
        await onEdit(todo._id, trimmed);
      } finally {
        setIsUpdating(false);
        setIsEditing(false);
      }
    } else {
      setIsEditing(false);
    }
  };

  return (
    <Animated.View
      entering={FadeInDown.duration(300)}
      exiting={FadeOutLeft.duration(200)}
      layout={LinearTransition.springify()}
      style={[
        styles.wrapper,
        { borderColor: colors.border },
      ]}
    >
      <View
        style={[
          styles.leftAction,
          { backgroundColor: colors.success },
        ]}
      >
        <Ionicons
          name={todo.isCompleted ? "arrow-undo-outline" : "checkmark-done"}
          size={22}
          color="#ffffff"
        />
      </View>

      <TouchableOpacity
        style={[
          styles.hiddenAction,
          { backgroundColor: colors.danger },
        ]}
        onPress={handleDelete}
        activeOpacity={0.85}
      >
        <Ionicons name="trash-outline" size={20} color="#ffffff" />
        <Text style={styles.hiddenActionText}>Видалити</Text>
      </TouchableOpacity>

      <GestureDetector gesture={composedGesture}>
        <Animated.View
          style={[
            styles.item,
            {
              backgroundColor: colors.surfaceSecondary,
            },
            isUpdating && styles.itemUpdating,
            animatedRowStyle,
          ]}
        >
          <TouchableOpacity
            onPress={() => onToggle(todo._id)}
            disabled={isUpdating}
            activeOpacity={0.7}
          >
            <Animated.View style={animatedCheckStyle}>
              <Ionicons
                name={
                  todo.isCompleted ? "checkmark-circle" : "ellipse-outline"
                }
                size={24}
                color={todo.isCompleted ? colors.success : colors.textMuted}
              />
            </Animated.View>
          </TouchableOpacity>

          {isEditing ? (
            <TextInput
              style={[
                styles.editInput,
                {
                  color: colors.text,
                  backgroundColor: colors.surface,
                  borderColor: colors.primary,
                },
              ]}
              value={editText}
              onChangeText={setEditText}
              onBlur={handleSave}
              onSubmitEditing={handleSave}
              returnKeyType="done"
              autoFocus
              maxLength={120}
            />
          ) : (
            <Animated.View
              style={[styles.textWrapper, animatedCardOpacityStyle]}
            >
              <Text
                style={[
                  styles.todoText,
                  { color: todo.isCompleted ? colors.textMuted : colors.text },
                  todo.isCompleted && styles.todoTextCompleted,
                ]}
              >
                {todo.text}
              </Text>
            </Animated.View>
          )}

          <View style={styles.actions}>
            {!isEditing && (
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => {
                  setEditText(todo.text);
                  setIsEditing(true);
                }}
                disabled={isUpdating}
              >
                <Ionicons
                  name="create-outline"
                  size={20}
                  color={colors.primary}
                />
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: colors.dangerBg }]}
              onPress={handleDelete}
              disabled={isUpdating}
            >
              <Ionicons name="trash-outline" size={20} color={colors.danger} />
            </TouchableOpacity>
          </View>
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "relative",
    overflow: "hidden",
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 8,
  },
  leftAction: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: SWIPE_COMPLETE_THRESHOLD + 20,
    justifyContent: "center",
    paddingLeft: 18,
  },
  hiddenAction: {
    position: "absolute",
    right: 0,
    top: 0,
    bottom: 0,
    width: ACTION_WIDTH,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  hiddenActionText: {
    color: "#ffffff",
    fontSize: 11,
    fontWeight: "600",
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    gap: 12,
  },
  itemUpdating: {
    opacity: 0.6,
  },
  textWrapper: {
    flex: 1,
  },
  todoText: {
    fontSize: 15,
  },
  todoTextCompleted: {
    textDecorationLine: "line-through",
  },
  editInput: {
    flex: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 15,
    borderWidth: 1.5,
    borderRadius: 6,
  },
  actions: {
    flexDirection: "row",
    gap: 6,
  },
  actionBtn: {
    padding: 6,
    borderRadius: 6,
  },
});
