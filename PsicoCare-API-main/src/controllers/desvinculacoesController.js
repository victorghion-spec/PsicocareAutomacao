const db = require('../config/db');

/**
 * Desvincular psicólogo (apenas admin)
 */
exports.desvincular = (req, res) => {
  const { psicologo_id, motivo, gravidade, observacoes } = req.body;
  const adminId = req.usuario?.id;
  const role = req.usuario?.role;

  if (role !== 'admin') {
    return res.status(403).json({ erro: 'Apenas administradores podem desvincular psicólogos.' });
  }

  if (!psicologo_id || !motivo) {
    return res.status(400).json({ erro: 'psicologo_id e motivo são obrigatórios.' });
  }

  // Verificar se o psicólogo existe
  db.query(
    'SELECT * FROM psicologos WHERE id = ?',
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

      // Registrar desvinculação
      const sql = `
        INSERT INTO desvinculacoes_psicologos (
          psicologo_id, motivo, gravidade, admin_id, observacoes
        ) VALUES (?, ?, ?, ?, ?)
      `;

      db.query(
        sql,
        [
          psicologo_id,
          motivo,
          gravidade || 'grave',
          adminId,
          observacoes || null
        ],
        (err2, result) => {
          if (err2) {
            console.error('Erro ao registrar desvinculação:', err2);
            return res.status(500).json({ erro: 'Erro ao registrar desvinculação.' });
          }

          // Atualizar psicólogo (desaprovar e adicionar motivo)
          db.query(
            'UPDATE psicologos SET aprovado = 0, motivo_desvinculacao = ?, data_desvinculacao = NOW() WHERE id = ?',
            [motivo, psicologo_id],
            (err3) => {
              if (err3) {
                console.error('Erro ao atualizar psicólogo:', err3);
                return res.status(500).json({ erro: 'Erro ao atualizar psicólogo.' });
              }

              // Buscar desvinculação criada
              db.query(
                'SELECT * FROM desvinculacoes_psicologos WHERE id = ?',
                [result.insertId],
                (err4, desvinculacoes) => {
                  if (err4) {
                    console.error('Erro ao buscar desvinculação:', err4);
                    return res.status(500).json({ erro: 'Erro ao buscar desvinculação.' });
                  }

                  res.status(201).json({
                    mensagem: 'Psicólogo desvinculado com sucesso.',
                    desvinculacao: desvinculacoes[0]
                  });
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
 * Listar desvinculações (apenas admin)
 */
exports.listar = (req, res) => {
  const role = req.usuario?.role;

  if (role !== 'admin') {
    return res.status(403).json({ erro: 'Apenas administradores podem ver desvinculações.' });
  }

  const sql = `
    SELECT 
      d.*,
      p.nome AS psicologo_nome,
      p.email AS psicologo_email,
      p.crp AS psicologo_crp,
      a.nome AS admin_nome
    FROM desvinculacoes_psicologos d
    LEFT JOIN psicologos p ON p.id = d.psicologo_id
    LEFT JOIN administradores a ON a.id = d.admin_id
    ORDER BY d.data_desvinculacao DESC
  `;

  db.query(sql, (err, desvinculacoes) => {
    if (err) {
      console.error('Erro ao listar desvinculações:', err);
      return res.status(500).json({ erro: 'Erro ao listar desvinculações.' });
    }

    res.json(desvinculacoes || []);
  });
};

/**
 * Obter detalhes de uma desvinculação (apenas admin)
 */
exports.obter = (req, res) => {
  const { id } = req.params;
  const role = req.usuario?.role;

  if (role !== 'admin') {
    return res.status(403).json({ erro: 'Apenas administradores podem ver desvinculações.' });
  }

  const sql = `
    SELECT 
      d.*,
      p.nome AS psicologo_nome,
      p.email AS psicologo_email,
      p.crp AS psicologo_crp,
      a.nome AS admin_nome
    FROM desvinculacoes_psicologos d
    LEFT JOIN psicologos p ON p.id = d.psicologo_id
    LEFT JOIN administradores a ON a.id = d.admin_id
    WHERE d.id = ?
  `;

  db.query(sql, [id], (err, desvinculacoes) => {
    if (err) {
      console.error('Erro ao buscar desvinculação:', err);
      return res.status(500).json({ erro: 'Erro ao buscar desvinculação.' });
    }

    if (!desvinculacoes || desvinculacoes.length === 0) {
      return res.status(404).json({ erro: 'Desvinculação não encontrada.' });
    }

    res.json(desvinculacoes[0]);
  });
};

