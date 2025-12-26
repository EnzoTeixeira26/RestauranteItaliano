import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { ScrollView, View, Text, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { Ionicons } from '@expo/vector-icons';

export default function PerfilUsuario(props) {
    const [dados, setDados] = useState([]);
    const [user, setUser] = useState({});
    const [loading, setLoading] = useState(false);
    const [showPedidos, setShowPedidos] = useState(false);
    const navigation = props.navigation;

    useEffect(() => {
        if (props.route.params?.user) {
            setUser(props.route.params.user);
        } else {
            const fetchUserData = async () => {
                try {
                    const usuarioCompleto = await AsyncStorage.getItem('usuarioCompleto');
                    if (usuarioCompleto) {
                        setUser(JSON.parse(usuarioCompleto));
                    }
                } catch (error) {
                    console.log("Erro ao buscar dados do usuário:", error);
                }
            };
            fetchUserData();
        }
    }, [props.route.params]);

    const handlePegarPedidos = async () => {
        setLoading(true);
        setShowPedidos(true);
        try {
            const usuarioId = await AsyncStorage.getItem("usuarioId");
            if (usuarioId) {
                const response = await axios.get(`http://localhost:8080/api/v1/pedido/usuario/${usuarioId}`);
                setDados(response.data);
            }
        } catch (error) {
            console.log("Erro ao tentar consultar a API:", error);
            Alert.alert("Erro", "Não foi possível carregar os pedidos");
        } finally {
            setLoading(false);
        }
    };


    const handleLogout = async () => {
    await AsyncStorage.multiRemove(["usuarioNome", "usuarioId", "usuarioEmail", "usuarioCompleto", "carrinhoArray"]);
    navigation.replace("Cardapio");
  };

    const getStatusColor = (estado) => {
        switch (estado?.toLowerCase()) {
            case 'recebido': return '#FFA000';
            case 'preparando': return '#2196F3';
            case 'enviado': return '#4CAF50';
            case 'entregue': return '#388E3C';
            default: return '#757575';
        }
    };

    const getStatusIcon = (estado) => {
        switch (estado?.toLowerCase()) {
            case 'recebido': return 'time';
            case 'preparando': return 'restaurant';
            case 'enviado': return 'car';
            case 'entregue': return 'checkmark-circle';
            default: return 'help-circle';
        }
    };

    return (
        <ScrollView style={styles.scrollView}>
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.navigate("Cardapio")}
                >
                    <Ionicons name="arrow-back" size={24} color="#E0B95E" />
                    <Text style={styles.backButtonText}>Voltar</Text>
                </TouchableOpacity>

                <Text style={styles.headerTitle}>Meu Perfil</Text>
                <Text style={styles.headerSubtitle}>Sapori D'Italia</Text>
            </View>

            <View style={styles.container}>
                <View style={styles.profileCard}>
                    <View style={styles.profileHeader}>
                        <Ionicons name="person-circle" size={60} color="#8B1E1E" />
                        <View style={styles.profileInfo}>
                            <Text style={styles.profileName}>{user.nome || 'Usuário'}</Text>
                            <Text style={styles.profileEmail}>{user.email || 'Não informado'}</Text>
                        </View>
                    </View>

                    <View style={styles.detailsGrid}>
                        <View style={styles.detailItem}>
                            <Ionicons name="call" size={20} color="#5D4037" />
                            <Text style={styles.detailText}>{user.telefone || 'Não informado'}</Text>
                        </View>
                        <View style={styles.detailItem}>
                            <Ionicons name="location" size={20} color="#5D4037" />
                            <Text style={styles.detailText}>{user.endereco || 'Não informado'}</Text>
                        </View>
                    </View>
                </View>

                <TouchableOpacity
                    style={styles.pedidosButton}
                    onPress={handlePegarPedidos}
                >
                    <Ionicons name="list" size={24} color="#FFFFFF" />
                    <Text style={styles.pedidosButtonText}>
                        {showPedidos ? 'ATUALIZAR PEDIDOS' : 'VISUALIZAR MEUS PEDIDOS'}
                    </Text>
                </TouchableOpacity>

                {showPedidos && (
                    <View style={styles.pedidosSection}>
                        <Text style={styles.pedidosTitle}>Meus Pedidos</Text>

                        {loading ? (
                            <View style={styles.loadingContainer}>
                                <Ionicons name="refresh-circle" size={30} color="#8B1E1E" />
                                <Text style={styles.loadingText}>Carregando pedidos...</Text>
                            </View>
                        ) : dados.length > 0 ? (
                            dados.map((pedido, index) => (
                                <View key={pedido.id || index} style={styles.pedidoCard}>
                                    <View style={styles.pedidoHeader}>
                                        <Text style={styles.pedidoNumber}>Pedido #{index + 1}</Text>
                                        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(pedido.estado) }]}>
                                            <Ionicons name={getStatusIcon(pedido.estado)} size={16} color="#FFFFFF" />
                                            <Text style={styles.statusText}>{pedido.estado}</Text>
                                        </View>
                                    </View>
                                    <Text style={styles.pedidoDesc}>{pedido.descricao}</Text>
                                    <View style={styles.pedidoFooter}>
                                        <Text style={styles.pedidoDate}>
                                            {new Date(pedido.dataPedido).toLocaleDateString('pt-BR')}
                                        </Text>
                                        <Text style={styles.pedidoValue}>R$ {pedido.valor}</Text>
                                    </View>
                                </View>
                            ))
                        ) : (
                            <View style={styles.noPedidos}>
                                <Ionicons name="list" size={50} color="#E0B95E" />
                                <Text style={styles.noPedidosText}>Nenhum pedido encontrado</Text>
                                <Text style={styles.noPedidosSubtext}>Seus pedidos aparecerão aqui</Text>
                            </View>
                        )}
                    </View>
                )}

                <View style={styles.actionsContainer}>
                    <TouchableOpacity
                        style={[styles.actionButton, styles.editButton]}
                        onPress={() => { navigation.navigate('AtualizarDados', { user }) }}
                    >
                        <Ionicons name="create" size={20} color="#FFFFFF" />
                        <Text style={styles.actionButtonText}>EDITAR PERFIL</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.actionButton, styles.deleteButton]}
                        onPress={() => { navigation.navigate('ExcluirConta', { user }) }}
                    >
                        <Ionicons name="person-remove" size={20} color="#FFFFFF" />
                        <Text style={styles.actionButtonText}>EXCLUIR CONTA</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.actionButton, styles.logoutButton]}
                        onPress={handleLogout}
                    >
                        <Ionicons name="log-out" size={20} color="#FFFFFF" />
                        <Text style={styles.actionButtonText}>SAIR</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <View style={styles.footer}>
                <Text style={styles.footerText}>Obrigado por escolher Sapori D'Italia! 🍝</Text>
            </View>
        </ScrollView>
    );
}

// Os styles permanecem os mesmos...
const styles = StyleSheet.create({
    scrollView: {
        backgroundColor: '#f8ebd2',
    },
    header: {
        backgroundColor: '#8B1E1E',
        paddingVertical: 25,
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
        marginBottom: 5,
    },
    headerSubtitle: {
        fontSize: 16,
        color: '#E0B95E',
        fontStyle: 'italic',
    },
    container: {
        flex: 1,
        padding: 20,
    },
    profileCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        padding: 25,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5,
        borderWidth: 2,
        borderColor: '#E0B95E',
    },
    profileHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    profileInfo: {
        marginLeft: 15,
        flex: 1,
    },
    profileName: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#8B1E1E',
        fontFamily: 'serif',
        marginBottom: 5,
    },
    profileEmail: {
        fontSize: 16,
        color: '#5D4037',
        fontStyle: 'italic',
    },
    detailsGrid: {
        gap: 15,
    },
    detailItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    detailText: {
        fontSize: 16,
        color: '#5D4037',
        flex: 1,
    },
    pedidosButton: {
        backgroundColor: '#8B1E1E',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        paddingVertical: 18,
        borderRadius: 25,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 6,
        borderWidth: 2,
        borderColor: '#E0B95E',
    },
    pedidosButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    pedidosSection: {
        marginBottom: 20,
    },
    pedidosTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#8B1E1E',
        marginBottom: 15,
        fontFamily: 'serif',
        textAlign: 'center',
    },
    loadingContainer: {
        alignItems: 'center',
        padding: 30,
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
        color: '#8B1E1E',
        fontStyle: 'italic',
    },
    pedidoCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 15,
        padding: 20,
        marginBottom: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        borderLeftWidth: 4,
        borderLeftColor: '#E0B95E',
    },
    pedidoHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    pedidoNumber: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#5D4037',
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    statusText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: 'bold',
        textTransform: 'uppercase',
    },
    pedidoDesc: {
        fontSize: 14,
        color: '#5D4037',
        marginBottom: 10,
        lineHeight: 20,
    },
    pedidoFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    pedidoDate: {
        fontSize: 12,
        color: '#757575',
        fontStyle: 'italic',
    },
    pedidoValue: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#8B1E1E',
    },
    noPedidos: {
        alignItems: 'center',
        padding: 40,
        backgroundColor: '#FFFFFF',
        borderRadius: 15,
        marginBottom: 20,
    },
    noPedidosText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#8B1E1E',
        marginTop: 15,
        marginBottom: 5,
    },
    noPedidosSubtext: {
        fontSize: 14,
        color: '#757575',
        textAlign: 'center',
    },
    actionsContainer: {
        gap: 12,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        paddingVertical: 16,
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
        elevation: 4,
    },
    editButton: {
        backgroundColor: '#2196F3',
    },
    deleteButton: {
        backgroundColor: '#F44336',
    },
    logoutButton: {
        backgroundColor: '#FF9800',
    },
    actionButtonText: {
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