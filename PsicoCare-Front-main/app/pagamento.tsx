import { useRouter, useLocalSearchParams } from 'expo-router';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useState, useEffect } from 'react';
import Colors from '../constants/Colors';
import { useAuth } from './contexts/AuthContext';
import { criarPagamento, verificarStatusPagamento } from '../lib/api';
import { getResponsiveFontSize, getResponsivePadding, isSmallScreen } from '../utils/responsive';
import * as Clipboard from 'expo-clipboard';

export default function Pagamento() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [pagamento, setPagamento] = useState<any>(null);
  const [copiado, setCopiado] = useState(false);
  const [verificando, setVerificando] = useState(false);

  const agendamentoId = params.agendamentoId ? Number(params.agendamentoId) : null;

  useEffect(() => {
    if (agendamentoId && token) {
      carregarPagamento();
    }
  }, [agendamentoId, token]);

  const carregarPagamento = async () => {
    try {
      setLoading(true);
      const pagamentoData = await criarPagamento(agendamentoId!, token!);
      setPagamento(pagamentoData);
    } catch (error: any) {
      console.error('Erro ao carregar pagamento:', error);
      Alert.alert('Erro', error?.message || 'Erro ao carregar pagamento');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const copiarCodigoPix = async () => {
    if (pagamento?.codigo_pix) {
      await Clipboard.setStringAsync(pagamento.codigo_pix);
      setCopiado(true);
      Alert.alert('Sucesso', 'Código PIX copiado!');
      setTimeout(() => setCopiado(false), 2000);
    }
  };

  const verificarPagamento = async () => {
    if (!pagamento?.id || !token) return;

    try {
      setVerificando(true);
      const status = await verificarStatusPagamento(pagamento.id, token);
      
      if (status.status === 'pago') {
        router.replace({
          pathname: '/pagamento-sucesso',
          params: {
            valor: pagamento.valor_total?.toFixed(2).replace('.', ',') || '31,00',
            agendamentoId: agendamentoId?.toString() || '',
          },
        });
      } else {
        Alert.alert('Aguardando', 'O pagamento ainda está pendente. Aguarde a confirmação.');
      }
    } catch (error: any) {
      console.error('Erro ao verificar pagamento:', error);
      Alert.alert('Erro', 'Erro ao verificar pagamento. Tente novamente.');
    } finally {
      setVerificando(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.headerBlue} />
          <Text style={styles.loadingText}>Carregando pagamento...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!pagamento) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color={Colors.destructive} />
          <Text style={styles.errorText}>Erro ao carregar pagamento</Text>
          <TouchableOpacity style={styles.button} onPress={() => router.back()}>
            <Text style={styles.buttonText}>Voltar</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const isSmall = isSmallScreen; // <<< CORRIGIDO (SEM PARÊNTESES)

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>

        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={Colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Pagamento</Text>
          <View style={{ width: 24 }} />
        </View>

        <View style={styles.valorCard}>
          <Text style={styles.valorLabel}>Valor a pagar</Text>
          <Text style={styles.valorAmount}>R$ {pagamento.valor_total?.toFixed(2).replace('.', ',')}</Text>
          <View style={styles.statusBadge}>
            <Ionicons 
              name={pagamento.status === 'pago' ? 'checkmark-circle' : 'time-outline'} 
              size={16} 
              color={pagamento.status === 'pago' ? '#4CAF50' : '#FF9800'} 
            />
            <Text style={[
              styles.statusText,
              { color: pagamento.status === 'pago' ? '#4CAF50' : '#FF9800' }
            ]}>
              {pagamento.status === 'pago' ? 'Pago' : 'Pendente'}
            </Text>
          </View>
        </View>

        {pagamento.status === 'pendente' && (
          <>
            <View style={styles.instructionsCard}>
              <Text style={styles.instructionsTitle}>Como pagar com PIX</Text>
              <View style={styles.instructionItem}>
                <Text style={styles.instructionNumber}>1</Text>
                <Text style={styles.instructionText}>Copie o código PIX abaixo</Text>
              </View>
              <View style={styles.instructionItem}>
                <Text style={styles.instructionNumber}>2</Text>
                <Text style={styles.instructionText}>Abra o app do seu banco</Text>
              </View>
              <View style={styles.instructionItem}>
                <Text style={styles.instructionNumber}>3</Text>
                <Text style={styles.instructionText}>Cole o código e confirme o pagamento</Text>
              </View>
            </View>

            <View style={styles.pixCard}>
              <Text style={styles.pixLabel}>Código PIX</Text>
              <View style={styles.pixCodeContainer}>
                <Text style={styles.pixCode} numberOfLines={3}>
                  {pagamento.codigo_pix}
                </Text>
              </View>
              <TouchableOpacity
                style={[styles.copyButton, copiado && styles.copyButtonActive]}
                onPress={copiarCodigoPix}
              >
                <Ionicons 
                  name={copiado ? 'checkmark' : 'copy-outline'} 
                  size={20} 
                  color={copiado ? '#4CAF50' : Colors.text} 
                />
                <Text style={[styles.copyButtonText, copiado && styles.copyButtonTextActive]}>
                  {copiado ? 'Copiado!' : 'Copiar código'}
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.verifyButton, verificando && styles.verifyButtonDisabled]}
              onPress={verificarPagamento}
              disabled={verificando}
            >
              {verificando ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="refresh-outline" size={20} color="#FFFFFF" />
                  <Text style={styles.verifyButtonText}>Verificar Pagamento</Text>
                </>
              )}
            </TouchableOpacity>
          </>
        )}

        {pagamento.status === 'pago' && (
          <TouchableOpacity
            style={styles.successButton}
            onPress={() => {
              router.replace({
                pathname: '/pagamento-sucesso',
                params: {
                  valor: pagamento.valor_total?.toFixed(2).replace('.', ','),
                  agendamentoId: agendamentoId?.toString(),
                },
              });
            }}
          >
            <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
            <Text style={styles.successButtonText}>Ver Comprovante</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const isSmall = isSmallScreen; // <<< CORRIGIDO AQUI TAMBÉM

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: getResponsivePadding(20),
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: getResponsiveFontSize(16),
    color: Colors.textSecondary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: getResponsivePadding(20),
  },
  errorText: {
    marginTop: 16,
    fontSize: getResponsiveFontSize(18),
    color: Colors.text,
    textAlign: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: getResponsivePadding(24),
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: getResponsiveFontSize(24),
    fontWeight: '700',
    color: Colors.text,
  },
  valorCard: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: getResponsivePadding(24),
    alignItems: 'center',
    marginBottom: getResponsivePadding(24),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  valorLabel: {
    fontSize: getResponsiveFontSize(14),
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  valorAmount: {
    fontSize: getResponsiveFontSize(48),
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 12,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.cardAlt,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    marginLeft: 6,
    fontSize: getResponsiveFontSize(14),
    fontWeight: '600',
  },
  instructionsCard: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: getResponsivePadding(20),
    marginBottom: getResponsivePadding(20),
  },
  instructionsTitle: {
    fontSize: getResponsiveFontSize(18),
    fontWeight: '600',
    color: Colors.text,
    marginBottom: getResponsivePadding(16),
  },
  instructionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: getResponsivePadding(12),
  },
  instructionNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.headerBlue,
    color: '#FFFFFF',
    fontSize: getResponsiveFontSize(14),
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 28,
    marginRight: 12,
  },
  instructionText: {
    flex: 1,
    fontSize: getResponsiveFontSize(14),
    color: Colors.text,
  },
  pixCard: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: getResponsivePadding(20),
    marginBottom: getResponsivePadding(20),
  },
  pixLabel: {
    fontSize: getResponsiveFontSize(16),
    fontWeight: '600',
    color: Colors.text,
    marginBottom: getResponsivePadding(12),
  },
  pixCodeContainer: {
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: getResponsivePadding(16),
    marginBottom: getResponsivePadding(16),
    borderWidth: 1,
    borderColor: Colors.border,
  },
  pixCode: {
    fontSize: getResponsiveFontSize(12),
    color: Colors.text,
    fontFamily: 'monospace',
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.cardAlt,
    borderRadius: 12,
    padding: getResponsivePadding(14),
    borderWidth: 1,
    borderColor: Colors.border,
  },
  copyButtonActive: {
    backgroundColor: '#E8F5E9',
    borderColor: '#4CAF50',
  },
  copyButtonText: {
    marginLeft: 8,
    fontSize: getResponsiveFontSize(16),
    fontWeight: '600',
    color: Colors.text,
  },
  copyButtonTextActive: {
    color: '#4CAF50',
  },
  verifyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.headerBlue,
    borderRadius: 12,
    padding: getResponsivePadding(16),
    marginBottom: getResponsivePadding(20),
  },
  verifyButtonDisabled: {
    opacity: 0.6,
  },
  verifyButtonText: {
    marginLeft: 8,
    fontSize: getResponsiveFontSize(18),
    fontWeight: '600',
    color: '#FFFFFF',
  },
  successButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4CAF50',
    borderRadius: 12,
    padding: getResponsivePadding(16),
  },
  successButtonText: {
    marginLeft: 8,
    fontSize: getResponsiveFontSize(18),
    fontWeight: '600',
    color: '#FFFFFF',
  },
  button: {
    backgroundColor: Colors.headerBlue,
    borderRadius: 12,
    padding: getResponsivePadding(16),
    marginTop: getResponsivePadding(20),
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: getResponsiveFontSize(16),
    fontWeight: '600',
  },
});
