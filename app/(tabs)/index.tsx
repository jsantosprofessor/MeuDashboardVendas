import React, { useReducer, useRef } from 'react';
import { Animated, StyleSheet, Text, TouchableWithoutFeedback, View } from 'react-native';
import Svg, { Line, Rect, Text as SvgText } from 'react-native-svg';

// 1. ESTADO INICIAL E REDUCER
const initialState = {
  totalRevenue: 80,
  salesData: [50, 30] // Começamos com duas vendas iniciais
};

function salesReducer(state, action) {
  switch (action.type) {
    case 'ADD_SALE':
      // Gera um valor de venda aleatório entre 10 e 100
      const newSale = Math.floor(Math.random() * 90) + 10;

      // Adiciona a nova venda na lista
      let newData = [...state.salesData, newSale];

      // Se tiver mais de 5 barras no gráfico, remove a mais antiga (para não quebrar a tela)
      if (newData.length > 5) newData.shift();

      return {
        totalRevenue: state.totalRevenue + newSale,
        salesData: newData
      };
    default:
      return state;
  }
}

// 2. COMPONENTE PERSONALIZADO
const StatCard = ({ title, value, color }) => (
  <View style={[styles.card, { borderLeftColor: color }]}>
    <Text style={styles.cardTitle}>{title}</Text>
    <Text style={[styles.cardValue, { color: color }]}>R$ {value}</Text>
  </View>
);

// 3. COMPONENTE ANIMADO (BOTÃO)
const AnimatedButton = ({ onPress }) => {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scale, { toValue: 0.9, useNativeDriver: true }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, { toValue: 1, friction: 3, tension: 40, useNativeDriver: true }).start();
    onPress(); // Dispara a ação de adicionar venda após a animação
  };

  return (
    <TouchableWithoutFeedback onPressIn={handlePressIn} onPressOut={handlePressOut}>
      <Animated.View style={[styles.button, { transform: [{ scale }] }]}>
        <Text style={styles.buttonText}>Registrar Nova Venda</Text>
      </Animated.View>
    </TouchableWithoutFeedback>
  );
};

// 4. APLICATIVO PRINCIPAL E MONTAGEM DA TELA
export default function DashboardScreen() {
  // Conectando nosso Reducer à Tela
  const [state, dispatch] = useReducer(salesReducer, initialState);

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Dashboard Móvel</Text>

      {/* Usando nosso Componente Customizado */}
      <StatCard title="Faturamento Total" value={state.totalRevenue} color="#0aee52" />

      {/* Usando nosso Componente Animado */}
      <AnimatedButton onPress={() => dispatch({ type: 'ADD_SALE' })} />

      {/* Integração SVG: Gráfico Dinâmico */}
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Últimas Vendas</Text>
        <Svg height="200" width="300">
          {/* Eixo Base do Gráfico */}
          <Line x1="10" y1="180" x2="290" y2="180" stroke="#ccc" strokeWidth="2" />

          {/* Loop para desenhar as barras baseado no Estado */}
          {state.salesData.map((saleValue, index) => {
            const barWidth = 40;
            const spacing = 15;
            const xPosition = 20 + (index * (barWidth + spacing));
            const barHeight = saleValue; // O valor da venda define a altura
            const yPosition = 180 - barHeight; // O SVG desenha de cima pra baixo, então subtraímos

            return (
              <React.Fragment key={index}>
                <Rect
                  x={xPosition}
                  y={yPosition}
                  width={barWidth}
                  height={barHeight}
                  fill="#3498db"
                  rx="5" // Arredonda os cantos da barra
                />
                <SvgText x={xPosition + 10} y={yPosition - 5} fill="#666" fontSize="12" fontWeight="bold">
                  {saleValue}
                </SvgText>
              </React.Fragment>
            );
          })}
        </Svg>
      </View>
    </View>
  );
}

// 5. ESTILIZAÇÃO GERAL
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f4f4', padding: 20, paddingTop: 60 },
  header: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, color: '#333' },

  /* Estilos do StatCard */
  card: { backgroundColor: '#fff', padding: 20, borderRadius: 10, borderLeftWidth: 5, elevation: 2, marginBottom: 20 },
  cardTitle: { fontSize: 14, color: '#888', textTransform: 'uppercase' },
  cardValue: { fontSize: 32, fontWeight: 'bold', marginTop: 5 },

  /* Estilos do Botão */
  button: { backgroundColor: '#6200ea', padding: 15, borderRadius: 30, alignItems: 'center', marginBottom: 30, elevation: 3 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },

  /* Estilos do Container do Gráfico */
  chartContainer: { backgroundColor: '#fff', padding: 15, borderRadius: 10, elevation: 2, alignItems: 'center' },
  chartTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 15, alignSelf: 'flex-start' }
});