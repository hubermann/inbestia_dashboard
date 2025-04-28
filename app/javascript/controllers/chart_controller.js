import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["chart", "selector"]
  static values = {
    baseUrl: String,
    symbol: String
  }
  
  connect() {
    this.loadChart()
  }
  
  loadChart() {
    const timeframe = this.selectorTarget.value
    const url = `${this.baseUrlValue}?symbol=${this.symbolValue}&timeframe=${timeframe}`
    
    fetch(url)
      .then(response => response.json())
      .then(data => {
        // Renderizar el gráfico con los nuevos datos
        // Usando bibliotecas como Chart.js
      })
  }
  
  updateTimeframe() {
    this.loadChart()
  }
}