# 💳 Como Usar o Sistema de Pagamento

## 📱 Telas Criadas

### 1. Tela de Pagamento (`/pagamento`)
- Exibe o código PIX
- Permite copiar o código
- Botão para verificar status do pagamento
- Quando o pagamento é confirmado, redireciona automaticamente para a tela de sucesso

### 2. Tela de Sucesso (`/pagamento-sucesso`)
- Tela bonita e animada mostrando confirmação
- Exibe detalhes do pagamento
- Botão para voltar aos agendamentos

## 🔗 Como Navegar para as Telas

### Exemplo 1: Navegar para tela de pagamento após criar agendamento

```typescript
import { useRouter } from 'expo-router';

const router = useRouter();

// Após criar um agendamento
const agendamento = await criarAgendamento({...}, token);

// Navegar para tela de pagamento
router.push({
  pathname: '/pagamento',
  params: {
    agendamentoId: agendamento.id.toString()
  }
});
```

### Exemplo 2: Navegar diretamente para tela de sucesso (após confirmar pagamento)

```typescript
import { useRouter } from 'expo-router';

const router = useRouter();

// Após confirmar que o pagamento foi pago
router.replace({
  pathname: '/pagamento-sucesso',
  params: {
    valor: '31,00',
    agendamentoId: agendamentoId.toString()
  }
});
```

## 🔄 Fluxo Completo

1. **Usuário cria agendamento**
   - Sistema cria agendamento
   - Redireciona para `/pagamento?agendamentoId=X`

2. **Usuário vê código PIX**
   - Tela mostra código PIX
   - Usuário copia e paga

3. **Usuário verifica pagamento**
   - Clica em "Verificar Pagamento"
   - Sistema verifica status
   - Se pago, redireciona para `/pagamento-sucesso`

4. **Tela de sucesso**
   - Mostra confirmação animada
   - Usuário pode voltar aos agendamentos

## 🎨 Personalização

As telas usam as cores do tema definidas em `constants/Colors.ts`:
- `Colors.headerBlue` - Cor principal
- `Colors.background` - Fundo
- `Colors.card` - Cards
- `Colors.text` - Texto

## 📝 Integração com Agendamentos

Para integrar com a tela de agendamentos, adicione um botão de pagamento:

```typescript
// No componente de agendamentos
<TouchableOpacity
  onPress={() => {
    router.push({
      pathname: '/pagamento',
      params: { agendamentoId: agendamento.id.toString() }
    });
  }}
>
  <Text>Pagar Consulta</Text>
</TouchableOpacity>
```

## ✅ Verificação Automática

A tela de pagamento verifica automaticamente o status quando:
- O usuário clica em "Verificar Pagamento"
- O pagamento é confirmado via webhook (backend)

Quando o status muda para "pago", a navegação para a tela de sucesso acontece automaticamente!

