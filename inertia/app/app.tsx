/// <reference path="../../adonisrc.ts" />
/// <reference path="../../config/inertia.ts" />

import '@fontsource/asap/latin-400.css'
import '@fontsource/barlow/latin-400.css'
import '../css/app.css'
import { createRoot } from 'react-dom/client'
import { createInertiaApp } from '@inertiajs/react'
import { resolvePageComponent } from '@adonisjs/inertia/helpers'
import { AppProviders } from '~/components/app_providers'

const appName = import.meta.env.VITE_APP_NAME || '3D Model Generator'

createInertiaApp({
  progress: { color: '#5468FF' },

  title: (title) => `${title} - ${appName}`,

  resolve: (name) => {
    return resolvePageComponent(`../pages/${name}.tsx`, import.meta.glob('../pages/**/*.tsx'))
  },

  setup({ el, App, props }) {
    createRoot(el).render(
      <AppProviders>
        <App {...props} />
      </AppProviders>
    )
  },
})
