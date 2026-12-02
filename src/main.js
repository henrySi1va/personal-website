import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'
import DoorbellPage from './pages/DoorbellPage.vue'

// One-off page: Caddy and Vite both serve index.html for unknown paths,
// so /doorbell loads this app and we pick the component here.
const isDoorbell = location.pathname.replace(/\/$/, '') === '/doorbell'

createApp(isDoorbell ? DoorbellPage : App).mount('#app')
