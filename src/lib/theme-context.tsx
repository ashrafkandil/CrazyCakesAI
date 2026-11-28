"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { Theme } from "@/lib/data";

type AppId = "web" | "android" | "ios";

type ThemeContextType = {
  themes: Theme[];
  currentTheme: Theme | null;
  setTheme: (themeId: number, appId?: "web" | "android" | "ios") => Promise<void>;
  loading: boolean;
};

const ThemeContext = createContext<ThemeContextType | null>(null);

// Default theme fallback
const DEFAULT_THEME: Theme = {
  id: 1,
  name: "Default",
  primaryColor: "#6b4c4c",
  primaryForeground: "#ffffff",
  secondaryColor: "#d4af37",
  secondaryForeground: "#000000",
  background: "#f8f4f0",
  surface: "#ffffff",
  muted: "#e8e4e0",
  mutedForeground: "#6b4c4c",
  border: "#d4af37",
  gold: "#d4af37",
  overlay: "#000000",
  blush: "#fbc5d5",
  isDefault: true,
  sort: 999,
};

export function ThemeProvider({ children, appId = "web" }: { children: ReactNode; appId?: "web" | "android" | "ios" }) {
  const [themes, setThemes] = useState<Theme[]>([]);
  const [currentTheme, setCurrentTheme] = useState<Theme | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadThemes() {
      try {
        const response = await fetch("/api/themes?app_id=" + appId);
        if (response.ok) {
          const data = await response.json();
          const themes = data.themes ?? [];
          const themeData = data.currentTheme;

          setThemes(themes);

          // Validate theme has required fields
          if (themeData && typeof themeData.name === 'string') {
            setCurrentTheme(themeData as Theme);
          } else if (themes.length > 0) {
            // Fallback to first theme if currentTheme is invalid
            setCurrentTheme(themes[0]);
          } else {
            // Use default theme if nothing is available
            setCurrentTheme(DEFAULT_THEME);
          }
        }
      } catch (error) {
        console.error("Failed to load themes:", error);
        // Use default theme on error
        setCurrentTheme(DEFAULT_THEME);
      } finally {
        setLoading(false);
      }
    }
    loadThemes();
  }, [appId]);

  const setTheme = async (themeId: number, appId?: "web" | "android" | "ios") => {
    try {
      const targetAppId = appId || "web";
      const response = await fetch("/api/themes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ themeId, appId: targetAppId }),
      });
      if (response.ok) {
        const data = await response.json();
        if (targetAppId === "web") {
          const themeData = data.currentTheme;
          if (themeData && typeof themeData.name === 'string') {
            setCurrentTheme(themeData as Theme);
          }
        }
        // Apply theme to document (for web app)
        if (targetAppId === "web" && data.currentTheme) {
          applyTheme(data.currentTheme as Theme);
        }
      }
    } catch (error) {
      console.error("Failed to set theme:", error);
    }
  };

  useEffect(() => {
    if (currentTheme) {
      applyTheme(currentTheme);
    }
  }, [currentTheme]);

  return (
    <ThemeContext.Provider value={{ themes, currentTheme, setTheme, loading }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  if (theme.primaryColor) root.style.setProperty("--color-primary", theme.primaryColor);
  if (theme.primaryForeground) root.style.setProperty("--color-primary-foreground", theme.primaryForeground);
  if (theme.secondaryColor) root.style.setProperty("--color-secondary", theme.secondaryColor);
  if (theme.secondaryForeground) root.style.setProperty("--color-secondary-foreground", theme.secondaryForeground);
  if (theme.background) root.style.setProperty("--color-background", theme.background);
  if (theme.surface) root.style.setProperty("--color-surface", theme.surface);
  if (theme.muted) root.style.setProperty("--color-muted", theme.muted);
  if (theme.mutedForeground) root.style.setProperty("--color-muted-foreground", theme.mutedForeground);
  if (theme.border) root.style.setProperty("--color-border", theme.border);
  if (theme.gold) root.style.setProperty("--color-gold", theme.gold);
  if (theme.overlay) root.style.setProperty("--color-overlay", theme.overlay);
  if (theme.blush) root.style.setProperty("--color-blush", theme.blush);

  const themeName = theme.name || "default";
  root.setAttribute("data-theme", themeName.toLowerCase());
}