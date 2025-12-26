import React, { useState, useEffect } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { View, StyleSheet, TouchableOpacity, Text, Modal } from "react-native";
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function DataUsuario({ navigation }) {
    const [colorIconeCart, setcolorIconeCart] = useState("#8B1E1E")
    const [colorIconeUser, setcolorIconeUser] = useState("#8B1E1E")
    const [logado, setLogado] = useState('ENTRAR')
    const [modalVisible, setModalVisible] = useState(false);
    const item = {};

    useFocusEffect(
        React.useCallback(() => {
            const fetchNomeUsuario = async () => {
                try {
                    const nome = await AsyncStorage.getItem('usuarioNome')
                    if (nome !== null) {
                        setLogado(nome)
                    } else {
                        setLogado('ENTRAR')
                    }
                } catch (error) {
                    console.error('Erro ao recuperar o nome do usuário:', error)
                }
            };

            fetchNomeUsuario()
        }, [])
    );

    const showLoginModal = () => {
        setModalVisible(true)
    };

    const closeLoginModal = () => {
        setModalVisible(false)
    };

    const handleUserPress = async () => {
        const usuarioNome = await AsyncStorage.getItem('usuarioNome');
        if (usuarioNome && usuarioNome !== 'ENTRAR') {
            try {
                const usuarioCompleto = await AsyncStorage.getItem('usuarioCompleto');
                if (usuarioCompleto) {
                    const user = JSON.parse(usuarioCompleto);
                    navigation.navigate('PerfilUsuario', { user });
                } else {
                    navigation.navigate('CadastrarUsuario');
                }
            } catch (error) {
                navigation.navigate('CadastrarUsuario');
            }
        } else {
            navigation.navigate('CadastrarUsuario');
        }
    };

    return (
        <View style={styles.container}>
            {/* Carrinho */}
            <TouchableOpacity 
                style={styles.iconeContainer} 
                onMouseEnter={() => { setcolorIconeCart('#E53935') }}
                onMouseLeave={() => { setcolorIconeCart('#8B1E1E') }} 
                onPress={() => {
                    if (logado === 'ENTRAR') {
                        showLoginModal();
                    } else {
                        navigation.navigate('Carrinho', { item })
                    }
                }}
            >
                <View style={styles.iconWrapper}>
                    <Ionicons name="cart" size={32} color={colorIconeCart} />
                    {logado !== 'ENTRAR' && (
                        <View style={styles.cartBadge}>
                            <Ionicons name="alert-circle" size={10} color="#FFFFFF" />
                        </View>
                    )}
                </View>
                <Text style={[styles.iconText, { color: colorIconeCart }]}>Carrinho</Text>
            </TouchableOpacity>

            {/* Usuário */}
            <TouchableOpacity
                style={styles.userContainer}
                onMouseEnter={() => { setcolorIconeUser('#E53935') }}
                onMouseLeave={() => { setcolorIconeUser('#8B1E1E') }}
                onPress={handleUserPress}
            >
                <View style={styles.userInfo}>
                    <Text style={[styles.userText, { color: colorIconeUser }]}>
                        {logado === 'ENTRAR' ? 'Entrar' : `Olá, ${logado}!`}
                    </Text>
                    <Ionicons name={logado === 'ENTRAR' ? "log-in" : "person-circle"} size={28} color={colorIconeUser} />
                </View>
            </TouchableOpacity>

            {/* Modal de Login */}
            <Modal
                transparent={true}
                visible={modalVisible}
                animationType="fade"
                onRequestClose={closeLoginModal}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        <Ionicons name="warning" size={50} color="#E0B95E" style={styles.modalIcon} />
                        <Text style={styles.modalTitle}>Atenção!</Text>
                        <Text style={styles.modalText}>
                            Você precisa estar logado para{'\n'}acessar o carrinho!
                        </Text>
                        <View style={styles.modalButtons}>
                            <TouchableOpacity 
                                style={[styles.modalButton, styles.modalButtonPrimary]} 
                                onPress={() => {
                                    closeLoginModal();
                                    navigation.navigate('CadastrarUsuario');
                                }}
                            >
                                <Ionicons name="log-in" size={16} color="#FFFFFF" />
                                <Text style={styles.modalButtonText}>Entrar</Text>
                            </TouchableOpacity>
                            <TouchableOpacity 
                                style={[styles.modalButton, styles.modalButtonSecondary]} 
                                onPress={closeLoginModal}
                            >
                                <Ionicons name="close" size={16} color="#FFFFFF" />
                                <Text style={styles.modalButtonText}>Cancelar</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

// Os styles permanecem os mesmos...
const styles = StyleSheet.create({
    container: {
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
        backgroundColor: '#f8ebd2',
        borderBottomWidth: 2,
        borderBottomColor: '#E0B95E',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 3,
    },
    iconeContainer: {
        alignItems: 'center',
        padding: 10,
        borderRadius: 12,
        backgroundColor: 'transparent',
    },
    iconWrapper: {
        position: 'relative',
    },
    cartBadge: {
        position: 'absolute',
        top: -5,
        right: -5,
        backgroundColor: '#E53935',
        width: 18,
        height: 18,
        borderRadius: 9,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#f8ebd2',
    },
    iconText: {
        fontSize: 12,
        fontWeight: '600',
        marginTop: 4,
        fontFamily: 'serif',
    },
    userContainer: {
        alignItems: 'center',
        padding: 10,
        borderRadius: 12,
        backgroundColor: 'transparent',
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    userText: {
        fontSize: 14,
        fontWeight: 'bold',
        fontFamily: 'serif',
        textTransform: 'capitalize',
    },
    modalOverlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(139, 30, 30, 0.9)',
    },
    modalContainer: {
        backgroundColor: '#FFFFFF',
        padding: 30,
        borderRadius: 20,
        width: '80%',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
        borderWidth: 3,
        borderColor: '#E0B95E',
    },
    modalIcon: {
        marginBottom: 15,
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#8B1E1E',
        marginBottom: 10,
        fontFamily: 'serif',
        textAlign: 'center',
    },
    modalText: {
        fontSize: 16,
        marginBottom: 25,
        textAlign: 'center',
        color: '#5D4037',
        lineHeight: 22,
    },
    modalButtons: {
        flexDirection: 'row',
        gap: 15,
        width: '100%',
    },
    modalButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 12,
        borderRadius: 12,
    },
    modalButtonPrimary: {
        backgroundColor: '#8B1E1E',
    },
    modalButtonSecondary: {
        backgroundColor: '#E0B95E',
    },
    modalButtonText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: 'bold',
    },
});