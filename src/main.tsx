import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

createRoot((typeof document !== 'undefined' ? document.getElementById("root") : undefined)!).render(<App />);
