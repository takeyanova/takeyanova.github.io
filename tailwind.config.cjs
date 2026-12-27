/** @type {import('tailwindcss').Config} */
const defaultTheme = require("tailwindcss/defaultTheme");

module.exports = {
	content: ["./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue,mjs}"],
	darkMode: "class",
	theme: {
		extend: {
			fontFamily: {
				sans: [
					'"Google Sans Flex"',
					'"Plus Jakarta Sans Variable"',
					'"HarmonyOS Sans SC"',
					'"PingFang SC"',
					'"Hiragino Sans GB"',
					'"Microsoft YaHei"',
					...defaultTheme.fontFamily.sans,
				],
				mono: [
					'"JetBrains Mono Variable"',
					...defaultTheme.fontFamily.mono,
				],
			},
			colors: {
				gemini: {
					primary: "var(--g-primary)",
					onPrimary: "var(--g-on-primary)",
					link: "var(--g-link)",
					glow: "var(--g-glow)",
					canvas: "var(--g-canvas)",
					surface: "var(--g-surface)",
					chip: "var(--g-chip)",
					ink: "var(--g-ink)",
					inkBlack: "var(--g-ink-black)",
					inkMuted: "var(--g-ink-muted)",
					inkIcon: "var(--g-ink-icon)",
					inkQuiet: "var(--g-ink-quiet)",
				},
			},
			borderRadius: {
				"g-sm": "20px",
				"g-md": "28px",
				"g-lg": "32px",
				"g-xl": "40px",
			},
			boxShadow: {
				"g-1": "var(--g-shadow-1)",
				"g-2": "var(--g-shadow-2)",
			},
		},
	},
	plugins: [require("@tailwindcss/typography")],
};
