import { useRouter, useLocalSearchParams } from 'expo-router';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef } from 'react';
import Colors from '../constants/Colors';
import { getResponsiveFontSize, getResponsivePadding, isSmallScreen } from '../utils/responsive';

export default function PagamentoSucesso() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const valor = params.valor || '31,00';
  const agendamentoId = params.agendamentoId;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleVoltar = () => {
    if (agendamentoId) {
      router.replace('/(tabs)/agendamentos');
    } else {
      router.back();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Animated.View
          style={[
            styles.iconContainer,
            {
              transform: [{ scale: scaleAnim }],
              opacity: fadeAnim,
            },
          ]}
        >
          <View style={styles.iconCircle}>
            <Ionicons name="checkmark-circle" size={120} color="#4CAF50" />
          </View>
        </Animated.View>

        <Animated.View style={{ opacity: fadeAnim }}>
          <Text style={styles.title}>Pagamento Confirmado!</Text>
          <Text style={styles.subtitle}>
            Seu pagamento foi processado com sucesso
          </Text>
        </Animated.View>

        <Animated.View
          style={[
            styles.infoCard,
            {
              opacity: fadeAnim,
              transform: [{
                translateY: fadeAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [20, 0],
                })
              }],
            },
          ]}
        >
          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={24} color={Colors.textSecondary} />
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoLabel}>Data do Pagamento</Text>
              <Text style={styles.infoValue}>
                {new Date().toLocaleDateString('pt-BR', {
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric',
                })}
              </Text>
            </View>
          </View>

          <View className={styles.divider} />

          <View style={styles.infoRow}>
            <Ionicons name="cash-outline" size={24} color={Colors.textSecondary} />
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoLabel}>Valor Pago</Text>
              <Text style={styles.infoValue}>R$ {valor}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Ionicons name="card-outline" size={24} color={Colors.textSecondary} />
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoLabel}>Método de Pagamento</Text>
              <Text style={styles.infoValue}>PIX</Text>
            </View>
          </View>
        </Animated.View>

        <Animated.View style={[styles.messageContainer, { opacity: fadeAnim }]}>
          <Ionicons name="information-circle-outline" size={20} color={Colors.headerBlue} />
          <Text style={styles.messageText}>
            Você receberá um comprovante por email. Seu agendamento está confirmado!
          </Text>
        </Animated.View>

        <Animated.View style={{ opacity: fadeAnim, width: '100%' }}>
          <TouchableOpacity
            style={styles.button}
            onPress={handleVoltar}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonText}>Voltar para Agendamentos</Text>
            <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

const { width: screenWidth } = Dimensions.get('window');
const isSmall = isSmallScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: getResponsivePadding(isSmall ? 20 : 24),
    paddingVertical: getResponsivePadding(40),
  },
  iconContainer: {
    marginBottom: getResponsivePadding(30),
  },
  iconCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  title: {
    fontSize: getResponsiveFontSize(isSmall ? 28 : 32),
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
    marginBottom: getResponsivePadding(8),
  },
  subtitle: {
    fontSize: getResponsiveFontSize(isSmall ? 14 : 16),
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: getResponsivePadding(30),
  },
  infoCard: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: getResponsivePadding(20),
    width: '100%',
    marginBottom: getResponsivePadding(24),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: getResponsivePadding(8),
  },
  infoTextContainer: {
    marginLeft: getResponsivePadding(16),
    flex: 1,
  },
  infoLabel: {
    fontSize: getResponsiveFontSize(isSmall ? 12 : 14),
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: getResponsiveFontSize(isSmall ? 16 : 18),
    fontWeight: '600',
    color: Colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: getResponsivePadding(8),
  },
  messageContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.cardAlt,
    borderRadius: 12,
    padding: getResponsivePadding(16),
    marginBottom: getResponsivePadding(24),
    width: '100%',
    borderLeftWidth: 4,
    borderLeftColor: Colors.headerBlue,
  },
  messageText: {
    flex: 1,
    fontSize: getResponsiveFontSize(isSmall ? 13 : 14),
    color: Colors.text,
    marginLeft: getResponsivePadding(12),
    lineHeight: 20,
  },
  button: {
    backgroundColor: Colors.headerBlue,
    borderRadius: 12,
    paddingVertical: getResponsivePadding(16),
    paddingHorizontal: getResponsivePadding(24),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    shadowColor: Colors.headerBlue,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: getResponsiveFontSize(isSmall ? 16 : 18),
    fontWeight: '600',
    marginRight: getResponsivePadding(8),
  },
});
