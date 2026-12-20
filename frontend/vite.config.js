import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const USER = "http://localhost:5001";
const MENU = "http://localhost:5002";
const ORDER = "http://localhost:5003";

export default defineConfig({
  plugins: [react()],
  // Only for "npm run dev". In Docker and Kubernetes, nginx does this routing.
  server: {
    proxy: {
      "/api/auth": USER,
      "/api/users": USER,
      "/api/menu": MENU,
      "/api/categories": MENU,
      "/api/cart": ORDER,
      "/api/orders": ORDER,
    },
  },
  test: {
    reporters: ["default", "junit"],
    outputFile: { junit: "reports/junit.xml" },
  },
});
