/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all of your component files.
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./source/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      spacing: {
        'xxxs': '2px',
        'xxs': '4px',
        'xs': '6px',
        'sm': '8px',
        'md': '12px',
        'lg': '16px',
        'xl': '20px',
        'xxl': '24px',
        'xxxl': '32px',
        'huge': '40px',
        'giant': '48px',
        'massive': '64px',
      },
      borderRadius: {
        'none': '0px',
        'xs': '4px',
        'sm': '6px',
        'md': '10px',
        'lg': '14px',
        'xl': '20px',
        'xxl': '28px',
        'pill': '999px',
        'full': '9999px',
      },
      fontSize: {
        'xxxs': '10px',
        'xxs': '12px',
        'xs': '13px',
        'sm': '14px',
        'md': '16px',
        'lg': '18px',
        'xl': '20px',
        'xxl': '24px',
        'xxxl': '28px',
        'displaySm': '32px',
        'displayMd': '40px',
        'displayLg': '48px',
      },
      fontWeight: {
        'light': '300',
        'regular': '400',
        'medium': '500',
        'semibold': '600',
        'bold': '700',
        'heavy': '800',
      }
    },
  },
  plugins: [],
}
