const db = require('../config/db');
const crypto = require('crypto');

// Valores fixos do sistema
const VALOR_CONSULTA = 31.00;
const COMISSAO_PLATAFORMA = 0.10;
const VALOR_PSICOLOGO = VALOR_CONSULTA - COMISSAO_PLATAFORMA;

/**
 * Gerar código PIX (simulado - em produção usar API real como Gerencianet, Mercado Pago, etc)
 */
function gerarCodigoPIX(valor, descricao, chavePix) {
  // Em produção, isso seria feito por uma API de pagamento real
  // Por enquanto, geramos um código PIX simulado
  const txid = crypto.randomBytes(16).toString('hex').toUpperCase();
  
  // Formato básico de PIX copia e cola (simulado)
  // Em produção, usar biblioteca como pix-payload ou API de pagamento
  const codigoPix = `00020126580014BR.GOV.BCB.PIX0136${chavePix}520400005303986540${valor.toFixed(2)}5802BR5925PSICOCARE CONSULTAS6009SAO PAULO62070503***6304${txid.substring(0, 4)}`;
  
  return {
    codigo: codigoPix,
    txid: txid,
    qrcode: `data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==` // QR Code simulado
  };
}

/**
 * Criar pagamento para um agendamento
 */
exports.criar = (req, res) => {
  const { agendamento_id } = req.body;
  const usuarioTokenId = req.usuario?.id;
  const role = req.usuario?.role;

  if (!agendamento_id) {
    return res.status(400).json({ erro: 'agendamento_id é obrigatório.' });
  }

  // Buscar agendamento
  db.query(
    'SELECT * FROM agendamentos WHERE id = ?',
    [agendamento_id],
    (err, agendamentos) => {
      if (err) {
        console.error('Erro ao buscar agendamento:', err);
        return res.status(500).json({ erro: 'Erro ao buscar agendamento.' });
      }

      if (!agendamentos || agendamentos.length === 0) {
        return res.status(404).json({ erro: 'Agendamento não encontrado.' });
      }

      const agendamento = agendamentos[0];

      // Verificar se o usuário tem permissão (paciente do agendamento ou admin)
      if (role === 'paciente' && agendamento.usuario_id !== usuarioTokenId) {
        return res.status(403).json({ erro: 'Você não tem permissão para criar pagamento para este agendamento.' });
      }

      // Verificar se já existe pagamento para este agendamento
      db.query(
        'SELECT * FROM pagamentos WHERE agendamento_id = ?',
        [agendamento_id],
        (err2, pagamentos) => {
          if (err2) {
            console.error('Erro ao verificar pagamento existente:', err2);
            return res.status(500).json({ erro: 'Erro ao verificar pagamento.' });
          }

          if (pagamentos && pagamentos.length > 0) {
            const pagamentoExistente = pagamentos[0];
            // Se já está pago, retornar o pagamento existente
            if (pagamentoExistente.status === 'pago') {
              return res.json(pagamentoExistente);
            }
            // Se está pendente, retornar para o usuário pagar
            return res.json(pagamentoExistente);
          }

          // Buscar dados do psicólogo para gerar PIX
          db.query(
            'SELECT id, nome, email FROM psicologos WHERE id = ?',
            [agendamento.profissional_id],
            (err3, psicologos) => {
              if (err3) {
                console.error('Erro ao buscar psicólogo:', err3);
                return res.status(500).json({ erro: 'Erro ao buscar psicólogo.' });
              }

              if (!psicologos || psicologos.length === 0) {
                return res.status(404).json({ erro: 'Psicólogo não encontrado.' });
              }

              const psicologo = psicologos[0];
              
              // Chave PIX da plataforma
              const chavePix = process.env.CHAVE_PIX || 'victor.ghion2@gmail.com';
              
              // Gerar código PIX
              const pixData = gerarCodigoPIX(
                VALOR_CONSULTA,
                `Consulta PsicoCare - ${psicologo.nome}`,
                chavePix
              );

              // Data de expiração (24 horas)
              const dataExpiracao = new Date();
              dataExpiracao.setHours(dataExpiracao.getHours() + 24);

              // Criar pagamento
              const sql = `
                INSERT INTO pagamentos (
                  agendamento_id, paciente_id, psicologo_id,
                  valor_total, valor_plataforma, valor_psicologo,
                  status, metodo_pagamento, codigo_pix, qrcode_pix, data_expiracao
                ) VALUES (?, ?, ?, ?, ?, ?, 'pendente', 'pix', ?, ?, ?)
              `;

              db.query(
                sql,
                [
                  agendamento_id,
                  agendamento.usuario_id,
                  agendamento.profissional_id,
                  VALOR_CONSULTA,
                  COMISSAO_PLATAFORMA,
                  VALOR_PSICOLOGO,
                  pixData.codigo,
                  pixData.qrcode,
                  dataExpiracao
                ],
                (err4, result) => {
                  if (err4) {
                    console.error('Erro ao criar pagamento:', err4);
                    return res.status(500).json({ erro: 'Erro ao criar pagamento.' });
                  }

                  // Atualizar agendamento com pagamento_id
                  db.query(
                    'UPDATE agendamentos SET pagamento_id = ?, pagamento_pendente = 1 WHERE id = ?',
                    [result.insertId, agendamento_id],
                    (err5) => {
                      if (err5) {
                        console.error('Erro ao atualizar agendamento:', err5);
                      }

                      // Buscar pagamento criado
                      db.query(
                        'SELECT * FROM pagamentos WHERE id = ?',
                        [result.insertId],
                        (err6, pagamentosCriados) => {
                          if (err6) {
                            console.error('Erro ao buscar pagamento criado:', err6);
                            return res.status(500).json({ erro: 'Erro ao buscar pagamento criado.' });
                          }

                          res.status(201).json(pagamentosCriados[0]);
                        }
                      );
                    }
                  );
                }
              );
            }
          );
        }
      );
    }
  );
};

/**
 * Verificar status do pagamento
 */
exports.verificarStatus = (req, res) => {
  const { pagamento_id } = req.params;
  const usuarioTokenId = req.usuario?.id;
  const role = req.usuario?.role;

  db.query(
    'SELECT * FROM pagamentos WHERE id = ?',
    [pagamento_id],
    (err, pagamentos) => {
      if (err) {
        console.error('Erro ao buscar pagamento:', err);
        return res.status(500).json({ erro: 'Erro ao buscar pagamento.' });
      }

      if (!pagamentos || pagamentos.length === 0) {
        return res.status(404).json({ erro: 'Pagamento não encontrado.' });
      }

      const pagamento = pagamentos[0];

      // Verificar permissão
      if (role === 'paciente' && pagamento.paciente_id !== usuarioTokenId) {
        return res.status(403).json({ erro: 'Você não tem permissão para ver este pagamento.' });
      }

      if (role === 'psicologo' && pagamento.psicologo_id !== usuarioTokenId) {
        return res.status(403).json({ erro: 'Você não tem permissão para ver este pagamento.' });
      }

      // Em produção, aqui verificaria o status real na API de pagamento
      // Por enquanto, retornamos o status do banco
      res.json(pagamento);
    }
  );
};

/**
 * Confirmar pagamento (webhook ou manual - apenas admin)
 */
exports.confirmarPagamento = (req, res) => {
  const { pagamento_id } = req.params;
  const role = req.usuario?.role;

  if (role !== 'admin') {
    return res.status(403).json({ erro: 'Apenas administradores podem confirmar pagamentos.' });
  }

  db.query(
    'SELECT * FROM pagamentos WHERE id = ?',
    [pagamento_id],
    (err, pagamentos) => {
      if (err) {
        console.error('Erro ao buscar pagamento:', err);
        return res.status(500).json({ erro: 'Erro ao buscar pagamento.' });
      }

      if (!pagamentos || pagamentos.length === 0) {
        return res.status(404).json({ erro: 'Pagamento não encontrado.' });
      }

      const pagamento = pagamentos[0];

      if (pagamento.status === 'pago') {
        return res.json({ mensagem: 'Pagamento já está confirmado.', pagamento });
      }

      // Atualizar status do pagamento
      db.query(
        'UPDATE pagamentos SET status = ?, data_pagamento = NOW() WHERE id = ?',
        ['pago', pagamento_id],
        (err2) => {
          if (err2) {
            console.error('Erro ao confirmar pagamento:', err2);
            return res.status(500).json({ erro: 'Erro ao confirmar pagamento.' });
          }

          // Atualizar agendamento
          db.query(
            'UPDATE agendamentos SET pagamento_pendente = 0 WHERE id = ?',
            [pagamento.agendamento_id],
            (err3) => {
              if (err3) {
                console.error('Erro ao atualizar agendamento:', err3);
              }
            }
          );

          // Criar transação de comissão
          db.query(
            'INSERT INTO transacoes (pagamento_id, tipo, valor, descricao, status) VALUES (?, ?, ?, ?, ?)',
            [pagamento_id, 'comissao', COMISSAO_PLATAFORMA, 'Comissão da plataforma', 'processado'],
            (err4) => {
              if (err4) {
                console.error('Erro ao criar transação:', err4);
              }
            }
          );

          // Buscar pagamento atualizado
          db.query(
            'SELECT * FROM pagamentos WHERE id = ?',
            [pagamento_id],
            (err5, pagamentosAtualizados) => {
              if (err5) {
                console.error('Erro ao buscar pagamento atualizado:', err5);
                return res.status(500).json({ erro: 'Erro ao buscar pagamento atualizado.' });
              }

              res.json({ mensagem: 'Pagamento confirmado com sucesso!', pagamento: pagamentosAtualizados[0] });
            }
          );
        }
      );
    }
  );
};

/**
 * Listar pagamentos do usuário
 */
exports.listar = (req, res) => {
  const usuarioTokenId = req.usuario?.id;
  const role = req.usuario?.role;

  let sql = '';
  let params = [];

  if (role === 'admin') {
    sql = 'SELECT * FROM pagamentos ORDER BY created_at DESC';
  } else if (role === 'paciente') {
    sql = 'SELECT * FROM pagamentos WHERE paciente_id = ? ORDER BY created_at DESC';
    params = [usuarioTokenId];
  } else if (role === 'psicologo') {
    sql = 'SELECT * FROM pagamentos WHERE psicologo_id = ? ORDER BY created_at DESC';
    params = [usuarioTokenId];
  } else {
    return res.status(403).json({ erro: 'Role não autorizado.' });
  }

  db.query(sql, params, (err, pagamentos) => {
    if (err) {
      console.error('Erro ao listar pagamentos:', err);
      return res.status(500).json({ erro: 'Erro ao listar pagamentos.' });
    }

    res.json(pagamentos || []);
  });
};

/**
 * Webhook para receber confirmação de pagamento (em produção, integrar com API real)
 */
exports.webhook = (req, res) => {
  // Em produção, validar assinatura do webhook da API de pagamento
  const { pagamento_id, status } = req.body;

  if (!pagamento_id || !status) {
    return res.status(400).json({ erro: 'pagamento_id e status são obrigatórios.' });
  }

  if (status === 'pago' || status === 'approved') {
    // Confirmar pagamento
    db.query(
      'UPDATE pagamentos SET status = ?, data_pagamento = NOW() WHERE id = ?',
      ['pago', pagamento_id],
      (err) => {
        if (err) {
          console.error('Erro ao confirmar pagamento via webhook:', err);
          return res.status(500).json({ erro: 'Erro ao confirmar pagamento.' });
        }

        // Buscar pagamento para atualizar agendamento
        db.query(
          'SELECT * FROM pagamentos WHERE id = ?',
          [pagamento_id],
          (err2, pagamentos) => {
            if (!err2 && pagamentos && pagamentos.length > 0) {
              const pagamento = pagamentos[0];
              db.query(
                'UPDATE agendamentos SET pagamento_pendente = 0 WHERE id = ?',
                [pagamento.agendamento_id]
              );
            }
          }
        );

        res.json({ ok: true, mensagem: 'Pagamento confirmado via webhook.' });
      }
    );
  } else {
    res.json({ ok: true, mensagem: 'Status recebido, mas não é pago.' });
  }
};

