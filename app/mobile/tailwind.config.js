/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        paper: "#f6f4ef",
        surface: "#ffffff",
        ink: "#211e19",
        muted: "#8c8578",
        accent: "#4f7a66",
        "accent-ink": "#3c5e4f",
        "accent-soft": "#e6ede8",
        danger: "#b0573e",
        warn: "#8c7a2f",
        chrome: "#efede8",
        "learning-bg": "#f2ecd6",
        "new-bg": "#f1efe9",
      },
      fontFamily: {
        sans: ["HankenGrotesk_400Regular"],
        "sans-medium": ["HankenGrotesk_500Medium"],
        "sans-semibold": ["HankenGrotesk_600SemiBold"],
        "sans-bold": ["HankenGrotesk_700Bold"],
        display: ["Newsreader_400Regular"],
        "display-medium": ["Newsreader_500Medium"],
      },
      borderRadius: {
        btn: "9px",
        "btn-lg": "11px",
        card: "14px",
        sheet: "18px",
        pill: "9999px",
      },
    },
  },
  plugins: [],
};
