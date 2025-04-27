module.exports = {
  content: [
    "./app/**/*.html.erb",
    "./app/helpers/**/*.rb",
    "./app/javascript/**/*.js",
    "./app/assets/stylesheets/**/*.css",
    "./app/assets/builds/**/*.css",
    "./app/assets/tailwind/**/*.css",
    "./app/views/**/*.erb" 
  ],
  // Temporalmente removemos la safelist para probar
  // safelist: [
  //   'py-2', 'px-4', 'bg-blue-500', 'text-white', 'font-semibold',
  //   'rounded-lg', 'shadow-md', 'hover:bg-blue-700',
  //   'focus:outline-none', 'focus:ring-2', 'focus:ring-blue-400', 'focus:ring-opacity-75'
  // ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter var', ...require('tailwindcss/defaultTheme').fontFamily.sans],
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/aspect-ratio'),
    require('@tailwindcss/typography'),
  ]
}
