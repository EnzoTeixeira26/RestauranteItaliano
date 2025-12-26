import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Modal, ScrollView } from "react-native";
import axios from "axios";
import { Ionicons } from '@expo/vector-icons';

export default function ExcluirConta(props) {
    const navigation = props.navigation;
    const user = props.route.params.user;
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [isConfirmModalVisible, setIsConfirmModalVisible] = useState(false);

    const handleConfirmar = () => {
        setIsConfirmModalVisible(true);
    };

    const handleExcluirConta = async () => {
        try {
            await axios.delete(`http://localhost:8080/api/v1/usuario/${user.id}`);
            await AsyncStorage.multiRemove(["usuarioNome", "usuarioId", "usuarioEmail", "usuarioCompleto", "carrinhoArray"]);
            setIsConfirmModalVisible(false);
            setIsModalVisible(true);
        } catch (error) {
            console.error('Erro ao excluir conta:', error);
            alert('Erro durante a exclusão da conta. Tente novamente.');
        }
    };

    const handleCancelar = () => {
        navigation.goBack();
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity 
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <Ionicons name="arrow-back" size={24} color="#E0B95E" />
                    <Text style={styles.backButtonText}>Voltar</Text>
                </TouchableOpacity>
                
                <Ionicons name="warning" size={50} color="#E0B95E" />
                <Text style={styles.headerTitle}>Atenção!</Text>
                <Text style={styles.headerSubtitle}>Exclusão de Conta</Text>
            </View>

            <View style={styles.content}>
                <View style={styles.warningCard}>
                    <View style={styles.warningHeader}>
                        <Ionicons name="person-remove" size={40} color="#E53935" />
                        <Text style={styles.warningTitle}>Confirmar Exclusão</Text>
                    </View>
                    
                    <Text style={styles.userGreeting}>
                        Olá, <Text style={styles.userName}>{user.nome}</Text>!
                    </Text>
                    
                    <Text style={styles.warningText}>
                        Tem certeza que deseja excluir definitivamente sua conta?
                    </Text>
                    
                    <View style={styles.warningDetails}>
                        <View style={styles.warningItem}>
                            <Ionicons name="close-circle" size={20} color="#E53935" />
                            <Text style={styles.warningItemText}>
                                Todos os seus dados pessoais serão apagados
                            </Text>
                        </View>
                        <View style={styles.warningItem}>
                            <Ionicons name="close-circle" size={20} color="#E53935" />
                            <Text style={styles.warningItemText}>
                                O histórico de pedidos será perdido
                            </Text>
                        </View>
                        <View style={styles.warningItem}>
                            <Ionicons name="close-circle" size={20} color="#E53935" />
                            <Text style={styles.warningItemText}>
                                Você não poderá mais acessar sua conta
                            </Text>
                        </View>
                        <View style={styles.warningItem}>
                            <Ionicons name="warning" size={20} color="#FFA000" />
                            <Text style={styles.warningItemText}>
                                Esta ação é irreversível!
                            </Text>
                        </View>
                    </View>
                </View>

                <View style={styles.buttonsContainer}>
                    <TouchableOpacity 
                        style={[styles.button, styles.deleteButton]} 
                        onPress={handleConfirmar}
                    >
                        <Ionicons name="trash" size={20} color="#FFFFFF" />
                        <Text style={styles.buttonText}>EXCLUIR CONTA</Text>
                    </TouchableOpacity>

                    <TouchableOpacity 
                        style={[styles.button, styles.cancelButton]} 
                        onPress={handleCancelar}
                    >
                        <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
                        <Text style={styles.buttonText}>MANTER CONTA</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <Modal
                transparent={true}
                animationType="fade"
                visible={isConfirmModalVisible}
                onRequestClose={() => setIsConfirmModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        <View style={styles.modalIcon}>
                            <Ionicons name="warning" size={60} color="#E53935" />
                        </View>
                        <Text style={styles.modalTitle}>Confirmação Final</Text>
                        <Text style={styles.modalText}>
                            Você tem absoluta certeza?{'\n'}
                            Esta ação não pode ser desfeita!
                        </Text>
                        <View style={styles.modalButtons}>
                            <TouchableOpacity 
                                style={[styles.modalButton, styles.modalConfirmButton]} 
                                onPress={handleExcluirConta}
                            >
                                <Text style={styles.modalButtonText}>CONFIRMAR EXCLUSÃO</Text>
                            </TouchableOpacity>
                            <TouchableOpacity 
                                style={[styles.modalButton, styles.modalCancelButton]} 
                                onPress={() => setIsConfirmModalVisible(false)}
                            >
                                <Text style={styles.modalButtonText}>CANCELAR</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            <Modal
                transparent={true}
                animationType="fade"
                visible={isModalVisible}
                onRequestClose={() => setIsModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        <View style={styles.modalIcon}>
                            <Ionicons name="checkmark-circle" size={60} color="#4CAF50" />
                        </View>
                        <Text style={styles.modalTitle}>Conta Excluída</Text>
                        <Text style={styles.modalText}>
                            Sua conta foi{'\n'}
                            excluída com sucesso
                        </Text>
                        <TouchableOpacity 
                            style={styles.modalButton} 
                            onPress={() => {
                                navigation.navigate('Cardapio');
                                setIsModalVisible(false);
                            }}
                        >
                            <Text style={styles.modalButtonText}>IR PARA O CARDÁPIO</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            <View style={styles.footer}>
                <Text style={styles.footerText}>
                    Esperamos vê-lo novamente em breve! 👋
                </Text>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        backgroundColor: '#f8ebd2',
    },
    header: {
        backgroundColor: '#8B1E1E',
        paddingVertical: 30,
        paddingHorizontal: 20,
        alignItems: 'center',
        borderBottomLeftRadius: 25,
        borderBottomRightRadius: 25,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 8,
    },
    backButton: {
        position: 'absolute',
        left: 20,
        top: 25,
        flexDirection: 'row',
        alignItems: 'center',
        padding: 8,
    },
    backButtonText: {
        color: '#E0B95E',
        fontSize: 16,
        fontWeight: '600',
        marginLeft: 5,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#FFFFFF',
        fontFamily: 'serif',
        marginTop: 10,
        marginBottom: 5,
    },
    headerSubtitle: {
        fontSize: 16,
        color: '#E0B95E',
        fontStyle: 'italic',
    },
    content: {
        flex: 1,
        padding: 25,
    },
    warningCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        padding: 25,
        marginBottom: 25,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5,
        borderWidth: 2,
        borderColor: '#E53935',
    },
    warningHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
        justifyContent: 'center',
        gap: 15,
    },
    warningTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#E53935',
        fontFamily: 'serif',
    },
    userGreeting: {
        fontSize: 18,
        textAlign: 'center',
        color: '#5D4037',
        marginBottom: 15,
    },
    userName: {
        fontWeight: 'bold',
        color: '#8B1E1E',
        fontStyle: 'italic',
    },
    warningText: {
        fontSize: 16,
        textAlign: 'center',
        color: '#5D4037',
        marginBottom: 20,
        lineHeight: 22,
        fontWeight: '600',
    },
    warningDetails: {
        gap: 12,
    },
    warningItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    warningItemText: {
        fontSize: 14,
        color: '#5D4037',
        flex: 1,
        lineHeight: 18,
    },
    buttonsContainer: {
        gap: 15,
    },
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        paddingVertical: 18,
        borderRadius: 25,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 6,
    },
    deleteButton: {
        backgroundColor: '#E53935',
        borderWidth: 2,
        borderColor: '#8B1E1E',
    },
    cancelButton: {
        backgroundColor: '#5D4037',
        borderWidth: 2,
        borderColor: '#8B1E1E',
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    modalOverlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(139, 30, 30, 0.95)',
    },
    modalContainer: {
        backgroundColor: '#FFFFFF',
        padding: 30,
        borderRadius: 25,
        width: '85%',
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
        marginBottom: 15,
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
        paddingVertical: 15,
        borderRadius: 15,
        alignItems: 'center',
    },
    modalConfirmButton: {
        backgroundColor: '#E53935',
    },
    modalCancelButton: {
        backgroundColor: '#5D4037',
    },
    modalButtonText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    footer: {
        padding: 20,
        alignItems: 'center',
        backgroundColor: '#5D4037',
        marginTop: 20,
    },
    footerText: {
        color: '#E0B95E',
        fontSize: 14,
        fontStyle: 'italic',
        fontWeight: 'bold',
    },
});