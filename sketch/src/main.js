import { sketch } from './sketch.js'

const app = document.querySelector('#app')
function fit() {
  app.style.setProperty('--scale', Math.min(innerWidth / 360, innerHeight / 800))
}
fit()
addEventListener('resize', fit)

const status = document.createElement('div')
status.setAttribute('role', 'status')
const key = 'violet.sketchbook.1'
let timer
sketch(app, {
  load() {
    try {
      return JSON.parse(localStorage.getItem(key) || '[]')
        .filter(src => typeof src === 'string' && src.startsWith('data:image/png;base64,iVBOR'))
    } catch {
      return []
    }
  },
  save(pages) {
    try {
      localStorage.setItem(key, JSON.stringify(pages))
      status.textContent = 'Saved on this device'
    } catch {
      status.textContent = 'Saved for this session only'
    }
    clearTimeout(timer)
    timer = setTimeout(() => { status.textContent = '' }, 1800)
  },
})
app.append(status)
