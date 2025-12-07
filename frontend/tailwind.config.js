/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                quantum: {
                    dark: '#0f172a',
                    light: '#38bdf8',
                    accent: '#c084fc',
                    surface: '#1e293b'
                }
            }
        },
    },
    plugins: [],
}
