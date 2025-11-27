# 📤 Como Subir para o GitHub

## 🚀 Guia Rápido

### 1️⃣ Inicializar Git (se ainda não inicializou)

**No Git Bash:**
```bash
cd /c/PsicoCare_novo
git init
```

**OU no PowerShell:**
```powershell
cd C:\PsicoCare_novo
git init
```

### 2️⃣ Adicionar Remote

```bash
git remote add origin https://github.com/victorghion-spec/PsicocareFuncionado.git
```

### 3️⃣ Verificar .gitignore

O arquivo `.gitignore` já foi criado! Ele vai ignorar:
- Resultados de testes
- Node modules
- Arquivos .env
- Screenshots
- Logs

### 4️⃣ Adicionar Arquivos

```bash
git add .
```

### 5️⃣ Fazer Commit

```bash
git commit -m "feat: Automação completa de testes PsicoCare

- 17 arquivos de teste Robot Framework
- ~136 testes automatizados
- Testes baseados nas telas reais
- Cobertura completa de funcionalidades
- Scripts de execução
- Envio automático de relatórios por email
- Documentação completa"
```

### 6️⃣ Enviar para GitHub

```bash
git branch -M main
git push -u origin main
```

## 🔑 Se Pedir Autenticação

Se pedir usuário e senha, use:

**Usuário:** `victorghion-spec`

**Senha:** Use um **Personal Access Token** do GitHub (não sua senha normal)

### Como Criar Token:

1. Acesse: https://github.com/settings/tokens
2. Clique em "Generate new token (classic)"
3. Dê um nome: "PsicoCare Tests"
4. Marque: **repo** (Full control of private repositories)
5. Clique em "Generate token"
6. **COPIE O TOKEN** (só aparece uma vez!)
7. Use esse token como senha no `git push`

## 🚀 Script Automático

Criei um script `subir_para_git.sh` que faz tudo automaticamente!

**No Git Bash:**
```bash
cd /c/PsicoCare_novo
./subir_para_git.sh
```

## ✅ Verificar

Depois de enviar, acesse:
https://github.com/victorghion-spec/PsicocareFuncionado

Você deve ver todos os arquivos lá!

---

**Pronto! Agora é só executar os comandos acima!** 🚀

