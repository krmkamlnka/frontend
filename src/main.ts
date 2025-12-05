import {createApp} from 'vue'
import './style.css'
import App from './App.vue'
import router from "@/router/router.ts";
import {createPinia} from "pinia";
import {useUserStore} from "@/stores/userStore.ts";

const app = createApp(App)

const pinia = createPinia();
app.use(pinia)

const userStore = useUserStore();
userStore.checkAuth().finally(()=>{
    app.use(router)
    app.mount('#app')

});
