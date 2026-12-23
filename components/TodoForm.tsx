import { useState } from "react";
import {
  Keyboard,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/context/ThemeContext";

interface TodoFormProps {
  onAdd: (text: string) => Promise<void>;
  disabled?: boolean;
}

export function TodoForm({ onAdd, disabled = false }: TodoFormProps) {
  const [text, setText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { colors } = useTheme();

  const buttonScale = useSharedValue(1);
  const iconRotation = useSharedValue(0);

  const animatedButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }));

  const animatedIconStyle = useAnimatedStyle(() => {
    const degrees = interpolate(iconRotation.value, [0, 1], [0, 180]);
    return {
      transform: [{ rotate: `${degrees}deg` }],
    };
  });

  const handleSubmit = async () => {
    const trimmed = text.trim();
    if (!trimmed || disabled || isSubmitting) return;

    try {
      setIsSubmitting(true);
      Keyboard.dismiss();
      iconRotation.value = 0;
      iconRotation.value = withTiming(1, {
        duration: 350,
        easing: Easing.out(Easing.cubic),
      });
      await onAdd(trimmed);
      setText("");
    } finally {
      setIsSubmitting(false);
    }
  };

  const isDisabled = !text.trim() || disabled || isSubmitting;

  return (
    <View style={styles.form}>
      <TextInput
        style={[
          styles.input,
          {
            color: colors.text,
            backgroundColor: colors.surfaceSecondary,
            borderColor: colors.border,
          },
        ]}
        placeholder="Що потрібно зробити?"
        placeholderTextColor={colors.textMuted}
        value={text}
        onChangeText={setText}
        onSubmitEditing={handleSubmit}
        returnKeyType="done"
        editable={!disabled && !isSubmitting}
        maxLength={120}
      />
      <Pressable
        onPress={handleSubmit}
        onPressIn={() => {
          buttonScale.value = withSpring(0.92, {
            damping: 12,
            stiffness: 260,
          });
        }}
        onPressOut={() => {
          buttonScale.value = withSpring(1, {
            damping: 10,
            stiffness: 180,
          });
        }}
        disabled={isDisabled}
      >
        <Animated.View
          style={[
            styles.addBtn,
            { backgroundColor: colors.primary },
            isDisabled && styles.addBtnDisabled,
            animatedButtonStyle,
          ]}
        >
          <Animated.View style={animatedIconStyle}>
            <Ionicons name="add" size={24} color="#ffffff" />
          </Animated.View>
        </Animated.View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 18,
  },
  input: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    borderWidth: 1.5,
    borderRadius: 10,
  },
  addBtn: {
    width: 48,
    height: 48,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
  },
  addBtnDisabled: {
    opacity: 0.5,
  },
});
