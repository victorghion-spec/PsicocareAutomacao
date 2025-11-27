const express = require('express');
const router = express.Router();
const desvinculacoesController = require('../controllers/desvinculacoesController');
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');

// Desvincular psicólogo (apenas admin)
router.post('/', auth, authorize(['admin']), desvinculacoesController.desvincular);

// Listar desvinculações (apenas admin)
router.get('/', auth, authorize(['admin']), desvinculacoesController.listar);

// Obter detalhes de uma desvinculação (apenas admin)
router.get('/:id', auth, authorize(['admin']), desvinculacoesController.obter);

module.exports = router;

