import { createRoot } from "react-dom/client";
import { ThemeProvider } from "next-themes";
import App from "./app/App.tsx";
import "./styles/index.css";

// defaultTheme: set to "light" or "dark" based on the token plan's canvas
// decision (see TOKENS.md "Theme model"). Do not leave unset — enableSystem
// alone means the very first paint has no .dark class and can flash the
// wrong theme if the token plan intended dark-canvas-by-default.
createRoot(document.getElementById("root")!).render(
  <ThemeProvider attribute="class" defaultTheme="REPLACE_WITH_DEFAULT_THEME" enableSystem={false}>
    <App />
  </ThemeProvider>,
);
