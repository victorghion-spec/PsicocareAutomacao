const db = require('../config/db');

/**
 * Criar anotação na agenda
 */
exports.criar = (req, res) => {
  const { agendamento_id, titulo, conteudo, aviso_cobranca } = req.body;
  const usuarioTokenId = req.usuario?.id;
  const role = req.usuario?.role;

  if (!agendamento_id || !conteudo) {
    return res.status(400).json({ erro: 'agendamento_id e conteudo são obrigatórios.' });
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

      // Determinar tipo e verificar permissão
      let tipo = 'sistema';
      if (role === 'psicologo' && agendamento.profissional_id === usuarioTokenId) {
        tipo = 'psicologo';
      } else if (role === 'paciente' && agendamento.usuario_id === usuarioTokenId) {
        tipo = 'paciente';
      } else if (role !== 'admin') {
        return res.status(403).json({ erro: 'Você não tem permissão para criar anotação neste agendamento.' });
      }

      // Criar anotação
      const sql = `
        INSERT INTO anotacoes_agenda (
          agendamento_id, psicologo_id, paciente_id, tipo, titulo, conteudo, aviso_cobranca
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `;

      db.query(
        sql,
        [
          agendamento_id,
          agendamento.profissional_id,
          agendamento.usuario_id,
          tipo,
          titulo || null,
          conteudo,
          aviso_cobranca ? 1 : 0
        ],
        (err2, result) => {
          if (err2) {
            console.error('Erro ao criar anotação:', err2);
            return res.status(500).json({ erro: 'Erro ao criar anotação.' });
          }

          // Buscar anotação criada
          db.query(
            'SELECT * FROM anotacoes_agenda WHERE id = ?',
            [result.insertId],
            (err3, anotacoes) => {
              if (err3) {
                console.error('Erro ao buscar anotação criada:', err3);
                return res.status(500).json({ erro: 'Erro ao buscar anotação criada.' });
              }

              res.status(201).json(anotacoes[0]);
            }
          );
        }
      );
    }
  );
};

/**
 * Listar anotações de um agendamento
 */
exports.listarPorAgendamento = (req, res) => {
  const { agendamento_id } = req.params;
  const usuarioTokenId = req.usuario?.id;
  const role = req.usuario?.role;

  // Buscar agendamento para verificar permissão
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

      // Verificar permissão
      if (role === 'paciente' && agendamento.usuario_id !== usuarioTokenId) {
        return res.status(403).json({ erro: 'Você não tem permissão para ver anotações deste agendamento.' });
      }

      if (role === 'psicologo' && agendamento.profissional_id !== usuarioTokenId) {
        return res.status(403).json({ erro: 'Você não tem permissão para ver anotações deste agendamento.' });
      }

      // Buscar anotações
      db.query(
        'SELECT * FROM anotacoes_agenda WHERE agendamento_id = ? ORDER BY created_at DESC',
        [agendamento_id],
        (err2, anotacoes) => {
          if (err2) {
            console.error('Erro ao listar anotações:', err2);
            return res.status(500).json({ erro: 'Erro ao listar anotações.' });
          }

          res.json(anotacoes || []);
        }
      );
    }
  );
};

/**
 * Atualizar anotação
 */
exports.atualizar = (req, res) => {
  const { id } = req.params;
  const { titulo, conteudo, aviso_cobranca } = req.body;
  const usuarioTokenId = req.usuario?.id;
  const role = req.usuario?.role;

  // Buscar anotação
  db.query(
    'SELECT * FROM anotacoes_agenda WHERE id = ?',
    [id],
    (err, anotacoes) => {
      if (err) {
        console.error('Erro ao buscar anotação:', err);
        return res.status(500).json({ erro: 'Erro ao buscar anotação.' });
      }

      if (!anotacoes || anotacoes.length === 0) {
        return res.status(404).json({ erro: 'Anotação não encontrada.' });
      }

      const anotacao = anotacoes[0];

      // Verificar permissão (apenas quem criou ou admin pode editar)
      if (role !== 'admin') {
        if (anotacao.tipo === 'psicologo' && role !== 'psicologo') {
          return res.status(403).json({ erro: 'Você não tem permissão para editar esta anotação.' });
        }
        if (anotacao.tipo === 'paciente' && role !== 'paciente') {
          return res.status(403).json({ erro: 'Você não tem permissão para editar esta anotação.' });
        }
      }

      // Atualizar anotação
      const updates = [];
      const values = [];

      if (titulo !== undefined) {
        updates.push('titulo=?');
        values.push(titulo);
      }
      if (conteudo !== undefined) {
        updates.push('conteudo=?');
        values.push(conteudo);
      }
      if (aviso_cobranca !== undefined) {
        updates.push('aviso_cobranca=?');
        values.push(aviso_cobranca ? 1 : 0);
      }

      if (updates.length === 0) {
        return res.status(400).json({ erro: 'Nenhum campo válido para atualizar.' });
      }

      values.push(id);
      const sql = `UPDATE anotacoes_agenda SET ${updates.join(', ')}, updated_at = NOW() WHERE id = ?`;

      db.query(sql, values, (err2) => {
        if (err2) {
          console.error('Erro ao atualizar anotação:', err2);
          return res.status(500).json({ erro: 'Erro ao atualizar anotação.' });
        }

        // Buscar anotação atualizada
        db.query(
          'SELECT * FROM anotacoes_agenda WHERE id = ?',
          [id],
          (err3, anotacoesAtualizadas) => {
            if (err3) {
              console.error('Erro ao buscar anotação atualizada:', err3);
              return res.status(500).json({ erro: 'Erro ao buscar anotação atualizada.' });
            }

            res.json(anotacoesAtualizadas[0]);
          }
        );
      });
    }
  );
};

/**
 * Deletar anotação
 */
exports.deletar = (req, res) => {
  const { id } = req.params;
  const usuarioTokenId = req.usuario?.id;
  const role = req.usuario?.role;

  // Buscar anotação
  db.query(
    'SELECT * FROM anotacoes_agenda WHERE id = ?',
    [id],
    (err, anotacoes) => {
      if (err) {
        console.error('Erro ao buscar anotação:', err);
        return res.status(500).json({ erro: 'Erro ao buscar anotação.' });
      }

      if (!anotacoes || anotacoes.length === 0) {
        return res.status(404).json({ erro: 'Anotação não encontrada.' });
      }

      const anotacao = anotacoes[0];

      // Verificar permissão (apenas quem criou ou admin pode deletar)
      if (role !== 'admin') {
        if (anotacao.tipo === 'psicologo' && role !== 'psicologo') {
          return res.status(403).json({ erro: 'Você não tem permissão para deletar esta anotação.' });
        }
        if (anotacao.tipo === 'paciente' && role !== 'paciente') {
          return res.status(403).json({ erro: 'Você não tem permissão para deletar esta anotação.' });
        }
      }

      // Deletar anotação
      db.query('DELETE FROM anotacoes_agenda WHERE id = ?', [id], (err2) => {
        if (err2) {
          console.error('Erro ao deletar anotação:', err2);
          return res.status(500).json({ erro: 'Erro ao deletar anotação.' });
        }

        res.json({ mensagem: 'Anotação deletada com sucesso.' });
      });
    }
  );
};

