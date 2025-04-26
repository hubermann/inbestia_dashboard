// Entry point for the build script in your package.json
import "@hotwired/turbo-rails"
import "./controllers"
import "./channels"

// Importar Chartkick y Chart.js
import Chartkick from "chartkick"
import Chart from "chart.js/auto"

// Registrar Chart.js como adaptador de Chartkick
Chartkick.use(Chart)

// Asegurarnos de que Chartkick esté disponible globalmente
window.Chartkick = Chartkick
