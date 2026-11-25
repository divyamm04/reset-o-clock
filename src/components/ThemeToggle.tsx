"use client";

export function ThemeToggle() {
  const toggle = () => {
    const root = document.documentElement;
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Private mode can block storage; the choice then lasts for this page only.
    }
  };
  return (
    <button type="button" className="theme-toggle" onClick={toggle}>
      <span className="when-dark">Light theme</span>
      <span className="when-light">Dark theme</span>
    </button>
  );
}
