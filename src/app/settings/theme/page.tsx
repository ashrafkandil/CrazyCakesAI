"use client";

import { useTheme } from "@/lib/theme-context";

export default function ThemeSelectionPage() {
  const { themes, currentTheme, setTheme, loading } = useTheme();
  return (
    <main className="mx-auto min-h-[70vh] max-w-4xl px-5 py-12">
      <h1 className="font-serif text-3xl font-bold text-primary">Choose a theme</h1>
      <p className="mt-2 text-muted-foreground">Your selection applies to the website.</p>
      {loading ? <p className="mt-8">Loading themes…</p> : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {themes.map((theme) => (
            <button key={theme.id} onClick={() => void setTheme(theme.id, "web")} className="rounded-xl border-2 bg-card p-5 text-left" style={{ borderColor: theme.id === currentTheme?.id ? theme.primaryColor : theme.border }}>
              <span className="flex items-center gap-3"><span className="h-10 w-10 rounded-full border" style={{ backgroundColor: theme.primaryColor, borderColor: theme.border }} /><span className="font-semibold">{theme.name}</span></span>
              <span className="mt-4 flex gap-2">{[theme.primaryColor, theme.secondaryColor, theme.background, theme.gold].map((color, index) => <span key={`${theme.id}-${index}`} className="h-6 flex-1 rounded" style={{ backgroundColor: color }} />)}</span>
              <span className="mt-3 block text-sm text-muted-foreground">{theme.id === currentTheme?.id ? "Currently applied" : "Apply theme"}</span>
            </button>
          ))}
        </div>
      )}
    </main>
  );
}
