import router from '@adonisjs/core/services/router'

const EstimatesController = () => import('./estimates_controller.js')

router.post('/api/estimates', [EstimatesController])
