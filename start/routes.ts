/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| Pages are defined here. Each module defines its own API routes.
|
*/

import router from '@adonisjs/core/services/router'
import '#modules/estimates/routes'
import '#modules/health/routes'

router.on('/').renderInertia('home', {})
