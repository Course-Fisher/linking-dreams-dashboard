import babel from "@rolldown/plugin-babel";
import { nitro } from 'nitro/vite'
import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const config = defineConfig({
	resolve: { tsconfigPaths: true },
	plugins: [
		tanstackStart({ server: { preset: "vercel" } }),
		devtools({
			injectSource: { enabled: false },
		}),
		tailwindcss(),
		nitro(),
		viteReact(),
		babel({ presets: [reactCompilerPreset()] }),
	],
});

export default config;
