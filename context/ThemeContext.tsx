import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { ThemeColors } from "@/types";

const THEME_STORAGE_KEY = "@todo_theme_mode";

const lightColors: ThemeColors = {
  bg: "#f5f7fb",
  surface: "#ffffff",
  surfaceSecondary: "#f8fafc",
  text: "#1e293b",
  textMuted: "#64748b",
  border: "#e2e8f0",
  primary: "#6366f1",
  success: "#10b981",
  danger: "#ef4444",
  dangerBg: "#fef2f2",
  statusBarStyle: "dark",
};

const darkColors: ThemeColors = {
  bg: "#0f172a",
  surface: "#1e293b",
  surfaceSecondary: "#0f172a",
  text: "#f8fafc",
  textMuted: "#94a3b8",
  border: "#334155",
  primary: "#818cf8",
  success: "#34d399",
  danger: "#f87171",
  dangerBg: "#450a0a",
  statusBarStyle: "light",
};

interface ThemeContextType {
  isDarkMode: boolean;
  colors: ThemeColors;
  toggleTheme: () => Promise<void>;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(THEME_STORAGE_KEY)
      .then((savedTheme) => {
        if (savedTheme === "dark") {
          setIsDarkMode(true);
        }
      })
      .catch((err) => console.error(err));
  }, []);

  const toggleTheme = async () => {
    const nextMode = !isDarkMode;
    setIsDarkMode(nextMode);
    try {
      await AsyncStorage.setItem(
        THEME_STORAGE_KEY,
        nextMode ? "dark" : "light",
      );
    } catch (err) {
      console.error(err);
    }
  };

  const colors = isDarkMode ? darkColors : lightColors;

  return (
    <ThemeContext.Provider value={{ isDarkMode, colors, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
}
