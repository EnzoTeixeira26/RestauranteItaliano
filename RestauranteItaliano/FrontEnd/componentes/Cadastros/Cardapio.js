import { useEffect, useState } from "react";
import { ScrollView, View, Text, StyleSheet, Dimensions, TouchableOpacity, FlatList, Image, Modal, TextInput, Button, Alert } from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from "react-native-vector-icons/Ionicons";
import produtos from "../Produtos/Produtos";
import adicionais from "../Produtos/Adicionais";
import MenuScreen from "../Produtos/MenuScreen";
import DataUsuario from "../Usuario/DataUsuario";

export default function Cardapio({ navigation }) {
    const [modalVisible, setModalVisible] = useState(false);
    const [selectProduct, setSelectProduct] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [observation, setObservation] = useState('');
    const [selectAdicionais, setSelectedAdicionais] = useState({});
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const [currentCategory, setCurrentCategory] = useState("APERITIVOS");

    // Filtra produtos pela categoria atual
    const filteredProducts = produtos.filter(item => {
        switch(currentCategory) {
            case "APERITIVOS":
                return item.tipo === "aperitivos";
            case "PASTA":
                return item.tipo === "pasta";
            case "PIZZAS":
                return item.tipo === "pizzas";
            case "BEBIDAS":
                return item.tipo === "bebidas";
            case "SOBREMESAS":
                return item.tipo === "sobremesas";
            default:
                return item.tipo === "cardapio";
        }
    });

    useEffect(() => {
        const checkLoginStatus = async () => {
            const usuarioNome = await AsyncStorage.getItem("usuarioNome");
            if (usuarioNome) {
                setIsLoggedIn(true);
            } else {
                setIsLoggedIn(false);
            }
        };
        checkLoginStatus();
    }, []);

    const openModal = (product) => {
        setSelectProduct(product);
        setModalVisible(true);
    };

    const closeModal = () => {
        setModalVisible(false);
        setSelectProduct(null);
        setQuantity(1);
        setObservation('');
        setSelectedAdicionais({});
    };

    const handleAddAdicional = (adicionaNome, value) => {
        setSelectedAdicionais(prev => ({ ...prev, [adicionaNome]: value }));
    };

    const addToCart = async () => {
        if (!isLoggedIn) {
            Alert.alert(
                "Login Necessário",
                "Você precisa estar logado para adicionar itens ao carrinho.",
                [
                    { text: "Cancelar", style: "cancel" },
                    { 
                        text: "Fazer Login", 
                        onPress: () => {
                            closeModal();
                            navigation.navigate('CadastrarUsuario');
                        } 
                    }
                ]
            );
            return;
        }

        const adicionaisTotal = Object.keys(selectAdicionais).reduce((total, key) => {
            return total + (selectAdicionais[key] * adicionais.find(a => a.nome === key).valor);
        }, 0);

        const totalPrice = (selectProduct.valor * quantity) + adicionaisTotal;
        const item = {
            nome: selectProduct.nome,
            quantidade: quantity,
            observacao: observation,
            estado: 'carrinho',
            preco: totalPrice.toFixed(2),
            adicionais: selectAdicionais,
            msg: `Novo item adicionado no carrinho: ${selectProduct.nome}`
        }
        
        console.log(`${selectProduct.nome} adicionado ao carrinho! quantidade: ${quantity} observacao: ${observation} Total adicionado com ${adicionaisTotal.toFixed(2)}`);
        
        // Salvar no carrinho
        try {
            const existingCart = await AsyncStorage.getItem('carrinhoArray');
            const cartArray = existingCart ? JSON.parse(existingCart) : [];
            cartArray.push({
                ...item,
                id: Date.now().toString(),
                timestamp: new Date().toISOString()
            });
            await AsyncStorage.setItem('carrinhoArray', JSON.stringify(cartArray));
            
            Alert.alert("Sucesso!", `${selectProduct.nome} adicionado ao carrinho!`);
        } catch (error) {
            console.error('Erro ao salvar no carrinho:', error);
            Alert.alert("Erro", "Não foi possível adicionar ao carrinho");
        }
        
        closeModal();
    };

    const increaseQuantity = () => {
        setQuantity(prev => prev + 1);
    };

    const decreaseQuantity = () => {
        setQuantity(prev => prev > 1 ? prev - 1 : 1);
    };

    // Função para renderizar cada item do produto
    const renderProductItem = ({ item }) => (
        <TouchableOpacity 
            style={styles.productCard}
            onPress={() => openModal(item)}
        >
            <Image 
                source={{ uri: item.imagem }} 
                style={styles.productImage}
                defaultSource={require('../../assets/pizzas/pizza.jpg')}
            />
            <View style={styles.productInfo}>
                <Text style={styles.productName}>{item.nome}</Text>
                <Text style={styles.productIngredients}>{item.ingredientes}</Text>
                <Text style={styles.productPrice}>R$ {item.valor.toFixed(2)}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#8B1E1E" />
        </TouchableOpacity>
    );

    return (
        <ScrollView style={{ backgroundColor: '#f8ecd2' }} contentContainerStyle={{ flexGrow: 1 }}>
            <View style={styles.sectionTitle}>
                <View style={styles.titleRow}>
                    <View style={styles.titleWithIcon}>
                        <Ionicons name="restaurant" size={24} color="#40150e" style={styles.icon} />
                        <Text style={styles.textTitleSa}>Sapori D'Italia</Text>
                    </View>
                    <View style={styles.titleWithIcon}>
                        <Ionicons name="book" size={24} color="#551a10" style={styles.icon} />
                        <Text style={styles.textTitleM}>MENU</Text>
                    </View>
                </View>
            </View>
            
            <View style={styles.container}>
                <TouchableOpacity 
                    onPress={() => navigation.navigate('Inicio')} 
                    activeOpacity={0.8} 
                    onMouseEnter={() => setIsHovered(true)} 
                    onMouseLeave={() => setIsHovered(false)}
                    style={[styles.buttonVolta, isHovered && styles.buttonVoltaHover]}
                >
                    <Ionicons name="arrow-back" size={20} color="#fff" style={styles.buttonIcon} />
                    <Text style={styles.textButtonVolta}>Retornar à Tela Principal</Text>
                </TouchableOpacity>
                
                <DataUsuario navigation={navigation} />
                
                {/* MenuScreen com callback para mudar categoria */}
                <MenuScreen 
                    navigation={navigation} 
                    onCategoryChange={setCurrentCategory} 
                />
                
                {/* Área de exibição dos produtos */}
                <View style={styles.productsSection}>
                    <Text style={styles.categoryTitle}>{currentCategory}</Text>
                    
                    {filteredProducts.length > 0 ? (
                        <FlatList
                            data={filteredProducts}
                            renderItem={renderProductItem}
                            keyExtractor={(item) => item.id}
                            scrollEnabled={false}
                            numColumns={1}
                        />
                    ) : (
                        <View style={styles.emptyState}>
                            <Ionicons name="fast-food" size={50} color="#E0B95E" />
                            <Text style={styles.emptyStateText}>
                                Nenhum produto encontrado nesta categoria
                            </Text>
                        </View>
                    )}
                </View>
            </View>

            {/* Modal do Produto */}
            {selectProduct && (
                <Modal
                    transparent={true}
                    visible={modalVisible}
                    animationType="slide"
                    onRequestClose={closeModal}
                >
                    <View style={styles.modalContainer}>
                        <View style={styles.modalContent}>
                            <ScrollView showsVerticalScrollIndicator={false}>
                                <View style={styles.modalHeader}>
                                    <Text style={styles.modalTitle}>{selectProduct.nome}</Text>
                                    <TouchableOpacity onPress={closeModal}>
                                        <Ionicons name="close" size={24} color="#8B1E1E" />
                                    </TouchableOpacity>
                                </View>
                                
                                <Text style={styles.modalIngredients}>{selectProduct.ingredientes}</Text>
                                <Text style={styles.modalPrice}>R$ {selectProduct.valor.toFixed(2)}</Text>

                                {/* Seletor de Quantidade */}
                                <View style={styles.quantityContainer}>
                                    <Text style={styles.quantityLabel}>Quantidade:</Text>
                                    <View style={styles.quantityControls}>
                                        <TouchableOpacity 
                                            style={styles.quantityButton}
                                            onPress={decreaseQuantity}
                                        >
                                            <Ionicons name="remove" size={16} color="#FFFFFF" />
                                        </TouchableOpacity>
                                        <Text style={styles.quantityDisplay}>{quantity}</Text>
                                        <TouchableOpacity 
                                            style={styles.quantityButton}
                                            onPress={increaseQuantity}
                                        >
                                            <Ionicons name="add" size={16} color="#FFFFFF" />
                                        </TouchableOpacity>
                                    </View>
                                </View>

                                {isLoggedIn ? (
                                    <>
                                        <Text style={styles.additionalTitle}>
                                            <Ionicons name="add-circle" size={16} color="#5D4037" /> Adicionais:
                                        </Text>
                                        {adicionais.map((item) => (
                                            <View key={item.nome} style={styles.additionalItem}>
                                                <Text style={styles.additionalName}>{item.nome}</Text>
                                                <Text style={styles.additionalPrice}>+ R$ {item.valor.toFixed(2)}</Text>
                                                <TextInput
                                                    style={styles.additionalInput}
                                                    keyboardType="numeric"
                                                    placeholder="Qtd"
                                                    value={selectAdicionais[item.nome]?.toString() || ''}
                                                    onChangeText={(value) => handleAddAdicional(item.nome, parseInt(value) || 0)}
                                                />
                                            </View>
                                        ))}

                                        <Text style={styles.observationTitle}>
                                            <Ionicons name="document-text" size={16} color="#5D4037" /> Observações:
                                        </Text>
                                        <TextInput
                                            style={styles.observationInput}
                                            placeholder="Alguma observação especial?"
                                            value={observation}
                                            onChangeText={setObservation}
                                            multiline
                                            numberOfLines={3}
                                        />

                                        <View style={styles.modalButtons}>
                                            <TouchableOpacity 
                                                style={[styles.modalButton, styles.cancelButton]}
                                                onPress={closeModal}
                                            >
                                                <Ionicons name="close" size={16} color="#FFFFFF" />
                                                <Text style={styles.modalButtonText}>FECHAR</Text>
                                            </TouchableOpacity>
                                            
                                            <TouchableOpacity 
                                                style={[styles.modalButton, styles.addButton]}
                                                onPress={addToCart}
                                            >
                                                <Ionicons name="cart" size={16} color="#FFFFFF" />
                                                <Text style={styles.modalButtonText}>ADICIONAR</Text>
                                            </TouchableOpacity>
                                        </View>
                                    </>
                                ) : (
                                    <>
                                        <View style={styles.loginWarning}>
                                            <Ionicons name="warning" size={24} color="#E53935" />
                                            <Text style={styles.loginMessage}>
                                                É necessário fazer login para adicionar ao carrinho
                                            </Text>
                                        </View>
                                        <View style={styles.modalButtons}>
                                            <TouchableOpacity 
                                                style={[styles.modalButton, styles.cancelButton]}
                                                onPress={closeModal}
                                            >
                                                <Ionicons name="close" size={16} color="#FFFFFF" />
                                                <Text style={styles.modalButtonText}>FECHAR</Text>
                                            </TouchableOpacity>
                                            
                                            <TouchableOpacity 
                                                style={[styles.modalButton, styles.loginButton]}
                                                onPress={() => {
                                                    closeModal();
                                                    navigation.navigate('CadastrarUsuario');
                                                }}
                                            >
                                                <Ionicons name="log-in" size={16} color="#FFFFFF" />
                                                <Text style={styles.modalButtonText}>FAZER LOGIN</Text>
                                            </TouchableOpacity>
                                        </View>
                                    </>
                                )}
                            </ScrollView>
                        </View>
                    </View>
                </Modal>
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        display: 'flex',
        justifyContent: 'flex-start',
        padding: 0,
        backgroundColor: '#f8ebd2',
    },
    sectionTitle: {
        backgroundColor: '#ebdcbb',
        padding: 15,
    },
    titleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    titleWithIcon: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    icon: {
        marginRight: 8,
    },
    textTitleSa: {
        color: '#40150e',
        fontSize: 26,
        fontFamily: 'PlayfairDisplay_400Regular',
    },
    textTitleM: {
        color: '#551a10',
        fontSize: 26,
        fontFamily: 'PlayfairDisplay_400Regular',
        textTransform: 'uppercase',
    },
    buttonVolta: {
        backgroundColor: '#8B1E1E',
        paddingVertical: 14,
        paddingHorizontal: 18,
        borderRadius: 30,
        alignSelf: 'flex-start',
        marginVertical: 15,
        marginLeft: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 4.65,
        elevation: 6,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        transitionDuration: '0.3s',
    },
    buttonVoltaHover: {
        shadowOpacity: 0.5,
        shadowRadius: 10,
        elevation: 12,
        transform: [{ scale: 1.05 }],
    },
    buttonIcon: {
        marginRight: 8,
    },
    textButtonVolta: {
        color: '#fff',
        fontSize: 15,
        letterSpacing: 1,
        fontWeight: 'bold',
        fontFamily: 'PlayfairDisplay_400Regular',
        textTransform: 'uppercase',
    },
    productsSection: {
        padding: 15,
    },
    categoryTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#8B1E1E',
        textAlign: 'center',
        marginBottom: 20,
        fontFamily: 'PlayfairDisplay_400Regular',
    },
    productCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        marginBottom: 15,
        padding: 15,
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        borderWidth: 1,
        borderColor: '#E0B95E',
    },
    productImage: {
        width: 80,
        height: 80,
        borderRadius: 8,
        marginRight: 15,
    },
    productInfo: {
        flex: 1,
        justifyContent: 'center',
    },
    productName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#8B1E1E',
        marginBottom: 5,
    },
    productIngredients: {
        fontSize: 14,
        color: '#5D4037',
        marginBottom: 8,
        lineHeight: 18,
    },
    productPrice: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#E53935',
    },
    emptyState: {
        alignItems: 'center',
        padding: 40,
    },
    emptyStateText: {
        fontSize: 16,
        color: '#5D4037',
        textAlign: 'center',
        marginTop: 10,
        fontStyle: 'italic',
    },
    modalContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    modalContent: {
        backgroundColor: '#FFFFFF',
        padding: 20,
        borderRadius: 15,
        width: '90%',
        maxHeight: '80%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#8B1E1E',
        flex: 1,
    },
    modalIngredients: {
        fontSize: 14,
        color: '#5D4037',
        marginBottom: 10,
        textAlign: 'center',
        fontStyle: 'italic',
    },
    modalPrice: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#E53935',
        textAlign: 'center',
        marginBottom: 15,
    },
    quantityContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
        paddingVertical: 10,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: '#E0B95E',
    },
    quantityLabel: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#5D4037',
    },
    quantityControls: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    quantityButton: {
        backgroundColor: '#8B1E1E',
        width: 30,
        height: 30,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
    },
    quantityDisplay: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#5D4037',
        marginHorizontal: 15,
    },
    additionalTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#5D4037',
        marginTop: 10,
        marginBottom: 5,
        flexDirection: 'row',
        alignItems: 'center',
    },
    additionalItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
        padding: 8,
        backgroundColor: '#f8f8f8',
        borderRadius: 8,
    },
    additionalName: {
        fontSize: 14,
        color: '#333',
        flex: 1,
    },
    additionalPrice: {
        fontSize: 14,
        color: '#E53935',
        fontWeight: 'bold',
        marginRight: 10,
    },
    additionalInput: {
        borderWidth: 1,
        borderColor: '#E0B95E',
        padding: 8,
        width: 60,
        borderRadius: 5,
        textAlign: 'center',
    },
    observationTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#5D4037',
        marginTop: 10,
        marginBottom: 5,
        flexDirection: 'row',
        alignItems: 'center',
    },
    observationInput: {
        borderWidth: 1,
        borderColor: '#E0B95E',
        padding: 12,
        borderRadius: 8,
        backgroundColor: '#FFFFFF',
        minHeight: 80,
        textAlignVertical: 'top',
    },
    modalButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 15,
        gap: 10,
    },
    modalButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 12,
        borderRadius: 8,
    },
    cancelButton: {
        backgroundColor: '#757575',
    },
    addButton: {
        backgroundColor: '#8B1E1E',
    },
    loginButton: {
        backgroundColor: '#2196F3',
    },
    modalButtonText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: 'bold',
    },
    loginWarning: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FFEBEE',
        padding: 15,
        borderRadius: 8,
        marginVertical: 10,
        borderWidth: 1,
        borderColor: '#E53935',
    },
    loginMessage: {
        color: '#E53935',
        fontWeight: 'bold',
        marginLeft: 8,
        fontSize: 14,
        textAlign: 'center',
        flex: 1,
    },
});