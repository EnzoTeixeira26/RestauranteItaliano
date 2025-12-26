import { StatusBar } from 'expo-status-bar';
import { View, StyleSheet } from 'react-native';
import { useFonts } from 'expo-font';
import { PlayfairDisplay_400Regular, PlayfairDisplay_700Bold } from '@expo-google-fonts/playfair-display';
import { Lora_400Regular, Lora_400Italic, Lora_700Bold } from '@expo-google-fonts/lora';
import { ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Inicio from './componentes/Cadastros/Inicio';
import Cardapio from './componentes/Cadastros/Cardapio';
import CadastrarUsuario from './componentes/Usuario/CadastrarUsuario';
import DataUsuario from './componentes/Usuario/DataUsuario';
import PerfilUsuario from './componentes/Usuario/PerfilUsuario';
import ExcluirConta from './componentes/Usuario/ExcluirConta';
import AtualizarDados from './componentes/Usuario/AtualizarDados';
import Carrinho from './componentes/Cadastros/Carrinho';

export default function App() {

  const [fontsLoaded, fontError] = useFonts({
    PlayfairDisplay_400Regular,
    PlayfairDisplay_700Bold,
    Lora_400Regular,
    Lora_400Italic,
    Lora_700Bold,
  });

  if (!fontsLoaded && !fontError) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#E0B95E" />
      </View>
    );
  }

  const Stack = createNativeStackNavigator()
  
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Inicio">
        <Stack.Screen name="Inicio" component={Inicio} options={{ headerShown: false}} />
        <Stack.Screen name="Cardapio" component={Cardapio} options={{ headerShown: false}} />
        <Stack.Screen name="CadastrarUsuario" component={CadastrarUsuario} options={{ headerShown: false}}/>
        <Stack.Screen name="DataUsuario" component={DataUsuario} options={{ headerShown: false}}/>
        <Stack.Screen name="PerfilUsuario" component={PerfilUsuario} options={{ headerShown: false}}/>
        <Stack.Screen name="ExcluirConta" component={ExcluirConta} options={{ headerShown: false}}/>
        <Stack.Screen name="AtualizarDados" component={AtualizarDados} options={{ headerShown: false}}/>
        <Stack.Screen name="Carrinho" component={Carrinho} options={{ headerShown: false}}/>
      </Stack.Navigator>
    </NavigationContainer>
  );
}
