import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { Provider } from "react-redux"
import { store } from './redux/app/store.js'
import { Toaster } from "@/components/ui/toaster"
import { LangProvider } from './i18n/index.jsx'


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <LangProvider>
      <Provider store={store}>
        <App />
        <Toaster />
      </Provider>
    </LangProvider>
  </StrictMode>,
)
