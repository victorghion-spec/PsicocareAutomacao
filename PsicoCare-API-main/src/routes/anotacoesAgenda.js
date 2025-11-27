const express = require('express');
const router = express.Router();
const anotacoesAgendaController = require('../controllers/anotacoesAgendaController');
const auth = require('../middleware/auth');

// Criar anotação
router.post('/', auth, anotacoesAgendaController.criar);

// Listar anotações de um agendamento
router.get('/agendamento/:agendamento_id', auth, anotacoesAgendaController.listarPorAgendamento);

// Atualizar anotação
router.put('/:id', auth, anotacoesAgendaController.atualizar);

// Deletar anotação
router.delete('/:id', auth, anotacoesAgendaController.deletar);

module.exports = router;

