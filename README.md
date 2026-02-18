# 🐮 CowHand

**CowHand** é um aplicativo mobile 100% offline para controle de gastos pessoais, feito com **React Native + TypeScript**. Inspirado no termo popular angolano "mão de vaca", o app ajuda usuários a gerirem melhor seu dinheiro com simplicidade e inteligência — mesmo sem acesso à internet.

## 📱 Funcionalidades

- Adição e categorização de despesas
- Definição de limite de gastos mensal (em Kwanza)
- Cálculo automático do valor confortável por dia/semana
- Reajuste dinâmico do orçamento diário com base nos gastos
- Comparação entre os gastos do mês atual e anterior
- Exportação dos gastos mensais em PDF
- Estimativa de quanto pode ser gasto no fim de semana
- Interface leve e rápida, com **modo escuro** nativo

---

## 🛠️ Tecnologias Utilizadas

- **React Native** (com Expo)
- **TypeScript**
- **AsyncStorage** (para persistência local de dados)
- **React Navigation**
- **react-native-pdf-lib** (ou similar para exportação)
- Estilização com **Tailwind CSS via NativeWind**
- Icons: **Phosphor Icons / Lucide**

---

## 🎨 Tema

Dark mode only, com paleta moderna voltada para economia e tecnologia:
- 🟢 Verde: indicadores positivos, saldo, economia
- 🔴 Vermelho: estouro de limite
- 🟡 Amarelo: gastos de atenção
- 🎩 Vaca estilosa com óculos escuros e terno como mascote

---

## 🚫 Sem Back-End

Este projeto é **100% offline**, não requer login, rede ou sincronização com servidores. Os dados ficam armazenados localmente no dispositivo do usuário.

---

## 📦 Instalação

```bash
git clone https://github.com/seu-usuario/cowhand.git
cd cowhand
npm install
npx expo start
