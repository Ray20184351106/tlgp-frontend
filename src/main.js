import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import Icon from './components/icons/Icon.vue'

const app = createApp(App)

// 注册图标组件
app.component('Icon', Icon)

app.use(createPinia())
app.use(router)

app.mount('#app')
