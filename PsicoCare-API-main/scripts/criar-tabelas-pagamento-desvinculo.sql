-- ============================================
-- Script para criar tabelas de pagamento e desvinculo
-- Execute no phpMyAdmin ou MySQL
-- ============================================

USE psicocare;

-- Tabela de pagamentos
CREATE TABLE IF NOT EXISTS pagamentos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  agendamento_id INT NOT NULL,
  paciente_id INT NOT NULL,
  psicologo_id INT NOT NULL,
  valor_total DECIMAL(10, 2) NOT NULL DEFAULT 31.00 COMMENT 'Valor total da consulta (R$ 31,00)',
  valor_plataforma DECIMAL(10, 2) NOT NULL DEFAULT 0.10 COMMENT 'Comissão da plataforma (R$ 0,10)',
  valor_psicologo DECIMAL(10, 2) NOT NULL DEFAULT 30.90 COMMENT 'Valor que o psicólogo recebe (R$ 30,90)',
  status ENUM('pendente', 'pago', 'cancelado', 'reembolsado') DEFAULT 'pendente',
  metodo_pagamento ENUM('pix', 'cartao', 'boleto') DEFAULT 'pix',
  codigo_pix VARCHAR(500) DEFAULT NULL COMMENT 'Código PIX copia e cola',
  qrcode_pix TEXT DEFAULT NULL COMMENT 'QR Code PIX em base64',
  data_pagamento DATETIME DEFAULT NULL,
  data_expiracao DATETIME DEFAULT NULL COMMENT 'Data de expiração do PIX (geralmente 24h)',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_pagamento_agendamento FOREIGN KEY (agendamento_id) REFERENCES agendamentos(id) ON DELETE CASCADE,
  CONSTRAINT fk_pagamento_paciente FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE,
  CONSTRAINT fk_pagamento_psicologo FOREIGN KEY (psicologo_id) REFERENCES psicologos(id) ON DELETE CASCADE,
  INDEX idx_pagamento_status (status),
  INDEX idx_pagamento_paciente (paciente_id),
  INDEX idx_pagamento_psicologo (psicologo_id)
);

-- Tabela de transações (histórico de todas as transações)
CREATE TABLE IF NOT EXISTS transacoes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  pagamento_id INT NOT NULL,
  tipo ENUM('pagamento', 'comissao', 'reembolso') DEFAULT 'pagamento',
  valor DECIMAL(10, 2) NOT NULL,
  descricao TEXT,
  status ENUM('pendente', 'processado', 'falhou') DEFAULT 'pendente',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_transacao_pagamento FOREIGN KEY (pagamento_id) REFERENCES pagamentos(id) ON DELETE CASCADE,
  INDEX idx_transacao_status (status)
);

-- Tabela de desvinculações de psicólogos
CREATE TABLE IF NOT EXISTS desvinculacoes_psicologos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  psicologo_id INT NOT NULL,
  motivo TEXT NOT NULL COMMENT 'Motivo da desvinculação',
  gravidade ENUM('leve', 'media', 'grave', 'muito_grave') DEFAULT 'grave',
  admin_id INT NOT NULL COMMENT 'ID do administrador que realizou a desvinculação',
  data_desvinculacao DATETIME DEFAULT CURRENT_TIMESTAMP,
  observacoes TEXT,
  CONSTRAINT fk_desvinculo_psicologo FOREIGN KEY (psicologo_id) REFERENCES psicologos(id) ON DELETE CASCADE,
  CONSTRAINT fk_desvinculo_admin FOREIGN KEY (admin_id) REFERENCES administradores(id) ON DELETE CASCADE,
  INDEX idx_desvinculo_psicologo (psicologo_id)
);

-- Adicionar campo de pagamento_pendente na tabela agendamentos (se não existir)
-- Nota: MySQL não suporta IF NOT EXISTS em ALTER TABLE, então verifique manualmente ou ignore erros
ALTER TABLE agendamentos 
ADD COLUMN pagamento_pendente TINYINT(1) DEFAULT 1 COMMENT 'Indica se o pagamento está pendente';

ALTER TABLE agendamentos 
ADD COLUMN pagamento_id INT DEFAULT NULL COMMENT 'ID do pagamento associado';

-- Adicionar constraint (pode dar erro se já existir)
ALTER TABLE agendamentos 
ADD CONSTRAINT fk_agendamento_pagamento FOREIGN KEY (pagamento_id) REFERENCES pagamentos(id) ON DELETE SET NULL;

-- Tabela de anotações da agenda (para psicólogos e pacientes)
CREATE TABLE IF NOT EXISTS anotacoes_agenda (
  id INT AUTO_INCREMENT PRIMARY KEY,
  agendamento_id INT NOT NULL,
  psicologo_id INT NOT NULL,
  paciente_id INT NOT NULL,
  tipo ENUM('psicologo', 'paciente', 'sistema') DEFAULT 'sistema',
  titulo VARCHAR(255),
  conteudo TEXT NOT NULL,
  aviso_cobranca TINYINT(1) DEFAULT 0 COMMENT 'Indica se há aviso de cobrança',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_anotacao_agendamento FOREIGN KEY (agendamento_id) REFERENCES agendamentos(id) ON DELETE CASCADE,
  CONSTRAINT fk_anotacao_psicologo FOREIGN KEY (psicologo_id) REFERENCES psicologos(id) ON DELETE CASCADE,
  CONSTRAINT fk_anotacao_paciente FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE,
  INDEX idx_anotacao_agendamento (agendamento_id)
);

-- Adicionar campo de motivo_desvinculacao na tabela psicologos (para histórico)
-- Nota: MySQL não suporta IF NOT EXISTS em ALTER TABLE, então verifique manualmente ou ignore erros
ALTER TABLE psicologos
ADD COLUMN motivo_desvinculacao TEXT DEFAULT NULL COMMENT 'Último motivo de desvinculação';

ALTER TABLE psicologos
ADD COLUMN data_desvinculacao DATETIME DEFAULT NULL COMMENT 'Data da última desvinculação';

