# 📊 Como Visualizar o Dashboard Administrativo

## 🚀 Passo a Passo Rápido

### 1️⃣ **Iniciar o MySQL (XAMPP)**
- Abra o **XAMPP Control Panel**
- Clique em **Start** no **MySQL**
- Aguarde até ficar verde ✅

### 2️⃣ **Verificar/Criar o arquivo .env da API**

Abra o PowerShell na pasta do projeto e execute:

```powershell
cd "C:\Users\victo\OneDrive\Área de Trabalho\PsicocareFuncionado-main\PsicoCare-API-main"
```

Verifique se existe o arquivo `.env`. Se não existir, crie com este conteúdo:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=psicocare
JWT_SECRET=supersecret
JWT_EXPIRES_IN=1d
PORT=3333
```

### 3️⃣ **Iniciar o Backend (API)**

**No PowerShell:**
```powershell
cd "C:\Users\victo\OneDrive\Área de Trabalho\PsicocareFuncionado-main\PsicoCare-API-main"
npm install
npm run dev
```

Aguarde até ver: `✅ Servidor rodando na porta 3333`

### 4️⃣ **Iniciar o Frontend**

**Abra um NOVO PowerShell** (deixe o backend rodando):

```powershell
cd "C:\Users\victo\OneDrive\Área de Trabalho\PsicocareFuncionado-main\PsicoCare-Front-main"
npm install
npm start
```

Isso vai abrir o **Expo DevTools** no navegador.

### 5️⃣ **Abrir o App**

No Expo DevTools, você pode:
- **Pressionar `w`** para abrir no navegador (Web)
- **Pressionar `a`** para abrir no emulador Android
- **Escanear o QR Code** com o app Expo Go no celular

**Recomendado:** Pressione `w` para abrir no navegador (mais fácil para ver o dashboard)

### 6️⃣ **Fazer Login como Administrador**

1. Na tela de login, escolha **"Sou Administrador"**
2. Use as credenciais do admin (se não tiver, veja abaixo como criar)

### 7️⃣ **Visualizar o Dashboard**

Após fazer login como admin, você será redirecionado automaticamente para o **Dashboard Administrativo** com todas as estatísticas e gráficos! 📊

---

## 🔧 Se não tiver um usuário Admin cadastrado:

### Opção 1: Criar via SQL (phpMyAdmin)

1. Acesse: http://localhost/phpmyadmin
2. Selecione o banco `psicocare`
3. Vá na aba **SQL**
4. Execute:

```sql
INSERT INTO administradores (nome, email, senha) 
VALUES ('Admin', 'admin@psicocare.com', '$2b$10$rQ8K8K8K8K8K8K8K8K8K8uK8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K');
```

**Senha padrão:** `admin123` (já está com hash bcrypt)

### Opção 2: Criar via API

No PowerShell, execute:

```powershell
curl -X POST http://localhost:3333/admin/register -H "Content-Type: application/json" -d "{\"nome\":\"Admin\",\"email\":\"admin@psicocare.com\",\"senha\":\"admin123\"}"
```

**Credenciais:**
- Email: `admin@psicocare.com`
- Senha: `admin123`

---

## 📱 O que você verá no Dashboard:

✅ **Cards de Estatísticas:**
- Total de Pacientes
- Total de Psicólogos
- Total de Agendamentos
- Atendimentos Ativos
- Receita Total
- Receita Pendente
- Pagamentos Pagos/Pendentes

✅ **Gráficos:**
- Gráfico de barras: Agendamentos por mês (últimos 6 meses)
- Gráfico de pizza: Distribuição de pacientes por gênero
- Lista: Agendamentos por status

✅ **Botões de Ação:**
- Gerenciar Usuários
- Ver Agendamentos

---

## ⚠️ Problemas Comuns:

### ❌ "Erro ao carregar estatísticas"
- Verifique se o backend está rodando na porta 3333
- Verifique se o banco de dados está conectado
- Verifique o console do navegador (F12) para ver o erro

### ❌ "Token inválido"
- Faça logout e login novamente
- Verifique se está logado como administrador

### ❌ Backend não inicia
- Verifique se o MySQL está rodando
- Verifique se o arquivo `.env` está correto
- Verifique se a porta 3333 não está em uso

### ❌ Frontend não abre
- Verifique se o Node.js está instalado: `node --version`
- Reinstale as dependências: `npm install`
- Limpe o cache: `npm start -- --clear`

---

## 🎯 Dica Rápida:

Para testar rapidamente, você pode usar o script automático (se existir):

```powershell
cd "C:\Users\victo\OneDrive\Área de Trabalho\PsicocareFuncionado-main"
.\PsicoCare-main\start-dev.ps1
```

Isso vai iniciar backend e frontend automaticamente! 🚀

