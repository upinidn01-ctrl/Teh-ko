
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

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Main />
  </React.StrictMode>
);
