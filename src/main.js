import { createApp } from 'vue'
import VueAxios from 'vue-axios'
import axios from 'axios'
import App from './App.vue'
import { createPinia } from 'pinia'
import router from './router'

import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/display.css'

import PrimeVue from 'primevue/config';
import Aura from '@primevue/themes/aura';
import { definePreset } from '@primevue/themes';

import 'primeicons/primeicons.css'
import './styles/tokens.css'
import './assets/main.css'
import './styles/cabinet.css'

const MedicalPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50:  '{cyan.50}',
      100: '{cyan.100}',
      200: '{cyan.200}',
      300: '{cyan.300}',
      400: '{cyan.400}',
      500: '{cyan.500}',
      600: '{cyan.600}',
      700: '{cyan.700}',
      800: '{cyan.800}',
      900: '{cyan.900}',
      950: '{cyan.950}',
    },
    colorScheme: {
      light: {
        primary: {
          color: '#0E7490',
          contrastColor: '#ffffff',
          hoverColor: '#0891B2',
          activeColor: '#155E75',
        },
        highlight: {
          background: '#ECFEFF',
          focusBackground: '#CFFAFE',
          color: '#0E7490',
          focusColor: '#155E75',
        },
      },
    },
  },
});

const pinia = createPinia()

createApp(App)
  .use(router)
  .use(pinia)
  .use(ElementPlus)
  .use(PrimeVue, {
    theme: {
      preset: MedicalPreset,
      options: {
        darkModeSelector: '.dark-mode',
        cssLayer: false,
      },
    },
  })
  .use(VueAxios, axios)
  .mount('#app')
