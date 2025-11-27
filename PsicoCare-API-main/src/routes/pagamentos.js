const express = require('express');
const router = express.Router();
const pagamentosController = require('../controllers/pagamentosController');
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');

// Criar pagamento (paciente ou admin)
router.post('/', auth, pagamentosController.criar);

// Listar pagamentos
router.get('/', auth, pagamentosController.listar);

// Verificar status do pagamento
router.get('/:pagamento_id', auth, pagamentosController.verificarStatus);

// Confirmar pagamento (apenas admin)
router.post('/:pagamento_id/confirmar', auth, authorize(['admin']), pagamentosController.confirmarPagamento);

// Webhook para receber confirmação de pagamento (sem autenticação, mas validar em produção)
router.post('/webhook', pagamentosController.webhook);

module.exports = router;

