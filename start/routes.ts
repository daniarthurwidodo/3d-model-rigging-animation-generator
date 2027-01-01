/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import router from '@adonisjs/core/services/router'

const HealthController = () => import('#controllers/health_controller')

router.on('/').renderInertia('home')
router.get('/api/health', [HealthController])
