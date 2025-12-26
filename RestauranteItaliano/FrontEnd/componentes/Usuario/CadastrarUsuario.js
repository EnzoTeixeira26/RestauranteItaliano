import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Modal } from "react-native";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from '@expo/vector-icons';

export default function CadastrarUsuario({ navigation }) {
    const [isLogin, setIsLogin] = useState(false);
    const [nome, setNome] = useState('');
    const [telefone, setTelefone] = useState('');
    const [email, setEmail] = useState('');
    const [endereco, setEndereco] = useState('');
    const [cpf, setCpf] = useState('');
    const [senha, setSenha] = useState(''); 
    const [mensagem, setMensagem] = useState(''); 
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [loading, setLoading] = useState(false);
    const [usuarioCadastrado, setUsuarioCadastrado] = useState(null);

    const handleCadastrar = async () => {
        if (!nome || !telefone || !email || !endereco || !cpf || !senha) {
            setMensagem('Preencha todos os campos');
            return;
        }

        if (telefone.length < 10) {
            setMensagem('Telefone deve ter pelo menos 10 dígitos');
            return;
        }

        if (cpf.length !== 11) {
            setMensagem('CPF deve ter 11 dígitos');
            return;
        }

        setLoading(true);

        try {
            const response = await axios.get('http://localhost:8080/api/v1/usuario');
            const users = response.data;
            
            const telefoneExistente = users.some(user => user.telefone === telefone);
            const cpfExistente = users.some(user => user.cpf === cpf);
            const emailExistente = users.some(user => user.email === email);

            if (telefoneExistente) {
                setMensagem('Já existe um cadastro com este telefone');
                setLoading(false);
                return;
            }

            if (cpfExistente) {
                setMensagem('Já existe um cadastro com este CPF');
                setLoading(false);
                return;
            }

            if (emailExistente) {
                setMensagem('Já existe um cadastro com este email');
                setLoading(false);
                return;
            }

            const userNovo = {
                nome: nome,
                cpf: cpf,
                telefone: telefone,
                email: email,
                endereco: endereco,
                senha: senha 
            };

            await axios.post('http://localhost:8080/api/v1/usuario', userNovo);
            
            setUsuarioCadastrado({
                email: email,
                senha: senha
            });
            
            setIsModalVisible(true);
            setMensagem('Cadastro realizado com sucesso!');
            
        } catch (error) {
            console.error('Erro ao cadastrar:', error);
            setMensagem('Erro ao realizar cadastro. Tente novamente.');
        } finally {
            setLoading(false);
        }
    };

    const handleLoginComSenha = async () => {
        const loginEmail = usuarioCadastrado ? usuarioCadastrado.email : email;
        const loginSenha = usuarioCadastrado ? usuarioCadastrado.senha : senha;

        if (!loginEmail || !loginSenha) {
            setMensagem('Preencha email e senha');
            return;
        }

        setLoading(true);

        try {
            const response = await axios.get('http://localhost:8080/api/v1/usuario');
            const dados = response.data;
            
            const usuarioEncontrado = dados.find(usuario => 
                usuario.email === loginEmail && usuario.senha === loginSenha
            );

            if (usuarioEncontrado) {
                const primeiroNome = usuarioEncontrado.nome.split(' ')[0];
                
                await AsyncStorage.multiSet([
                    ['usuarioNome', primeiroNome],
                    ['usuarioId', usuarioEncontrado.id.toString()],
                    ['usuarioEmail', usuarioEncontrado.email],
                    ['usuarioCompleto', JSON.stringify(usuarioEncontrado)]
                ]);
                
                setMensagem('');
                setUsuarioCadastrado(null);
                navigation.navigate('Cardapio');
            } else {
                setMensagem('Email ou senha incorretos');
            }
        } catch (error) {
            console.error('Erro no login:', error);
            setMensagem('Erro ao conectar com o servidor');
        } finally {
            setLoading(false);
        }
    };

    const handleChangeTelefone = (text) => {
        if (/^[0-9]*$/.test(text)) {
            setTelefone(text);
        }
    };

    const handleChangeCpf = (text) => {
        if (/^[0-9]*$/.test(text)) {
            setCpf(text);
        }
    };

    const limparCampos = () => {
        setNome('');
        setTelefone('');
        setEmail('');
        setEndereco('');
        setCpf('');
        setSenha('');
        setMensagem('');
    };

    const toggleModo = () => {
        setIsLogin(!isLogin);
        limparCampos();
        setUsuarioCadastrado(null);
    };

    const handleLoginAposCadastro = () => {
        setIsModalVisible(false);
        setIsLogin(true);
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity 
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <Ionicons name="arrow-back" size={24} color="#E0B95E" />
                    <Text style={styles.backButtonText}>Voltar</Text>
                </TouchableOpacity>
                
                <Ionicons name="restaurant" size={40} color="#E0B95E" />
                <Text style={styles.logo}>Sapori D'Italia</Text>
                <Text style={styles.subtitle}>
                    {isLogin ? 'BEM-VINDO!' : 'CADASTRE-SE'}
                </Text>
            </View>

            <View style={styles.formContainer}>
                {isLogin ? (
                    <>
                        <Text style={styles.title}>Acesse Sua Conta</Text>
                        
                        {usuarioCadastrado && (
                            <Text style={styles.infoText}>
                                <Ionicons name="checkmark-circle" size={16} color="#388E3C" />
                                {' '}Entrando com usuário recém-cadastrado
                            </Text>
                        )}
                        
                        <View style={styles.inputContainer}>
                            <Text style={styles.inputLabel}>
                                <Ionicons name="mail" size={16} color="#8B1E1E" />
                                {' '}Email
                            </Text>
                            <View style={styles.inputWrapper}>
                                <Ionicons name="mail-outline" size={20} color="#8B1E1E" style={styles.inputIcon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="seu_email@exemplo.com"
                                    value={usuarioCadastrado ? usuarioCadastrado.email : email}
                                    onChangeText={setEmail}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                />
                            </View>
                        </View>

                        <View style={styles.inputContainer}>
                            <Text style={styles.inputLabel}>
                                <Ionicons name="lock-closed" size={16} color="#8B1E1E" />
                                {' '}Senha
                            </Text>
                            <View style={styles.inputWrapper}>
                                <Ionicons name="lock-closed-outline" size={20} color="#8B1E1E" style={styles.inputIcon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Sua senha"
                                    value={usuarioCadastrado ? usuarioCadastrado.senha : senha}
                                    onChangeText={setSenha}
                                    secureTextEntry
                                />
                            </View>
                        </View>

                        <TouchableOpacity 
                            style={[styles.button, loading && styles.buttonDisabled]} 
                            onPress={handleLoginComSenha}
                            disabled={loading}
                        >
                            <Ionicons name="log-in" size={20} color="#FFFFFF" />
                            <Text style={styles.buttonText}>
                                {loading ? 'CARREGANDO...' : 'ENTRAR'}
                            </Text>
                        </TouchableOpacity>
                        
                        <TouchableOpacity onPress={toggleModo}>
                            <Text style={styles.toggleText}>
                                <Ionicons name="person-add" size={16} color="#8B1E1E" />
                                {' '}Não tem cadastro? Clique aqui
                            </Text>
                        </TouchableOpacity>
                        
                        <Text style={[styles.mensagem, mensagem.includes('Erro') && styles.mensagemError]}>
                            {mensagem}
                        </Text>
                    </>
                ) : (
                    <>
                        <Text style={styles.title}>Crie Sua Conta</Text>
                        
                        <View style={styles.inputContainer}>
                            <Text style={styles.inputLabel}>
                                <Ionicons name="person" size={16} color="#8B1E1E" />
                                {' '}Nome Completo
                            </Text>
                            <View style={styles.inputWrapper}>
                                <Ionicons name="person-outline" size={20} color="#8B1E1E" style={styles.inputIcon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Seu nome completo"
                                    value={nome}
                                    onChangeText={setNome}
                                />
                            </View>
                        </View>

                        <View style={styles.inputContainer}>
                            <Text style={styles.inputLabel}>
                                <Ionicons name="call" size={16} color="#8B1E1E" />
                                {' '}Telefone
                            </Text>
                            <View style={styles.inputWrapper}>
                                <Ionicons name="call-outline" size={20} color="#8B1E1E" style={styles.inputIcon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="11 99999-9999"
                                    value={telefone}
                                    onChangeText={handleChangeTelefone}
                                    keyboardType="numeric"
                                    maxLength={11}
                                />
                            </View>
                        </View>

                        <View style={styles.inputContainer}>
                            <Text style={styles.inputLabel}>
                                <Ionicons name="card" size={16} color="#8B1E1E" />
                                {' '}CPF
                            </Text>
                            <View style={styles.inputWrapper}>
                                <Ionicons name="card-outline" size={20} color="#8B1E1E" style={styles.inputIcon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="123.456.789-00"
                                    value={cpf}
                                    onChangeText={handleChangeCpf}
                                    keyboardType="numeric"
                                    maxLength={11}
                                />
                            </View>
                        </View>

                        <View style={styles.inputContainer}>
                            <Text style={styles.inputLabel}>
                                <Ionicons name="mail" size={16} color="#8B1E1E" />
                                {' '}Email
                            </Text>
                            <View style={styles.inputWrapper}>
                                <Ionicons name="mail-outline" size={20} color="#8B1E1E" style={styles.inputIcon} />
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

                        <View style={styles.inputContainer}>
                            <Text style={styles.inputLabel}>
                                <Ionicons name="location" size={16} color="#8B1E1E" />
                                {' '}Endereço
                            </Text>
                            <View style={styles.inputWrapper}>
                                <Ionicons name="location-outline" size={20} color="#8B1E1E" style={styles.inputIcon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Rua, número - Bairro - Cidade"
                                    value={endereco}
                                    onChangeText={setEndereco}
                                />
                            </View>
                        </View>

                        <View style={styles.inputContainer}>
                            <Text style={styles.inputLabel}>
                                <Ionicons name="lock-closed" size={16} color="#8B1E1E" />
                                {' '}Senha
                            </Text>
                            <View style={styles.inputWrapper}>
                                <Ionicons name="lock-closed-outline" size={20} color="#8B1E1E" style={styles.inputIcon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Crie uma senha segura"
                                    value={senha}
                                    onChangeText={setSenha}
                                    secureTextEntry
                                />
                            </View>
                        </View>

                        <TouchableOpacity 
                            style={[styles.button, loading && styles.buttonDisabled]} 
                            onPress={handleCadastrar}
                            disabled={loading}
                        >
                            <Ionicons name="person-add" size={20} color="#FFFFFF" />
                            <Text style={styles.buttonText}>
                                {loading ? 'CADASTRANDO...' : 'CADASTRAR'}
                            </Text>
                        </TouchableOpacity>
                        
                        <TouchableOpacity onPress={toggleModo}>
                            <Text style={styles.toggleText}>
                                <Ionicons name="log-in" size={16} color="#8B1E1E" />
                                {' '}Já tem cadastro? Entre aqui
                            </Text>
                        </TouchableOpacity>
                        
                        <Text style={[styles.mensagem, mensagem.includes('Erro') && styles.mensagemError]}>
                            {mensagem}
                        </Text>
                    </>
                )}
                
                {/* Modal de Sucesso */}
                <Modal
                    transparent={true}
                    animationType="fade"
                    visible={isModalVisible}
                    onRequestClose={() => setIsModalVisible(false)} 
                >
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContainer}>
                            <Ionicons name="checkmark-circle" size={50} color="#4CAF50" />
                            <Text style={styles.modalTitle}>Perfeito!</Text>
                            <Text style={styles.modalText}>
                                Cadastro realizado com sucesso!{'\n'}
                                Deseja entrar agora?
                            </Text>
                            <View style={styles.containerModalButton}>
                                <TouchableOpacity 
                                    style={[styles.modalButton, styles.modalButtonPrimary]} 
                                    onPress={handleLoginAposCadastro}
                                >
                                    <Ionicons name="log-in" size={16} color="#FFFFFF" />
                                    <Text style={styles.modalButtonText}>Sim, Entrar</Text>
                                </TouchableOpacity>
                                <TouchableOpacity 
                                    style={[styles.modalButton, styles.modalButtonSecondary]} 
                                    onPress={() => {
                                        setIsModalVisible(false);
                                        limparCampos();
                                        setUsuarioCadastrado(null);
                                    }}
                                >
                                    <Ionicons name="time" size={16} color="#FFFFFF" />
                                    <Text style={styles.modalButtonText}>Mais Tarde</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </Modal>
            </View>

            {/* Footer */}
            <View style={styles.footer}>
                <Ionicons name="restaurant" size={20} color="#E0B95E" />
                <Text style={styles.footerText}>Buon Appetito! 🍝</Text>
            </View>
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
        paddingVertical: 25,
        paddingHorizontal: 20,
        alignItems: 'center',
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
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
    logo: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#E0B95E',
        fontFamily: 'serif',
        marginBottom: 5,
        marginTop: 10,
    },
    subtitle: {
        fontSize: 16,
        color: '#FFFFFF',
        fontStyle: 'italic',
    },
    formContainer: {
        flex: 1,
        padding: 25,
        marginTop: -20,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#8B1E1E',
        textAlign: 'center',
        marginBottom: 30,
        fontFamily: 'serif',
    },
    inputContainer: {
        marginBottom: 20,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#5D4037',
        marginBottom: 8,
        marginLeft: 5,
        flexDirection: 'row',
        alignItems: 'center',
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderWidth: 2,
        borderColor: '#E0B95E',
        borderRadius: 12,
        paddingHorizontal: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 3,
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
    button: {
        backgroundColor: '#8B1E1E',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        paddingVertical: 18,
        borderRadius: 25,
        marginVertical: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 6,
        borderWidth: 2,
        borderColor: '#E0B95E',
    },
    buttonDisabled: {
        backgroundColor: '#A1887F',
        opacity: 0.7,
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    toggleText: {
        color: '#8B1E1E',
        textAlign: 'center',
        marginTop: 15,
        fontSize: 14,
        textDecorationLine: 'underline',
        fontWeight: '500',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    mensagem: {
        textAlign: 'center',
        fontWeight: 'bold',
        color: '#8B1E1E',
        marginTop: 15,
        fontSize: 14,
        padding: 10,
        backgroundColor: '#FFEBEE',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#8B1E1E',
    },
    mensagemError: {
        color: '#D32F2F',
        backgroundColor: '#FFCDD2',
        borderColor: '#D32F2F',
    },
    infoText: {
        textAlign: 'center',
        color: '#388E3C',
        marginBottom: 15,
        fontSize: 14,
        fontStyle: 'italic',
        backgroundColor: '#E8F5E8',
        padding: 8,
        borderRadius: 6,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    modalOverlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(139, 30, 30, 0.8)',
    },
    modalContainer: {
        backgroundColor: '#FFFFFF',
        padding: 30,
        borderRadius: 20,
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
    modalTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#8B1E1E',
        marginBottom: 10,
        fontFamily: 'serif',
        marginTop: 10,
    },
    modalText: {
        fontSize: 16,
        marginBottom: 25,
        textAlign: 'center',
        color: '#5D4037',
        lineHeight: 22,
    },
    containerModalButton: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        gap: 15,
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
    footer: {
        padding: 20,
        alignItems: 'center',
        backgroundColor: '#5D4037',
        marginTop: 20,
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 10,
    },
    footerText: {
        color: '#E0B95E',
        fontSize: 16,
        fontStyle: 'italic',
        fontWeight: 'bold',
    },
});