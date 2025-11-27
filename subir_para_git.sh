#!/bin/bash
# Script para subir tudo para o GitHub
# Uso: ./subir_para_git.sh

echo "========================================"
echo "  📤 SUBINDO PSICOCARE PARA GITHUB"
echo "========================================"
echo ""

cd /c/PsicoCare_novo

# 1. Verificar se git está inicializado
if [ ! -d ".git" ]; then
    echo "1️⃣ Inicializando Git..."
    git init
    echo "✅ Git inicializado!"
else
    echo "✅ Git já está inicializado"
fi

# 2. Verificar se remote existe
if ! git remote | grep -q origin; then
    echo ""
    echo "2️⃣ Adicionando remote origin..."
    git remote add origin https://github.com/victorghion-spec/PsicocareFuncionado.git
    echo "✅ Remote adicionado!"
else
    echo "✅ Remote origin já existe"
    # Verificar se é o correto
    CURRENT_REMOTE=$(git remote get-url origin 2>/dev/null || echo "")
    if [ "$CURRENT_REMOTE" != "https://github.com/victorghion-spec/PsicocareFuncionado.git" ]; then
        echo "⚠️  Remote atual: $CURRENT_REMOTE"
        echo "🔄 Atualizando remote..."
        git remote set-url origin https://github.com/victorghion-spec/PsicocareFuncionado.git
        echo "✅ Remote atualizado!"
    fi
fi

# 3. Verificar status
echo ""
echo "3️⃣ Verificando status..."
git status

# 4. Adicionar arquivos
echo ""
echo "4️⃣ Adicionando arquivos..."
git add .

# 5. Verificar o que será commitado
echo ""
echo "5️⃣ Arquivos que serão commitados:"
git status --short | head -20
TOTAL_FILES=$(git status --short | wc -l)
echo "   Total: ~$TOTAL_FILES arquivos"
echo ""

# 6. Fazer commit
echo "6️⃣ Fazendo commit..."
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

if [ $? -eq 0 ]; then
    echo "✅ Commit realizado com sucesso!"
else
    echo "⚠️  Nenhuma mudança para commitar ou erro no commit"
fi

# 7. Configurar branch
echo ""
echo "7️⃣ Configurando branch main..."
git branch -M main

# 8. Enviar para GitHub
echo ""
echo "8️⃣ Enviando para GitHub..."
echo "⚠️  Você precisará fazer login no GitHub"
echo "   Usuário: victorghion-spec"
echo "   Senha: Use Personal Access Token (não senha normal)"
echo ""
echo "📖 Para criar token: https://github.com/settings/tokens"
echo ""
read -p "Pressione Enter para continuar..."

git push -u origin main

if [ $? -eq 0 ]; then
    echo ""
    echo "========================================"
    echo "✅ SUCESSO! TUDO ENVIADO PARA GITHUB!"
    echo "========================================"
    echo ""
    echo "📂 Repositório:"
    echo "   https://github.com/victorghion-spec/PsicocareFuncionado"
    echo ""
    echo "🎉 Seus testes estão agora no GitHub!"
else
    echo ""
    echo "❌ Erro ao enviar para GitHub"
    echo ""
    echo "💡 Possíveis soluções:"
    echo "   1. Verifique sua conexão com internet"
    echo "   2. Verifique se o token está correto"
    echo "   3. Verifique se tem permissão no repositório"
    echo ""
    echo "🔗 Tente novamente com:"
    echo "   git push -u origin main"
fi

