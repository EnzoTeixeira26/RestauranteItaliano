import React, { useState, useEffect } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity, 
    Alert, Image, TextInput, Modal, FlatList
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons'; 
import axios from 'axios';

export default function Carrinho({ navigation, route }) {
    const [carrinho, setCarrinho] = useState([]);
    const [loading, setLoading] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [observacaoGeral, setObservacaoGeral] = useState('');
    const [enderecoEntrega, setEnderecoEntrega] = useState('');
    const [formaPagamento, setFormaPagamento] = useState('');
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    // Recarregar o carrinho quando a tela receber foco
    useEffect(() => {
        const unsubscribe = navigation.addListener('focus', () => {
            console.log('Tela do Carrinho em foco - recarregando dados...');
            carregarCarrinho();
            verificarLogin();
        });

        return unsubscribe;
    }, [navigation]);

    useEffect(() => {
        if (route.params?.item) {
            adicionarItemAoCarrinho(route.params.item);
        }
    }, [route.params]);

    const verificarLogin = async () => {
        try {
            const usuarioNome = await AsyncStorage.getItem('usuarioNome');
            const usuarioCompleto = await AsyncStorage.getItem('usuarioCompleto');
            
            if (usuarioCompleto) {
                const user = JSON.parse(usuarioCompleto);
                setEnderecoEntrega(user.endereco || '');
                setIsLoggedIn(true);
            } else {
                setIsLoggedIn(false);
            }
        } catch (error) {
            console.error('Erro ao verificar login:', error);
        }
    };

    const carregarCarrinho = async () => {
        try {
            const carrinhoSalvo = await AsyncStorage.getItem('carrinhoArray');
            console.log('=== CARREGANDO CARRINHO ===');
            
            if (carrinhoSalvo) {
                const carrinhoData = JSON.parse(carrinhoSalvo);
                console.log('Carrinho parseado:', carrinhoData);
                
                // Filtrar itens vazios ou inválidos
                const carrinhoFiltrado = carrinhoData.filter(item => 
                    item && item.nome && item.nome.trim() !== ''
                );
                
                // Garantir que todos os itens tenham a estrutura correta
                const carrinhoFormatado = carrinhoFiltrado.map(item => {
                    const precoUnitario = item.precoUnitario || (parseFloat(item.preco) / (item.quantidade || 1)) || item.valor || 0;
                    const precoTotal = item.preco || (precoUnitario * (item.quantidade || 1)) || 0;
                    
                    return {
                        id: item.id ? String(item.id) : `item-${Date.now()}-${Math.random()}`,
                        nome: item.nome,
                        quantidade: item.quantidade || 1,
                        observacao: item.observacao || '',
                        precoUnitario: parseFloat(precoUnitario),
                        preco: parseFloat(precoTotal).toFixed(2),
                        adicionais: item.adicionais || {},
                        estado: item.estado || 'carrinho'
                    };
                });
                
                setCarrinho(carrinhoFormatado);
                console.log('Carrinho formatado:', carrinhoFormatado);
            } else {
                console.log('Carrinho vazio no storage');
                setCarrinho([]);
            }
        } catch (error) {
            console.error('Erro ao carregar carrinho:', error);
            setCarrinho([]);
        }
    };

    const adicionarItemAoCarrinho = async (novoItem) => {
        try {
            console.log('Adicionando novo item:', novoItem);
            
            const carrinhoSalvo = await AsyncStorage.getItem('carrinhoArray');
            let carrinhoAtual = carrinhoSalvo ? JSON.parse(carrinhoSalvo) : [];
            
            // Filtrar itens vazios
            carrinhoAtual = carrinhoAtual.filter(item => 
                item && item.nome && item.nome.trim() !== ''
            );
            
            const precoUnitario = novoItem.precoUnitario || (parseFloat(novoItem.preco) / (novoItem.quantidade || 1)) || novoItem.valor || 0;
            
            const itemFormatado = {
                id: novoItem.id ? String(novoItem.id) : `item-${Date.now()}-${Math.random()}`,
                nome: novoItem.nome,
                quantidade: novoItem.quantidade || 1,
                observacao: novoItem.observacao || '',
                precoUnitario: parseFloat(precoUnitario),
                preco: (parseFloat(precoUnitario) * (novoItem.quantidade || 1)).toFixed(2),
                adicionais: novoItem.adicionais || {},
                estado: 'carrinho'
            };

            console.log('Item formatado para adicionar:', itemFormatado);
            
            const itemExistenteIndex = carrinhoAtual.findIndex(item => 
                item && item.id === itemFormatado.id
            );

            console.log('Índice do item existente:', itemExistenteIndex);

            if (itemExistenteIndex !== -1) {
                const itemExistente = carrinhoAtual[itemExistenteIndex];
                itemExistente.quantidade += itemFormatado.quantidade;
                itemExistente.preco = (parseFloat(itemExistente.precoUnitario) * itemExistente.quantidade).toFixed(2);
                console.log('Item atualizado:', itemExistente);
            } else {
                carrinhoAtual.push(itemFormatado);
                console.log('Novo item adicionado ao carrinho');
            }

            setCarrinho(carrinhoAtual);
            await AsyncStorage.setItem('carrinhoArray', JSON.stringify(carrinhoAtual));
            console.log('Carrinho atualizado e salvo:', carrinhoAtual);
        } catch (error) {
            console.error('Erro ao adicionar item:', error);
            Alert.alert('Erro', 'Não foi possível adicionar o item ao carrinho');
        }
    };

    const atualizarQuantidade = async (itemId, novaQuantidade) => {
        if (novaQuantidade < 1) {
            removerItemPorId(itemId);
            return;
        }

        try {
            const carrinhoAtual = [...carrinho];
            const itemIndex = carrinhoAtual.findIndex(item => item.id === itemId);
            
            if (itemIndex !== -1) {
                const item = carrinhoAtual[itemIndex];
                item.quantidade = novaQuantidade;
                item.preco = (parseFloat(item.precoUnitario) * novaQuantidade).toFixed(2);
                
                setCarrinho(carrinhoAtual);
                await AsyncStorage.setItem('carrinhoArray', JSON.stringify(carrinhoAtual));
                console.log('Quantidade atualizada para:', novaQuantidade);
            } else {
                console.log('Item não encontrado para atualização');
            }
        } catch (error) {
            console.error('Erro ao atualizar quantidade:', error);
            Alert.alert('Erro', 'Não foi possível atualizar a quantidade');
        }
    };

    const removerItemPorId = async (itemId) => {
        console.log('=== INICIANDO REMOÇÃO ===');
        console.log('ID para remover:', itemId, 'Tipo:', typeof itemId);
        console.log('Carrinho atual:', carrinho.length, 'itens');
        console.log('IDs no carrinho:', carrinho.map(item => ({ id: item.id, tipo: typeof item.id })));
        
        try {
            // Filtro direto - sem conversões desnecessárias
            const carrinhoAtual = carrinho.filter(item => item.id !== itemId);
            
            console.log('Carrinho após filtro:', carrinhoAtual.length, 'itens');
            
            if (carrinhoAtual.length === carrinho.length) {
                console.log('ERRO: Nenhum item foi removido!');
                console.log('ID procurado:', itemId);
                console.log('IDs disponíveis:', carrinho.map(item => item.id));
                Alert.alert('Erro', 'Item não encontrado no carrinho');
                return;
            }
            
            setCarrinho(carrinhoAtual);
            await AsyncStorage.setItem('carrinhoArray', JSON.stringify(carrinhoAtual));
            console.log('=== REMOÇÃO CONCLUÍDA ===');
            console.log('Item removido com sucesso! Novo total:', carrinhoAtual.length, 'itens');
            
        } catch (error) {
            console.error('Erro ao remover item:', error);
            Alert.alert('Erro', 'Não foi possível remover o item');
        }
    };

    const limparCarrinho = async () => {
        try {
            console.log('=== INICIANDO LIMPEZA TOTAL ===');
            console.log('Itens antes da limpeza:', carrinho.length);
            
            setCarrinho([]);
            await AsyncStorage.setItem('carrinhoArray', JSON.stringify([]));
            
            console.log('=== LIMPEZA CONCLUÍDA ===');
            console.log('Carrinho limpo com sucesso');
            
        } catch (error) {
            console.error('Erro ao limpar carrinho:', error);
            Alert.alert('Erro', 'Não foi possível limpar o carrinho');
        }
    };

    const calcularTotal = () => {
        const total = carrinho.reduce((total, item) => {
            const preco = parseFloat(item.preco) || 0;
            return total + preco;
        }, 0);
        return total.toFixed(2);
    };

    const calcularTotalItens = () => {
        return carrinho.reduce((total, item) => total + (item.quantidade || 0), 0);
    };

    const finalizarPedido = async () => {
        if (!isLoggedIn) {
            Alert.alert(
                'Login Necessário',
                'Você precisa estar logado para finalizar o pedido.',
                [
                    { text: 'Cancelar', style: 'cancel' },
                    { 
                        text: 'Fazer Login', 
                        onPress: () => navigation.navigate('CadastrarUsuario')
                    }
                ]
            );
            return;
        }

        if (carrinho.length === 0) {
            Alert.alert('Carrinho Vazio', 'Adicione itens ao carrinho antes de finalizar o pedido.');
            return;
        }

        if (!enderecoEntrega) {
            Alert.alert('Endereço Obrigatório', 'Por favor, informe o endereço de entrega.');
            return;
        }

        if (!formaPagamento) {
            Alert.alert('Forma de Pagamento', 'Por favor, selecione a forma de pagamento.');
            return;
        }

        setModalVisible(true);
    };

    const confirmarPedido = async () => {
        setLoading(true);
        
        try {
            const usuarioId = await AsyncStorage.getItem('usuarioId');
            if (!usuarioId) {
                throw new Error('Usuário não identificado');
            }

            const pedido = {
                id_usuario: parseInt(usuarioId),
                descricao: `Pedido com ${carrinho.length} itens: ${carrinho.map(item => item.nome).join(', ')}`,
                estado: 'recebido',
                valor: parseFloat(calcularTotal()),
                dataPedido: new Date().toISOString(),
                observacoes: observacaoGeral,
                enderecoEntrega: enderecoEntrega,
                formaPagamento: formaPagamento
            };

            console.log('Enviando pedido:', pedido);
            
            const response = await axios.post('http://localhost:8080/api/v1/pedido', pedido);
            
            if (response.status === 201) {
                await AsyncStorage.setItem('carrinhoArray', JSON.stringify([]));
                setCarrinho([]);
                
                Alert.alert(
                    'Pedido Realizado!',
                    `Seu pedido foi recebido com sucesso!`,
                    [
                        {
                            text: 'OK',
                            onPress: () => {
                                setModalVisible(false);
                                navigation.navigate('Cardapio');
                            }
                        }
                    ]
                );
            }
        } catch (error) {
            console.error('Erro ao finalizar pedido:', error);
            Alert.alert('Erro', 'Não foi possível finalizar o pedido. Tente novamente.');
        } finally {
            setLoading(false);
        }
    };

    const renderItem = ({ item }) => (
        <View style={styles.itemCard}>
            <View style={styles.itemHeader}>
                <Text style={styles.itemNome}>{item.nome}</Text>
                <TouchableOpacity 
                    style={styles.deleteButton}
                    onPress={() => {
                        console.log('Botão remover clicado para ID:', item.id);
                        removerItemPorId(item.id);
                    }}
                    activeOpacity={0.7}
                >
                    <Ionicons name="close-circle" size={24} color="#E53935" />
                </TouchableOpacity>
            </View>

            {item.observacao && (
                <Text style={styles.itemObservacao}>Obs: {item.observacao}</Text>
            )}

            {item.adicionais && Object.keys(item.adicionais).length > 0 && (
                <View style={styles.adicionaisContainer}>
                    <Text style={styles.adicionaisTitle}>Adicionais:</Text>
                    {Object.entries(item.adicionais).map(([nome, quantidade]) => (
                        quantidade > 0 && (
                            <Text key={nome} style={styles.adicionalItem}>
                                • {nome} (x{quantidade})
                            </Text>
                        )
                    ))}
                </View>
            )}

            <View style={styles.itemFooter}>
                <View style={styles.quantidadeContainer}>
                    <TouchableOpacity 
                        style={styles.quantidadeBtn}
                        onPress={() => atualizarQuantidade(item.id, item.quantidade - 1)}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="remove" size={16} color="#FFFFFF" />
                    </TouchableOpacity>
                    
                    <Text style={styles.quantidadeText}>{item.quantidade}</Text>
                    
                    <TouchableOpacity 
                        style={styles.quantidadeBtn}
                        onPress={() => atualizarQuantidade(item.id, item.quantidade + 1)}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="add" size={16} color="#FFFFFF" />
                    </TouchableOpacity>
                </View>
                
                <Text style={styles.itemPreco}>R$ {item.preco}</Text>
            </View>
        </View>
    );

    if (!carrinho || carrinho.length === 0) {
        return (
            <View style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity 
                        style={styles.backButton}
                        onPress={() => navigation.goBack()}
                    >
                        <Ionicons name="arrow-back" size={24} color="#E0B95E" />
                        <Text style={styles.backButtonText}>Voltar</Text>
                    </TouchableOpacity>
                    
                    <Text style={styles.headerTitle}>Carrinho</Text>
                    <View style={{ width: 60 }} />
                </View>

                <View style={styles.emptyContainer}>
                    <Ionicons name="cart-outline" size={80} color="#E0B95E" />
                    <Text style={styles.emptyTitle}>Carrinho Vazio</Text>
                    <Text style={styles.emptyText}>
                        Seu carrinho está vazio.{'\n'}
                        Adicione alguns itens deliciosos!
                    </Text>
                    
                    <TouchableOpacity 
                        style={styles.continueButton}
                        onPress={() => navigation.navigate('Cardapio')}
                    >
                        <Text style={styles.continueButtonText}>VER CARDÁPIO</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity 
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <Ionicons name="arrow-back" size={24} color="#E0B95E" />
                    <Text style={styles.backButtonText}>Voltar</Text>
                </TouchableOpacity>
                
                <Text style={styles.headerTitle}>Carrinho</Text>
                
                <TouchableOpacity 
                    style={styles.clearButton}
                    onPress={() => {
                        console.log('Botão limpar carrinho clicado');
                        Alert.alert(
                            'Limpar Carrinho',
                            'Deseja remover todos os itens do carrinho?',
                            [
                                { text: 'Cancelar', style: 'cancel' },
                                {
                                    text: 'Limpar Tudo',
                                    style: 'destructive',
                                    onPress: limparCarrinho
                                }
                            ]
                        );
                    }}
                >
                    <Ionicons name="trash-outline" size={20} color="#E53935" />
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Seus Itens</Text>
                    <Text style={styles.itemCount}>({carrinho.length} {carrinho.length === 1 ? 'item' : 'itens'})</Text>
                </View>

                <FlatList
                    data={carrinho}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.id}
                    scrollEnabled={false}
                    style={styles.itemsList}
                />

                <View style={styles.resumoCard}>
                    <Text style={styles.resumoTitle}>Resumo do Pedido</Text>
                    
                    <View style={styles.resumoRow}>
                        <Text style={styles.resumoLabel}>Itens ({calcularTotalItens()}):</Text>
                        <Text style={styles.resumoValue}>R$ {calcularTotal()}</Text>
                    </View>
                    
                    <View style={styles.resumoRow}>
                        <Text style={styles.resumoLabel}>Taxa de Entrega:</Text>
                        <Text style={styles.resumoValue}>R$ 5.00</Text>
                    </View>
                    
                    <View style={[styles.resumoRow, styles.totalRow]}>
                        <Text style={styles.totalLabel}>Total:</Text>
                        <Text style={styles.totalValue}>
                            R$ {(parseFloat(calcularTotal()) + 5.00).toFixed(2)}
                        </Text>
                    </View>
                </View>

                <View style={styles.infoCard}>
                    <Text style={styles.infoTitle}>Informações de Entrega</Text>
                    
                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>Endereço de Entrega *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Informe o endereço de entrega"
                            value={enderecoEntrega}
                            onChangeText={setEnderecoEntrega}
                            multiline
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>Forma de Pagamento *</Text>
                        <View style={styles.pagamentoOptions}>
                            {['Dinheiro', 'Cartão de Crédito', 'Cartão de Débito', 'PIX'].map((opcao) => (
                                <TouchableOpacity
                                    key={opcao}
                                    style={[
                                        styles.pagamentoOption,
                                        formaPagamento === opcao && styles.pagamentoOptionSelected
                                    ]}
                                    onPress={() => setFormaPagamento(opcao)}
                                >
                                    <Text style={[
                                        styles.pagamentoOptionText,
                                        formaPagamento === opcao && styles.pagamentoOptionTextSelected
                                    ]}>
                                        {opcao}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                </View>
            </ScrollView>

            <View style={styles.footer}>
                <TouchableOpacity 
                    style={[
                        styles.finalizarButton,
                        (!isLoggedIn || !enderecoEntrega || !formaPagamento) && styles.finalizarButtonDisabled
                    ]}
                    onPress={finalizarPedido}
                    disabled={!isLoggedIn || !enderecoEntrega || !formaPagamento}
                >
                    <Text style={styles.finalizarButtonText}>
                        {isLoggedIn ? 'FINALIZAR PEDIDO' : 'FAÇA LOGIN PARA CONTINUAR'}
                    </Text>
                    <Text style={styles.finalizarButtonSubtext}>
                        R$ {(parseFloat(calcularTotal()) + 5.00).toFixed(2)}
                    </Text>
                </TouchableOpacity>
            </View>

            <Modal
                transparent={true}
                visible={modalVisible}
                animationType="slide"
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        <Text style={styles.modalTitle}>Confirmar Pedido</Text>
                        
                        <ScrollView style={styles.modalContent}>
                            <Text style={styles.modalSectionTitle}>Itens do Pedido:</Text>
                            {carrinho.map((item, index) => (
                                <View key={index} style={styles.modalItem}>
                                    <Text style={styles.modalItemName}>
                                        {item.quantidade}x {item.nome}
                                    </Text>
                                    <Text style={styles.modalItemPrice}>R$ {item.preco}</Text>
                                </View>
                            ))}
                            
                            <View style={styles.modalDivider} />
                            
                            <Text style={styles.modalSectionTitle}>Endereço de Entrega:</Text>
                            <Text style={styles.modalText}>{enderecoEntrega}</Text>
                            
                            <Text style={styles.modalSectionTitle}>Forma de Pagamento:</Text>
                            <Text style={styles.modalText}>{formaPagamento}</Text>
                            
                            <Text style={styles.modalSectionTitle}>Observações:</Text>
                            <TextInput
                                style={styles.modalTextInput}
                                placeholder="Alguma observação adicional?"
                                value={observacaoGeral}
                                onChangeText={setObservacaoGeral}
                                multiline
                            />
                            
                            <View style={styles.modalTotal}>
                                <Text style={styles.modalTotalText}>Total: R$ {(parseFloat(calcularTotal()) + 5.00).toFixed(2)}</Text>
                            </View>
                        </ScrollView>

                        <View style={styles.modalButtons}>
                            <TouchableOpacity 
                                style={[styles.modalButton, styles.modalButtonCancel]}
                                onPress={() => setModalVisible(false)}
                                disabled={loading}
                            >
                                <Text style={styles.modalButtonText}>CANCELAR</Text>
                            </TouchableOpacity>
                            
                            <TouchableOpacity 
                                style={[styles.modalButton, styles.modalButtonConfirm]}
                                onPress={confirmarPedido}
                                disabled={loading}
                            >
                                {loading ? (
                                    <Text style={styles.modalButtonText}>PROCESSANDO...</Text>
                                ) : (
                                    <Text style={styles.modalButtonText}>CONFIRMAR PEDIDO</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8ebd2',
    },
    header: {
        backgroundColor: '#8B1E1E',
        padding: 15,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 3,
        elevation: 5,
    },
    backButton: {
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
        fontSize: 20,
        fontWeight: 'bold',
        color: '#FFFFFF',
        fontFamily: 'serif',
    },
    clearButton: {
        padding: 8,
    },
    content: {
        flex: 1,
        padding: 15,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#8B1E1E',
    },
    itemCount: {
        fontSize: 14,
        color: '#5D4037',
        fontWeight: '600',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    emptyTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#8B1E1E',
        marginTop: 20,
        marginBottom: 10,
    },
    emptyText: {
        fontSize: 16,
        color: '#5D4037',
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 30,
    },
    continueButton: {
        backgroundColor: '#8B1E1E',
        paddingVertical: 15,
        paddingHorizontal: 30,
        borderRadius: 25,
        borderWidth: 2,
        borderColor: '#E0B95E',
    },
    continueButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    itemsList: {
        marginBottom: 20,
    },
    itemCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 15,
        marginBottom: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        borderWidth: 1,
        borderColor: '#E0B95E',
    },
    itemHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    itemNome: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#8B1E1E',
        flex: 1,
    },
    deleteButton: {
        padding: 4,
    },
    itemObservacao: {
        fontSize: 14,
        color: '#5D4037',
        fontStyle: 'italic',
        marginBottom: 8,
    },
    adicionaisContainer: {
        marginBottom: 8,
    },
    adicionaisTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#5D4037',
        marginBottom: 4,
    },
    adicionalItem: {
        fontSize: 12,
        color: '#666666',
        marginLeft: 8,
    },
    itemFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    quantidadeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#8B1E1E',
        borderRadius: 20,
        padding: 4,
    },
    quantidadeBtn: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: '#E0B95E',
        justifyContent: 'center',
        alignItems: 'center',
    },
    quantidadeText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
        marginHorizontal: 12,
        minWidth: 20,
        textAlign: 'center',
    },
    itemPreco: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#E53935',
    },
    resumoCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 20,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        borderWidth: 1,
        borderColor: '#E0B95E',
    },
    resumoTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#8B1E1E',
        marginBottom: 15,
        textAlign: 'center',
    },
    resumoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    resumoLabel: {
        fontSize: 14,
        color: '#5D4037',
    },
    resumoValue: {
        fontSize: 14,
        color: '#5D4037',
        fontWeight: '600',
    },
    totalRow: {
        borderTopWidth: 1,
        borderTopColor: '#E0B95E',
        paddingTop: 12,
        marginTop: 8,
    },
    totalLabel: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#8B1E1E',
    },
    totalValue: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#E53935',
    },
    infoCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 20,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        borderWidth: 1,
        borderColor: '#E0B95E',
    },
    infoTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#8B1E1E',
        marginBottom: 15,
        textAlign: 'center',
    },
    inputGroup: {
        marginBottom: 20,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#5D4037',
        marginBottom: 8,
    },
    input: {
        borderWidth: 1,
        borderColor: '#E0B95E',
        borderRadius: 8,
        padding: 12,
        fontSize: 14,
        color: '#5D4037',
        backgroundColor: '#FFFFFF',
        minHeight: 40,
    },
    pagamentoOptions: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    pagamentoOption: {
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#E0B95E',
        backgroundColor: '#FFFFFF',
    },
    pagamentoOptionSelected: {
        backgroundColor: '#8B1E1E',
        borderColor: '#8B1E1E',
    },
    pagamentoOptionText: {
        fontSize: 12,
        color: '#5D4037',
        fontWeight: '600',
    },
    pagamentoOptionTextSelected: {
        color: '#FFFFFF',
    },
    footer: {
        padding: 15,
        backgroundColor: '#FFFFFF',
        borderTopWidth: 1,
        borderTopColor: '#E0B95E',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 5,
    },
    finalizarButton: {
        backgroundColor: '#8B1E1E',
        paddingVertical: 18,
        borderRadius: 25,
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#E0B95E',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 6,
    },
    finalizarButtonDisabled: {
        backgroundColor: '#A1887F',
        borderColor: '#8D6E63',
        opacity: 0.7,
    },
    finalizarButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    finalizarButtonSubtext: {
        color: '#E0B95E',
        fontSize: 14,
        fontWeight: '600',
        marginTop: 4,
    },
    modalOverlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
    },
    modalContainer: {
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        width: '90%',
        maxHeight: '80%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
        borderWidth: 3,
        borderColor: '#E0B95E',
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#8B1E1E',
        textAlign: 'center',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#E0B95E',
    },
    modalContent: {
        padding: 20,
        maxHeight: 400,
    },
    modalSectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#5D4037',
        marginTop: 15,
        marginBottom: 8,
    },
    modalItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
        paddingHorizontal: 8,
    },
    modalItemName: {
        fontSize: 14,
        color: '#5D4037',
        flex: 1,
    },
    modalItemPrice: {
        fontSize: 14,
        fontWeight: '600',
        color: '#E53935',
    },
    modalDivider: {
        height: 1,
        backgroundColor: '#E0B95E',
        marginVertical: 15,
    },
    modalText: {
        fontSize: 14,
        color: '#5D4037',
        marginBottom: 15,
        paddingHorizontal: 8,
    },
    modalTextInput: {
        borderWidth: 1,
        borderColor: '#E0B95E',
        borderRadius: 8,
        padding: 12,
        fontSize: 14,
        color: '#5D4037',
        backgroundColor: '#FFFFFF',
        minHeight: 60,
        textAlignVertical: 'top',
    },
    modalTotal: {
        borderTopWidth: 1,
        borderTopColor: '#E0B95E',
        paddingTop: 15,
        marginTop: 15,
    },
    modalTotalText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#E53935',
        textAlign: 'center',
    },
    modalButtons: {
        flexDirection: 'row',
        borderTopWidth: 1,
        borderTopColor: '#E0B95E',
    },
    modalButton: {
        flex: 1,
        paddingVertical: 15,
        alignItems: 'center',
    },
    modalButtonCancel: {
        backgroundColor: '#757575',
        borderBottomLeftRadius: 17,
    },
    modalButtonConfirm: {
        backgroundColor: '#8B1E1E',
        borderBottomRightRadius: 17,
    },
    modalButtonText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
});