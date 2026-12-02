import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const proxy = {
  "/api": process.env.COMPAIR_API_ORIGIN || "http://127.0.0.1:3001",
};

export default defineConfig({
  plugins: [react()],
  server: { proxy },
  preview: { proxy },
});
