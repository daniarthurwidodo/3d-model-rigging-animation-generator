import '@fontsource/asap/latin-400.css'
import '@fontsource/barlow/latin-400.css'
import './css/app.css'
import type { ComponentType } from 'react'
import { createRoot } from 'react-dom/client'
import { createInertiaApp } from '@inertiajs/react'
import { resolvePageComponent } from '@adonisjs/inertia/helpers'
import { AppProviders } from '~/components/app_providers'

const appName = import.meta.env.VITE_APP_NAME || '3D Model Generator'

createInertiaApp({
  progress: { color: '#5468FF' },

  title: (title) => `${title} - ${appName}`,

  resolve: async (name) => {
    const pages = import.meta.glob<{ default: ComponentType }>('./pages/**/*.tsx')
    const page = await resolvePageComponent(`./pages/${name}.tsx`, pages)
    return page.default
  },

  setup({ el, App, props }) {
    createRoot(el).render(
      <AppProviders>
        <App {...props} />
      </AppProviders>
    )
  },
})
