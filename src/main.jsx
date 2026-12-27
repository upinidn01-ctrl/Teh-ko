
import React, { useEffect } from "react";
import { createRoot } from "react-dom/client";
import Lenis from "lenis";

import App from "./App";
import "./index.css";

function Main() {
  useEffect(() => {
    const lenis = new Lenis({
      autoRaf: true,
      smoothWheel: true
    });

    return () => {
      lenis.destroy();
    };
  }, []);

  return <App />;
}

const base = import.meta.env.BASE_URL;
for (const [rel, file] of [["manifest", "manifest.webmanifest"], ["apple-touch-icon", "icon-192.png"]]) {
  const link = document.createElement("link");
  link.rel = rel;
  link.href = base + file;
  document.head.appendChild(link);
}
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  navigator.serviceWorker.register(base + "sw.js");
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Main />
  </React.StrictMode>
);
