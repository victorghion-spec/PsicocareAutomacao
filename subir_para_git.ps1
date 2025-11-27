# Script PowerShell para subir tudo para o GitHub
# Uso: .\subir_para_git.ps1

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  📤 SUBINDO PSICOCARE PARA GITHUB" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

cd C:\PsicoCare_novo

# 1. Verificar se git está inicializado
if (-not (Test-Path .git)) {
    Write-Host "1️⃣ Inicializando Git..." -ForegroundColor Yellow
    git init
    Write-Host "✅ Git inicializado!" -ForegroundColor Green
} else {
    Write-Host "✅ Git já está inicializado" -ForegroundColor Green
}

# 2. Verificar se remote existe
$remoteExists = git remote | Select-String -Pattern "origin" -Quiet
if (-not $remoteExists) {
    Write-Host ""
    Write-Host "2️⃣ Adicionando remote origin..." -ForegroundColor Yellow
    git remote add origin https://github.com/victorghion-spec/PsicocareFuncionado.git
    Write-Host "✅ Remote adicionado!" -ForegroundColor Green
} else {
    Write-Host "✅ Remote origin já existe" -ForegroundColor Green
    # Verificar se é o correto
    $currentRemote = git remote get-url origin 2>$null
    if ($currentRemote -ne "https://github.com/victorghion-spec/PsicocareFuncionado.git") {
        Write-Host "⚠️  Remote atual: $currentRemote" -ForegroundColor Yellow
        Write-Host "🔄 Atualizando remote..." -ForegroundColor Yellow
        git remote set-url origin https://github.com/victorghion-spec/PsicocareFuncionado.git
        Write-Host "✅ Remote atualizado!" -ForegroundColor Green
    }
}

# 3. Verificar status
Write-Host ""
Write-Host "3️⃣ Verificando status..." -ForegroundColor Yellow
git status --short | Select-Object -First 20

# 4. Adicionar arquivos
Write-Host ""
Write-Host "4️⃣ Adicionando arquivos..." -ForegroundColor Yellow
git add .

# 5. Verificar o que será commitado
Write-Host ""
Write-Host "5️⃣ Arquivos que serão commitados:" -ForegroundColor Yellow
$files = git status --short
if ($files) {
    $files | Select-Object -First 20 | ForEach-Object { Write-Host "   $_" -ForegroundColor White }
    $totalFiles = ($files | Measure-Object).Count
    Write-Host "   Total: ~$totalFiles arquivos" -ForegroundColor Cyan
} else {
    Write-Host "   Nenhuma mudança detectada" -ForegroundColor Yellow
}
Write-Host ""

# 6. Fazer commit
Write-Host "6️⃣ Fazendo commit..." -ForegroundColor Yellow
git commit -m "feat: Automação completa de testes PsicoCare

- 17 arquivos de teste Robot Framework
- ~136 testes automatizados cobrindo todas as funcionalidades
- Testes baseados nas telas reais do app
- Cobertura completa: Login, Cadastro, Agendamentos, Psicólogos, 
  Avaliações, Acompanhamentos, Perfil, Admin, Emergências
- Scripts de execução (PowerShell e Bash)
- Envio automático de relatórios por email
- Documentação completa
- Locators expandidos (100+ elementos)
- Keywords reutilizáveis (50+ keywords)
- Testes de API completos
- Testes end-to-end
- Banco de dados SQL incluído
- Configurações completas"

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Commit realizado com sucesso!" -ForegroundColor Green
} else {
    Write-Host "⚠️  Nenhuma mudança para commitar ou erro no commit" -ForegroundColor Yellow
}

# 7. Configurar branch
Write-Host ""
Write-Host "7️⃣ Configurando branch main..." -ForegroundColor Yellow
git branch -M main

# 8. Enviar para GitHub
Write-Host ""
Write-Host "8️⃣ Enviando para GitHub..." -ForegroundColor Yellow
Write-Host "⚠️  Você precisará fazer login no GitHub" -ForegroundColor Yellow
Write-Host "   Usuário: victorghion-spec" -ForegroundColor White
Write-Host "   Senha: Use Personal Access Token (não senha normal)" -ForegroundColor White
Write-Host ""
Write-Host "📖 Para criar token: https://github.com/settings/tokens" -ForegroundColor Cyan
Write-Host ""
$null = Read-Host "Pressione Enter para continuar..."

git push -u origin main

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host "✅ SUCESSO! TUDO ENVIADO PARA GITHUB!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "📂 Repositório:" -ForegroundColor Yellow
    Write-Host "   https://github.com/victorghion-spec/PsicocareFuncionado" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "🎉 Seus testes estão agora no GitHub!" -ForegroundColor Green
} else {
    Write-Host ""
    Write-Host "❌ Erro ao enviar para GitHub" -ForegroundColor Red
    Write-Host ""
    Write-Host "💡 Possíveis soluções:" -ForegroundColor Yellow
    Write-Host "   1. Verifique sua conexão com internet" -ForegroundColor White
    Write-Host "   2. Verifique se o token está correto" -ForegroundColor White
    Write-Host "   3. Verifique se tem permissão no repositório" -ForegroundColor White
    Write-Host ""
    Write-Host "🔗 Tente novamente com:" -ForegroundColor Yellow
    Write-Host "   git push -u origin main" -ForegroundColor White
}

