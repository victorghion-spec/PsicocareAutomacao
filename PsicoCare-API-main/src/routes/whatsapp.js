const express = require('express');
const router = express.Router();
const whatsappController = require('../controllers/whatsappController');
const auth = require('../middleware/auth');

// Gerar link do WhatsApp
router.post('/link', auth, whatsappController.gerarLink);

// Obter link do WhatsApp de um psicólogo
router.get('/psicologo/:psicologo_id', auth, whatsappController.obterLinkPsicologo);

// Obter link do WhatsApp de um paciente (apenas psicólogos e admins)
router.get('/paciente/:paciente_id', auth, whatsappController.obterLinkPaciente);

module.exports = router;

