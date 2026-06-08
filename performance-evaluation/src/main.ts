import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import router from './router'
import App from './App.vue'
import './style.css'
import { SCHOOL_PROFILE } from './config/school'

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.use(ElementPlus)
document.title = `${SCHOOL_PROFILE.fullName}${SCHOOL_PROFILE.collegeName}${SCHOOL_PROFILE.systemName}`
app.mount('#app')
