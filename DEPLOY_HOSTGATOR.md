# 🚀 Guia de Deploy no HostGator

Este guia explica como fazer o deploy do PsicoCare no HostGator.

## 📋 Pré-requisitos

1. Conta no HostGator (compartilhado ou VPS)
2. Acesso ao cPanel
3. Node.js instalado (ou solicitar ao suporte)
4. MySQL disponível
5. Domínio configurado (opcional)

## 🔧 Passo 1: Preparar o Banco de Dados

1. Acesse o **cPanel** do HostGator
2. Vá em **phpMyAdmin**
3. Crie um novo banco de dados:
   - Nome: `psicocare` (ou o nome que preferir)
   - Collation: `utf8mb4_unicode_ci`
4. Importe o arquivo SQL:
   - Execute o script: `PsicoCare-API-main/scripts/criar-banco-tabelas.sql`
   - Execute também: `PsicoCare-API-main/scripts/criar-tabelas-pagamento-desvinculo.sql`

## 📦 Passo 2: Configurar o Backend (API)

### Opção A: Via cPanel (File Manager)

1. Acesse o **File Manager** no cPanel
2. Navegue até `public_html` (ou a pasta do seu domínio)
3. Crie uma pasta: `api` (ou `backend`)
4. Faça upload de todos os arquivos de `PsicoCare-API-main/`
5. Renomeie `.env.example` para `.env` (se existir) ou crie um arquivo `.env`:

```env
DB_HOST=localhost
DB_USER=seu_usuario_mysql
DB_PASSWORD=sua_senha_mysql
DB_NAME=psicocare
JWT_SECRET=seu_jwt_secret_super_seguro_aqui
JWT_EXPIRES_IN=1d
PORT=3333
CHAVE_PIX=victor.ghion2@gmail.com
NODE_ENV=production
```

### Opção B: Via SSH (Recomendado)

1. Acesse via SSH:
```bash
ssh usuario@seu-dominio.com
```

2. Navegue até a pasta do domínio:
```bash
cd public_html
mkdir api
cd api
```

3. Faça upload dos arquivos (via SCP ou Git):
```bash
# Via SCP (do seu computador local)
scp -r PsicoCare-API-main/* usuario@seu-dominio.com:public_html/api/

# Ou clone do Git (se tiver repositório)
git clone seu-repositorio.git .
```

4. Instale as dependências:
```bash
npm install --production
```

5. Configure o `.env`:
```bash
nano .env
# Cole as variáveis de ambiente acima
```

## 🔄 Passo 3: Configurar Node.js no cPanel

1. No cPanel, procure por **"Node.js"** ou **"Node.js Selector"**
2. Clique em **"Create Application"**
3. Configure:
   - **Node.js Version**: Escolha a versão mais recente (18.x ou 20.x)
   - **Application Mode**: Production
   - **Application Root**: `public_html/api` (ou o caminho onde está sua API)
   - **Application URL**: `/api` (ou `/backend`)
   - **Application Startup File**: `src/app.js`
4. Clique em **"Create"**
5. Na página da aplicação, clique em **"Run NPM Install"**
6. Depois, clique em **"Restart App"**

## 🌐 Passo 4: Configurar o Frontend

### Opção A: Build Estático (Recomendado para HostGator)

1. No seu computador local, entre na pasta do frontend:
```bash
cd PsicoCare-Front-main
npm install
```

2. Configure a URL da API no arquivo de configuração:
```javascript
// lib/api.ts ou similar
const API_URL = 'https://seu-dominio.com/api';
```

3. Faça o build:
```bash
npm run build
# ou
expo export:web
```

4. Faça upload da pasta `dist` ou `web-build` para `public_html/`

### Opção B: Deploy via Expo (Recomendado para App Mobile)

1. Configure o `app.json`:
```json
{
  "expo": {
    "name": "PsicoCare",
    "slug": "psicocare",
    "extra": {
      "apiUrl": "https://seu-dominio.com/api"
    }
  }
}
```

2. Publique no Expo:
```bash
expo publish
```

3. Ou faça build para produção:
```bash
expo build:android
expo build:ios
```

## 🔒 Passo 5: Configurar SSL/HTTPS

1. No cPanel, procure por **"SSL/TLS"**
2. Instale um certificado SSL gratuito (Let's Encrypt) ou use o certificado do HostGator
3. Force HTTPS redirecionando HTTP para HTTPS (via `.htaccess` ou configuração do cPanel)

## 🔧 Passo 6: Configurar .htaccess (se necessário)

Crie um arquivo `.htaccess` na raiz do `public_html`:

```apache
# Redirecionar para HTTPS
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

# Proxy para API Node.js (se necessário)
RewriteCond %{REQUEST_URI} ^/api
RewriteRule ^api/(.*)$ http://localhost:3333/$1 [P,L]
```

## 📝 Passo 7: Variáveis de Ambiente Importantes

Certifique-se de configurar no `.env`:

```env
# Banco de Dados
DB_HOST=localhost
DB_USER=seu_usuario_mysql
DB_PASSWORD=sua_senha_mysql
DB_NAME=psicocare

# JWT
JWT_SECRET=um_secret_muito_seguro_e_aleatorio_aqui
JWT_EXPIRES_IN=1d

# Porta (pode ser diferente no HostGator)
PORT=3333

# PIX
CHAVE_PIX=victor.ghion2@gmail.com

# Ambiente
NODE_ENV=production
```

## 🧪 Passo 8: Testar

1. Acesse: `https://seu-dominio.com/api/`
   - Deve retornar: "API PsicoCare funcionando!"

2. Teste um endpoint:
   - `https://seu-dominio.com/api/pacientes` (com autenticação)

3. Verifique os logs no cPanel (Node.js App) se houver erros

## ⚠️ Problemas Comuns

### Erro: "Cannot find module"
- Execute `npm install` novamente no cPanel
- Verifique se todas as dependências estão no `package.json`

### Erro: "Port already in use"
- Verifique se há outra aplicação Node.js rodando
- Mude a porta no `.env` e reinicie a aplicação

### Erro de conexão com banco
- Verifique as credenciais do MySQL no `.env`
- Confirme que o banco foi criado corretamente
- Teste a conexão via phpMyAdmin

### API não responde
- Verifique se a aplicação Node.js está rodando no cPanel
- Verifique os logs de erro
- Confirme que a porta está correta

## 📞 Suporte

Se tiver problemas:
1. Verifique os logs no cPanel (Node.js App)
2. Entre em contato com o suporte do HostGator
3. Consulte a documentação do HostGator sobre Node.js

## 🔄 Atualizações Futuras

Para atualizar o sistema:

1. Faça upload dos novos arquivos
2. No cPanel, vá em Node.js App
3. Clique em **"Run NPM Install"**
4. Clique em **"Restart App"**

## 📚 Recursos Adicionais

- [Documentação HostGator Node.js](https://www.hostgator.com/help/article/nodejs-applications)
- [Documentação Expo Deploy](https://docs.expo.dev/distribution/introduction/)
- [Documentação Express.js](https://expressjs.com/)

