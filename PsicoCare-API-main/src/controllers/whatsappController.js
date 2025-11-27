const db = require('../config/db');

/**
 * Gerar link do WhatsApp
 */
exports.gerarLink = (req, res) => {
  const { telefone, mensagem } = req.body;
  const usuarioTokenId = req.usuario?.id;
  const role = req.usuario?.role;

  if (!telefone) {
    return res.status(400).json({ erro: 'telefone é obrigatório.' });
  }

  // Remover caracteres não numéricos
  const telefoneLimpo = telefone.replace(/\D/g, '');

  // Validar formato (deve ter 10 ou 11 dígitos - DDD + número)
  if (telefoneLimpo.length < 10 || telefoneLimpo.length > 11) {
    return res.status(400).json({ erro: 'Telefone inválido. Use o formato: (DDD) + número (10 ou 11 dígitos).' });
  }

  // Mensagem padrão se não fornecida
  const mensagemFinal = mensagem || 'Olá! Gostaria de entrar em contato sobre a consulta no PsicoCare.';

  // Codificar mensagem para URL
  const mensagemEncoded = encodeURIComponent(mensagemFinal);

  // Gerar link do WhatsApp
  // Formato: https://wa.me/5511999999999?text=mensagem
  const linkWhatsApp = `https://wa.me/55${telefoneLimpo}?text=${mensagemEncoded}`;

  res.json({
    link: linkWhatsApp,
    telefone: telefoneLimpo,
    mensagem: mensagemFinal
  });
};

/**
 * Obter link do WhatsApp de um psicólogo
 */
exports.obterLinkPsicologo = (req, res) => {
  const { psicologo_id } = req.params;
  const usuarioTokenId = req.usuario?.id;
  const role = req.usuario?.role;

  // Buscar psicólogo
  db.query(
    'SELECT id, nome, telefone, link_whatsapp FROM psicologos WHERE id = ?',
    [psicologo_id],
    (err, psicologos) => {
      if (err) {
        console.error('Erro ao buscar psicólogo:', err);
        return res.status(500).json({ erro: 'Erro ao buscar psicólogo.' });
      }

      if (!psicologos || psicologos.length === 0) {
        return res.status(404).json({ erro: 'Psicólogo não encontrado.' });
      }

      const psicologo = psicologos[0];

      // Se já tem link_whatsapp, retornar
      if (psicologo.link_whatsapp) {
        return res.json({
          link: psicologo.link_whatsapp,
          telefone: psicologo.telefone,
          nome: psicologo.nome
        });
      }

      // Se tem telefone, gerar link
      if (psicologo.telefone) {
        const telefoneLimpo = psicologo.telefone.replace(/\D/g, '');
        const mensagemPadrao = `Olá ${psicologo.nome}! Gostaria de entrar em contato sobre uma consulta no PsicoCare.`;
        const mensagemEncoded = encodeURIComponent(mensagemPadrao);
        const linkWhatsApp = `https://wa.me/55${telefoneLimpo}?text=${mensagemEncoded}`;

        return res.json({
          link: linkWhatsApp,
          telefone: telefoneLimpo,
          nome: psicologo.nome
        });
      }

      return res.status(404).json({ erro: 'Psicólogo não possui telefone ou link do WhatsApp cadastrado.' });
    }
  );
};

/**
 * Obter link do WhatsApp de um paciente
 */
exports.obterLinkPaciente = (req, res) => {
  const { paciente_id } = req.params;
  const usuarioTokenId = req.usuario?.id;
  const role = req.usuario?.role;

  // Apenas psicólogos e admins podem ver link do paciente
  if (role !== 'psicologo' && role !== 'admin') {
    return res.status(403).json({ erro: 'Você não tem permissão para ver o link do WhatsApp do paciente.' });
  }

  // Buscar paciente
  db.query(
    'SELECT id, nome, telefone, link_whatsapp FROM pacientes WHERE id = ?',
    [paciente_id],
    (err, pacientes) => {
      if (err) {
        console.error('Erro ao buscar paciente:', err);
        return res.status(500).json({ erro: 'Erro ao buscar paciente.' });
      }

      if (!pacientes || pacientes.length === 0) {
        return res.status(404).json({ erro: 'Paciente não encontrado.' });
      }

      const paciente = pacientes[0];

      // Se já tem link_whatsapp, retornar
      if (paciente.link_whatsapp) {
        return res.json({
          link: paciente.link_whatsapp,
          telefone: paciente.telefone,
          nome: paciente.nome
        });
      }

      // Se tem telefone, gerar link
      if (paciente.telefone) {
        const telefoneLimpo = paciente.telefone.replace(/\D/g, '');
        const mensagemPadrao = `Olá ${paciente.nome}! Gostaria de entrar em contato sobre sua consulta no PsicoCare.`;
        const mensagemEncoded = encodeURIComponent(mensagemPadrao);
        const linkWhatsApp = `https://wa.me/55${telefoneLimpo}?text=${mensagemEncoded}`;

        return res.json({
          link: linkWhatsApp,
          telefone: telefoneLimpo,
          nome: paciente.nome
        });
      }

      return res.status(404).json({ erro: 'Paciente não possui telefone ou link do WhatsApp cadastrado.' });
    }
  );
};

