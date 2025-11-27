import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Modal, ActivityIndicator, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import Colors from '../constants/Colors';
import { useAuth } from './contexts/AuthContext';
import AppHeader from '../components/AppHeader';
import { Ionicons } from '@expo/vector-icons';
import { getEstatisticasDashboard } from '../lib/api';
import { 
  getResponsivePadding, 
  getResponsiveFontSize, 
  getResponsiveGap,
  getResponsiveWidth,
  isSmallScreen,
  isXLargeScreen 
} from '../utils/responsive';

interface Estatisticas {
  totalPacientes: number;
  totalPsicologos: number;
  psicologosAprovados: number;
  psicologosPendentes: number;
  totalAgendamentos: number;
  agendamentosPorStatus: Array<{ status: string; total: number }>;
  atendimentosAtivos: number;
  totalPagamentos: number;
  receitaTotal: number;
  receitaPendente: number;
  pagamentosPagos: number;
  pagamentosPendentes: number;
  pacientesPorGenero: Array<{ genero: string; total: number }>;
  agendamentosPorMes: Array<{ mes: string; total: number }>;
}

export default function AdminDashboard() {
  const { user, signOut, token } = useAuth();
  const router = useRouter();
  const [modalLogoutVisible, setModalLogoutVisible] = useState(false);
  const [estatisticas, setEstatisticas] = useState<Estatisticas | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const carregarEstatisticas = async () => {
    if (!token) return;
    
    try {
      const dados = await getEstatisticasDashboard(token);
      setEstatisticas(dados);
    } catch (error) {
      console.error('Erro ao carregar estatísticas:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    carregarEstatisticas();
  }, [token]);

  const onRefresh = () => {
    setRefreshing(true);
    carregarEstatisticas();
  };

  const handleLogout = () => {
    console.log('🚪 [LOGOUT] Botão de logout clicado');
    setModalLogoutVisible(true);
  };

  const confirmarLogout = async () => {
    console.log('🚪 [LOGOUT] Iniciando processo de logout...');
    setModalLogoutVisible(false);
    
    try {
      console.log('🚪 [LOGOUT] Chamando signOut()...');
      await signOut();
      console.log('🚪 [LOGOUT] signOut() concluído');
      
      await new Promise(resolve => setTimeout(resolve, 100));
      
      console.log('🚪 [LOGOUT] Navegando para /login...');
      
      if (typeof window !== 'undefined') {
        console.log('🚪 [LOGOUT] Usando window.location.replace (navegador)');
        window.location.replace('/login');
      } else {
        console.log('🚪 [LOGOUT] Usando router.replace (mobile)');
        router.replace('/login');
        setTimeout(() => {
          router.replace('/login');
        }, 50);
      }
    } catch (error) {
      console.error('❌ [LOGOUT] Erro ao fazer logout:', error);
      if (typeof window !== 'undefined') {
        window.location.replace('/login');
      } else {
        router.replace('/login');
        setTimeout(() => {
          router.replace('/login');
        }, 50);
      }
    }
  };

  const handleGerenciarUsuarios = () => {
    router.push('/admin-usuarios');
  };

  const handleVerAgendamentos = () => {
    router.push('/admin-agendamentos');
  };

  const formatarMoeda = (valor: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(valor);
  };

  const formatarMes = (mes: string) => {
    const [ano, mesNum] = mes.split('-');
    const meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    return `${meses[parseInt(mesNum) - 1]}/${ano.substring(2)}`;
  };

  const renderCard = (titulo: string, valor: string | number, icon: string, color: string) => (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <View style={styles.statCardHeader}>
        <Ionicons name={icon as any} size={24} color={color} />
        <Text style={styles.statCardTitle}>{titulo}</Text>
      </View>
      <Text style={[styles.statCardValue, { color }]}>{valor}</Text>
    </View>
  );

  const renderGraficoBarras = (dados: Array<{ mes: string; total: number }>, titulo: string) => {
    if (!dados || dados.length === 0) {
      return (
        <View style={styles.chartContainer}>
          <Text style={styles.chartTitle}>{titulo}</Text>
          <Text style={styles.emptyText}>Sem dados disponíveis</Text>
        </View>
      );
    }

    const maxValue = Math.max(...dados.map(d => d.total), 1);

    return (
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>{titulo}</Text>
        <View style={styles.barChart}>
          {dados.map((item, index) => {
            const height = (item.total / maxValue) * 150;
            return (
              <View key={index} style={styles.barItem}>
                <View style={styles.barContainer}>
                  <View style={[styles.bar, { height: Math.max(height, 5) }]} />
                </View>
                <Text style={styles.barLabel}>{formatarMes(item.mes)}</Text>
                <Text style={styles.barValue}>{item.total}</Text>
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  const renderGraficoPizza = (dados: Array<{ genero: string; total: number }>, titulo: string) => {
    if (!dados || dados.length === 0) {
      return (
        <View style={styles.chartContainer}>
          <Text style={styles.chartTitle}>{titulo}</Text>
          <Text style={styles.emptyText}>Sem dados disponíveis</Text>
        </View>
      );
    }

    const total = dados.reduce((sum, item) => sum + item.total, 0);
    const cores = ['#6EC1FF', '#4FB0F0', '#5FB0E6', '#8DD3FF'];

    return (
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>{titulo}</Text>
        <View style={styles.pieChart}>
          {dados.map((item, index) => {
            const porcentagem = total > 0 ? (item.total / total) * 100 : 0;
            return (
              <View key={index} style={styles.pieItem}>
                <View style={[styles.pieColor, { backgroundColor: cores[index % cores.length] }]} />
                <Text style={styles.pieLabel}>
                  {item.genero === 'masculino' ? 'Masculino' : 
                   item.genero === 'feminino' ? 'Feminino' : 
                   'Outro'}: {item.total} ({porcentagem.toFixed(1)}%)
                </Text>
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color={Colors.tint} />
        <Text style={styles.loadingText}>Carregando estatísticas...</Text>
      </View>
    );
  }

  return (
    <ScrollView 
      style={styles.container} 
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.tint} />
      }
    >
      <View style={styles.headerContainer}>
        <AppHeader title="Dashboard Administrativo" subtitle={`Bem-vindo, ${user?.nome || 'Administrador'}!`} />
        <TouchableOpacity 
          style={styles.logoutButton}
          onPress={handleLogout}
          activeOpacity={0.7}
        >
          <Ionicons name="log-out-outline" size={20} color={Colors.destructive} />
          <Text style={styles.logoutButtonText}>Sair</Text>
        </TouchableOpacity>
      </View>

      {estatisticas && (
        <>
          {/* Cards de Estatísticas Principais */}
          <View style={styles.statsGrid}>
            {renderCard('Total de Pacientes', estatisticas.totalPacientes, 'people-outline', '#6EC1FF')}
            {renderCard('Total de Psicólogos', estatisticas.totalPsicologos, 'person-outline', '#4FB0F0')}
            {renderCard('Agendamentos', estatisticas.totalAgendamentos, 'calendar-outline', '#5FB0E6')}
            {renderCard('Atendimentos Ativos', estatisticas.atendimentosAtivos, 'heart-outline', '#8DD3FF')}
          </View>

          {/* Cards de Receita */}
          <View style={styles.statsGrid}>
            {renderCard('Receita Total', formatarMoeda(estatisticas.receitaTotal), 'cash-outline', '#4CAF50')}
            {renderCard('Receita Pendente', formatarMoeda(estatisticas.receitaPendente), 'time-outline', '#FF9800')}
            {renderCard('Pagamentos Pagos', estatisticas.pagamentosPagos, 'checkmark-circle-outline', '#4CAF50')}
            {renderCard('Pagamentos Pendentes', estatisticas.pagamentosPendentes, 'alert-circle-outline', '#FF9800')}
          </View>

          {/* Status de Psicólogos */}
          <View style={styles.statsGrid}>
            {renderCard('Psicólogos Aprovados', estatisticas.psicologosAprovados, 'checkmark-done-outline', '#4CAF50')}
            {renderCard('Psicólogos Pendentes', estatisticas.psicologosPendentes, 'hourglass-outline', '#FF9800')}
          </View>

          {/* Gráfico de Agendamentos por Mês */}
          {renderGraficoBarras(estatisticas.agendamentosPorMes, 'Agendamentos por Mês (Últimos 6 meses)')}

          {/* Gráfico de Distribuição por Gênero */}
          {renderGraficoPizza(estatisticas.pacientesPorGenero, 'Distribuição de Pacientes por Gênero')}

          {/* Agendamentos por Status */}
          {estatisticas.agendamentosPorStatus && estatisticas.agendamentosPorStatus.length > 0 && (
            <View style={styles.chartContainer}>
              <Text style={styles.chartTitle}>Agendamentos por Status</Text>
              <View style={styles.statusList}>
                {estatisticas.agendamentosPorStatus.map((item, index) => (
                  <View key={index} style={styles.statusItem}>
                    <View style={[styles.statusDot, { backgroundColor: Colors.tint }]} />
                    <Text style={styles.statusLabel}>
                      {item.status}: {item.total}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </>
      )}

      {/* Botões de Ação */}
      <View style={styles.actionsSection}>
        <TouchableOpacity style={styles.actionButton} onPress={handleGerenciarUsuarios}>
          <Ionicons name="people" size={24} color={Colors.card} />
          <Text style={styles.actionButtonText}>Gerenciar Usuários</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={handleVerAgendamentos}>
          <Ionicons name="calendar" size={24} color={Colors.card} />
          <Text style={styles.actionButtonText}>Ver Agendamentos</Text>
        </TouchableOpacity>
      </View>

      {/* Modal de Confirmação de Logout */}
      <Modal
        visible={modalLogoutVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalLogoutVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Sair</Text>
            <Text style={styles.modalMessage}>
              Tem certeza que deseja sair?
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                onPress={() => {
                  console.log('🚪 [LOGOUT] Cancelado pelo usuário');
                  setModalLogoutVisible(false);
                }} 
                style={styles.modalButtonCancel}
              >
                <Text style={styles.modalButtonCancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={confirmarLogout} 
                style={styles.modalButtonConfirm}
              >
                <Text style={styles.modalButtonConfirmText}>Sair</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: getResponsivePadding(16),
    paddingBottom: isSmallScreen ? 100 : 120,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: getResponsiveGap(16),
    fontSize: getResponsiveFontSize(16),
    color: Colors.textSecondary,
  },
  headerContainer: {
    width: '100%',
    position: 'relative',
    marginBottom: getResponsiveGap(16),
  },
  logoutButton: {
    position: 'absolute',
    top: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: getResponsiveGap(6),
    paddingVertical: getResponsivePadding(8),
    paddingHorizontal: getResponsivePadding(12),
    borderRadius: 8,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.destructive,
    maxWidth: isSmallScreen ? getResponsiveWidth(35) : undefined,
  },
  logoutButtonText: {
    color: Colors.destructive,
    fontWeight: '600',
    fontSize: getResponsiveFontSize(14),
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: getResponsiveGap(12),
    marginBottom: getResponsiveGap(16),
  },
  statCard: {
    flex: 1,
    minWidth: isSmallScreen ? '100%' : '48%',
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: getResponsivePadding(16),
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: getResponsiveGap(8),
    marginBottom: getResponsiveGap(8),
  },
  statCardTitle: {
    fontSize: getResponsiveFontSize(14),
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  statCardValue: {
    fontSize: getResponsiveFontSize(24),
    fontWeight: 'bold',
  },
  chartContainer: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: getResponsivePadding(16),
    marginBottom: getResponsiveGap(16),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chartTitle: {
    fontSize: getResponsiveFontSize(18),
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: getResponsiveGap(16),
  },
  emptyText: {
    fontSize: getResponsiveFontSize(14),
    color: Colors.textSecondary,
    textAlign: 'center',
    padding: getResponsivePadding(20),
  },
  barChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    height: 200,
    paddingVertical: getResponsivePadding(8),
  },
  barItem: {
    flex: 1,
    alignItems: 'center',
    gap: getResponsiveGap(4),
  },
  barContainer: {
    width: '80%',
    height: 150,
    justifyContent: 'flex-end',
  },
  bar: {
    width: '100%',
    backgroundColor: Colors.tint,
    borderRadius: 4,
    minHeight: 5,
  },
  barLabel: {
    fontSize: getResponsiveFontSize(10),
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  barValue: {
    fontSize: getResponsiveFontSize(12),
    fontWeight: 'bold',
    color: Colors.text,
  },
  pieChart: {
    gap: getResponsiveGap(12),
  },
  pieItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: getResponsiveGap(8),
  },
  pieColor: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  pieLabel: {
    fontSize: getResponsiveFontSize(14),
    color: Colors.text,
  },
  statusList: {
    gap: getResponsiveGap(12),
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: getResponsiveGap(8),
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  statusLabel: {
    fontSize: getResponsiveFontSize(14),
    color: Colors.text,
  },
  actionsSection: {
    gap: getResponsiveGap(12),
    marginTop: getResponsiveGap(8),
  },
  actionButton: {
    backgroundColor: Colors.tint,
    paddingVertical: getResponsivePadding(16),
    paddingHorizontal: getResponsivePadding(24),
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: getResponsiveGap(8),
    shadowColor: Colors.tint,
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  actionButtonText: {
    color: Colors.card,
    fontWeight: 'bold',
    fontSize: getResponsiveFontSize(16),
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: getResponsivePadding(16),
  },
  modalContent: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: getResponsivePadding(24),
    width: isSmallScreen ? '95%' : '85%',
    maxWidth: 400,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modalTitle: {
    fontSize: getResponsiveFontSize(20),
    fontWeight: '700',
    marginBottom: getResponsiveGap(12),
    color: Colors.text,
  },
  modalMessage: {
    fontSize: getResponsiveFontSize(15),
    color: Colors.textSecondary,
    marginBottom: getResponsiveGap(24),
    textAlign: 'center',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: getResponsiveGap(12),
    width: '100%',
  },
  modalButtonCancel: {
    flex: 1,
    padding: getResponsivePadding(14),
    borderRadius: 8,
    backgroundColor: Colors.cardAlt,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
  },
  modalButtonCancelText: {
    color: Colors.text,
    fontWeight: '600',
    fontSize: getResponsiveFontSize(16),
  },
  modalButtonConfirm: {
    flex: 1,
    padding: getResponsivePadding(14),
    borderRadius: 8,
    backgroundColor: Colors.destructive,
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
  },
  modalButtonConfirmText: {
    color: Colors.card,
    fontWeight: '600',
    fontSize: getResponsiveFontSize(16),
  },
});
