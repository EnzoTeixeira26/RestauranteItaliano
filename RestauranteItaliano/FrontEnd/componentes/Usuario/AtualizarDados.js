import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Modal, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';

export default function AtualizarDados(props) {
    const { navigation, route } = props;
    const [user, setUser] = useState(route.params?.user || {});
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [telefone, setTelefone] = useState('');
    const [endereco, setEndereco] = useState('');
    const [cpf, setCpf] = useState('');
    const [senha, setSenha] = useState('');
    const [confirmarSenha, setConfirmarSenha] = useState('');
    const [isModalVisible, setIsModalVisible] = useState(false);

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                if (route.params?.user) {
                    setUser(route.params.user);
                    setNome(route.params.user.nome || '');
                    setEmail(route.params.user.email || '');
                    setTelefone(route.params.user.telefone || '');
                    setEndereco(route.params.user.endereco || '');
                    setCpf(route.params.user.cpf || '');
                } else {
                    const usuarioCompleto = await AsyncStorage.getItem('usuarioCompleto');
                    if (usuarioCompleto) {
                        const userData = JSON.parse(usuarioCompleto);
                        setUser(userData);
                        setNome(userData.nome || '');
                        setEmail(userData.email || '');
                        setTelefone(userData.telefone || '');
                        setEndereco(userData.endereco || '');
                        setCpf(userData.cpf || '');
                    }
                }
            } catch (error) {
                console.error('Erro ao carregar dados do usuário:', error);
            }
        };

        fetchUserData();
    }, [route.params]);

    const handleAtualizar = async () => {
        if (!nome || !email || !telefone) {
            Alert.alert('Atenção', 'Por favor, preencha todos os campos obrigatórios');
            return;
        }

        
        if (senha || confirmarSenha) {
            if (!senha || !confirmarSenha) {
                Alert.alert('Atenção', 'Preencha ambos os campos de senha');
                return;
            }
            
            if (senha !== confirmarSenha) {
                Alert.alert('Atenção', 'As senhas não coincidem');
                return;
            }
            
            if (senha.length < 6) {
                Alert.alert('Atenção', 'A senha deve ter pelo menos 6 caracteres');
                return;
            }
        }

        try {
            const usuarioId = await AsyncStorage.getItem('usuarioId');
            if (!usuarioId) {
                Alert.alert('Erro', 'Usuário não identificado');
                return;
            }

            const dadosAtualizados = {
                nome: nome,
                email: email,
                endereco: endereco,
                telefone: telefone,
                cpf: cpf, 
            };

            
            if (senha && senha.trim() !== '') {
                dadosAtualizados.senha = senha;
            } else {
                // dadosAtualizados.senha = user.senha; 
            }

            console.log('Dados enviados para atualização:', {
                ...dadosAtualizados,
                senha: senha ? '***' : '(mantida)'
            });

            const response = await axios.put(`http://localhost:8080/api/v1/usuario/${usuarioId}`, dadosAtualizados);
            
            if (response.status === 200) {
                const primeiroNome = nome.split(' ')[0];
                await AsyncStorage.setItem('usuarioNome', primeiroNome);
                
                const updatedUser = { 
                    ...user, 
                    ...dadosAtualizados
                };
                
                if (updatedUser.senha) {
                    delete updatedUser.senha;
                }
                
                await AsyncStorage.setItem('usuarioCompleto', JSON.stringify(updatedUser));
                

                setSenha('');
                setConfirmarSenha('');
                
                setIsModalVisible(true);
            }
        } catch (error) {
            console.error('Erro ao atualizar dados:', error);
            if (error.response) {
                console.error('Resposta do erro:', error.response.data);
                Alert.alert('Erro', `Não foi possível atualizar os dados: ${error.response.data.message || 'Erro desconhecido'}`);
            } else {
                Alert.alert('Erro', 'Não foi possível atualizar os dados');
            }
        }
    };

    const handleModalClose = () => {
        setIsModalVisible(false);
        navigation.navigate('PerfilUsuario', { 
            user: { ...user, nome, email, telefone, endereco, cpf } 
        });
    };

    const formatarCPF = (cpf) => {
        if (!cpf) return '';
        
        cpf = cpf.replace(/\D/g, '');
        
        if (cpf.length <= 3) return cpf;
        if (cpf.length <= 6) return `${cpf.slice(0, 3)}.${cpf.slice(3)}`;
        if (cpf.length <= 9) return `${cpf.slice(0, 3)}.${cpf.slice(3, 6)}.${cpf.slice(6)}`;
        
        return `${cpf.slice(0, 3)}.${cpf.slice(3, 6)}.${cpf.slice(6, 9)}-${cpf.slice(9, 11)}`;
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
                
                <Ionicons name="create" size={40} color="#E0B95E" />
                <Text style={styles.headerTitle}>Editar Perfil</Text>
                <Text style={styles.headerSubtitle}>Atualize suas informações</Text>
            </View>

            <View style={styles.formContainer}>
                <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>
                        Nome Completo <Text style={styles.required}>*</Text>
                    </Text>
                    <View style={styles.inputWrapper}>
                        <Ionicons name="person" size={20} color="#8B1E1E" style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Seu nome completo"
                            value={nome}
                            onChangeText={setNome}
                        />
                    </View>
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>
                        CPF
                    </Text>
                    <View style={[styles.inputWrapper, styles.disabledInput]}>
                        <Ionicons name="card" size={20} color="#8B1E1E" style={styles.inputIcon} />
                        <TextInput
                            style={[styles.input, styles.disabledText]}
                            placeholder="CPF"
                            value={formatarCPF(cpf)}
                            editable={false}
                            selectTextOnFocus={false}
                        />
                    </View>
                    <Text style={styles.helperText}>
                        CPF não pode ser alterado
                    </Text>
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>
                        Email <Text style={styles.required}>*</Text>
                    </Text>
                    <View style={styles.inputWrapper}>
                        <Ionicons name="mail" size={20} color="#8B1E1E" style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="seu_email@exemplo.com"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />
                    </View>
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>
                        Telefone <Text style={styles.required}>*</Text>
                    </Text>
                    <View style={styles.inputWrapper}>
                        <Ionicons name="call" size={20} color="#8B1E1E" style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="11 99999-9999"
                            value={telefone}
                            onChangeText={setTelefone}
                            keyboardType="phone-pad"
                        />
                    </View>
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Endereço</Text>
                    <View style={styles.inputWrapper}>
                        <Ionicons name="location" size={20} color="#8B1E1E" style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Rua, número - Bairro - Cidade"
                            value={endereco}
                            onChangeText={setEndereco}
                        />
                    </View>
                </View>

                <View style={styles.sectionDivider}>
                    <Text style={styles.sectionTitle}>Alterar Senha</Text>
                    <Text style={styles.sectionSubtitle}>
                        Preencha apenas se desejar alterar sua senha
                    </Text>
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Nova Senha</Text>
                    <View style={styles.inputWrapper}>
                        <Ionicons name="lock-closed" size={20} color="#8B1E1E" style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Deixe em branco para manter a atual"
                            value={senha}
                            onChangeText={setSenha}
                            secureTextEntry
                        />
                    </View>
                    {senha && (
                        <Text style={[styles.helperText, styles.warningText]}>
                            • A senha será alterada
                        </Text>
                    )}
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Confirmar Nova Senha</Text>
                    <View style={styles.inputWrapper}>
                        <Ionicons name="lock-closed" size={20} color="#8B1E1E" style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Confirme a nova senha"
                            value={confirmarSenha}
                            onChangeText={setConfirmarSenha}
                            secureTextEntry
                        />
                    </View>
                    {confirmarSenha && senha !== confirmarSenha && (
                        <Text style={[styles.helperText, styles.errorText]}>
                            • As senhas não coincidem
                        </Text>
                    )}
                    {confirmarSenha && senha === confirmarSenha && (
                        <Text style={[styles.helperText, styles.successText]}>
                            • Senhas coincidem
                        </Text>
                    )}
                </View>

                <View style={styles.buttonsContainer}>
                    <TouchableOpacity 
                        style={[styles.button, styles.saveButton]} 
                        onPress={handleAtualizar}
                    >
                        <Ionicons name="save" size={20} color="#FFFFFF" />
                        <Text style={styles.buttonText}>SALVAR ALTERAÇÕES</Text>
                    </TouchableOpacity>

                    <TouchableOpacity 
                        style={[styles.button, styles.cancelButton]} 
                        onPress={() => navigation.goBack()}
                    >
                        <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
                        <Text style={styles.buttonText}>CANCELAR</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <Modal
                transparent={true}
                animationType="fade"
                visible={isModalVisible}
                onRequestClose={() => setIsModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        <View style={styles.modalIconContainer}>
                            <Ionicons name="checkmark-circle" size={60} color="#4CAF50" />
                        </View>
                        <Text style={styles.modalTitle}>Perfeito!</Text>
                        <Text style={styles.modalText}>
                            Seus dados foram{'\n'}
                            atualizados com sucesso!
                        </Text>
                        <TouchableOpacity 
                            style={styles.modalButton} 
                            onPress={handleModalClose}
                        >
                            <Text style={styles.modalButtonText}>CONTINUAR</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </ScrollView>
    );
}

// Os styles permanecem os mesmos...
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
    formContainer: {
        flex: 1,
        padding: 25,
    },
    inputGroup: {
        marginBottom: 20,
    },
    inputLabel: {
        fontSize: 16,
        fontWeight: '600',
        color: '#5D4037',
        marginBottom: 8,
        marginLeft: 5,
    },
    required: {
        color: '#E53935',
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderWidth: 2,
        borderColor: '#E0B95E',
        borderRadius: 15,
        paddingHorizontal: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 3,
    },
    disabledInput: {
        backgroundColor: '#f5f5f5',
        borderColor: '#CCCCCC',
    },
    inputIcon: {
        marginRight: 10,
    },
    input: {
        flex: 1,
        paddingVertical: 15,
        fontSize: 16,
        color: '#5D4037',
    },
    disabledText: {
        color: '#666666',
    },
    helperText: {
        fontSize: 12,
        color: '#666666',
        marginTop: 5,
        marginLeft: 5,
        fontStyle: 'italic',
    },
    warningText: {
        color: '#FF9800',
        fontWeight: 'bold',
    },
    errorText: {
        color: '#F44336',
        fontWeight: 'bold',
    },
    successText: {
        color: '#4CAF50',
        fontWeight: 'bold',
    },
    sectionDivider: {
        marginTop: 10,
        marginBottom: 20,
        paddingTop: 20,
        borderTopWidth: 1,
        borderTopColor: '#E0B95E',
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#8B1E1E',
        marginBottom: 5,
    },
    sectionSubtitle: {
        fontSize: 14,
        color: '#5D4037',
        fontStyle: 'italic',
    },
    buttonsContainer: {
        marginTop: 10,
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
    saveButton: {
        backgroundColor: '#8B1E1E',
        borderWidth: 2,
        borderColor: '#E0B95E',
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
        backgroundColor: 'rgba(139, 30, 30, 0.9)',
    },
    modalContainer: {
        backgroundColor: '#FFFFFF',
        padding: 35,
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
    modalIconContainer: {
        marginBottom: 15,
    },
    modalTitle: {
        fontSize: 24,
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
    modalButton: {
        backgroundColor: '#8B1E1E',
        paddingVertical: 15,
        paddingHorizontal: 40,
        borderRadius: 25,
        borderWidth: 2,
        borderColor: '#E0B95E',
    },
    modalButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
});