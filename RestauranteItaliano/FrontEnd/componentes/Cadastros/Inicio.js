import { useEffect, useState } from "react";
import { ScrollView, View, Text, StyleSheet, Dimensions, TouchableOpacity } from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import adicionais from "../Produtos/Adicionais";
import produtos from "../Produtos/Produtos";
import ImagensContinuas from "../Miscelaneous/ImagensContinuas";

const { width } = Dimensions.get('window');
const styles = StyleSheet.create({
    container: {
        flex: 1,
        display: 'flex',
        justifyContent: 'flex-start',
        padding: 10,
        backgroundColor: '#5A1E1E',
    },
    container2: {
        flex: 1,
        display: 'flex',
        justifyContent: 'flex-start',
    },
    sectionTitle: {
        fontSize: 26,
        fontWeight: 'light',
        fontFamily: 'PlayfairDisplay_400Regular',
        color: '#ffffffff',
        textAlign: 'center',
        marginVertical: 12,
        letterSpacing: 1.5,
        borderBottomWidth: 2,
        borderBottomColor: '#8a3101ff',
        paddingBottom: 4,
    },
    subtitle: {
        fontSize: 38,
        textAlign: 'center',
        textTransform: 'uppercase',
        letterSpacing: 1.2,
        color: '#e8cd8fff',
        fontFamily: 'Lora_400Italic',
        marginTop: '2%',
    },
    linhaRodape: {
        marginTop: '2%',
        marginVertical: 12,
        letterSpacing: 1.5,
        borderBottomWidth: 2,
        borderBottomColor: '#8a3101ff',
        paddingBottom: 4,
    },
    textSobre: {
        fontSize: 20,
        color: '#ffffff',
        fontStyle: 'italic',
        fontWeight: 'bold',
        textTransform: 'uppercase',
        textAlign: "center",
        marginTop: '3%'
    },
    textSobre2: {
        fontSize: 17,
        color: '#ffffff',
        fontStyle: 'italic',
        //textTransform: 'uppercase',
        marginTop: '2%',
        textAlign: 'center',
    },
    botaoCardapio: {
        backgroundColor: "#E0B95E",
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
        marginTop: '2.5%',
    },
    buttonText: {
        color: "#5A1E1E",
        fontSize: 18,
        fontFamily: "Lora_700Bold",
        textAlign: 'center',
    },
    footer: {
        backgroundColor: '#1C1C1C',
        paddingVertical: 20,
        paddingHorizontal: 15,
    },
    linhaRodape: {
        borderBottomColor: '#E0B95E',
        borderBottomWidth: 1,
        marginBottom: 20,
    },
    infoContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    infoBox: {
        flex: 1,
        alignItems: 'center',
    },
    infoTitle: {
        color: '#FFFFFF',
        textTransform: 'uppercase',
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 6,
    },
    infoText: {
        color: '#CCCCCC',
        fontSize: 13,
        textAlign: 'center',
    },

});

export default function Inicio({ navigation }) {
    
    return (
        <ScrollView style={{ backgroundColor: '#5A1E1E' }} contentContainerStyle={{ flexGrow: 1 }}>
            <View style={[styles.container, { flex: 1 }]}>
                <Text style={styles.sectionTitle}>Sapori D'Italia</Text>
                <Text style={styles.subtitle}>AUTHENTIC{'\n'}ITALIAN{'\n'}CUISINE</Text>
                <Text style={styles.textSobre}>Sobre nós...</Text>
                <Text style={styles.textSobre2}>No Sapori D’Italia, cada prato é uma viagem à essência da culinária italiana.{'\n'} Inspirados nas tradições das vilas da Toscana e nas receitas que atravessam{'\n'} gerações, unimos sabores autênticos, ingredientes frescos e muito amor pela{'\n'} gastronomia.
                    Nosso compromisso é proporcionar uma experiência única onde{'\n'} o aroma do molho fresco, o sabor do azeite extra virgem e o toque artesanal{'\n'} das massas se encontram em perfeita harmonia.

Mais do que um restaurante,{'\n'} somos um pedacinho da Itália, criado para celebrar a arte de comer bem{'\n'} e compartilhar bons momentos.{'\n'}{'\n'}
Sinta-se em casa e <b>buon appetito!</b>
                </Text>
                <TouchableOpacity style={styles.botaoCardapio} onPress={() => navigation.navigate('Cardapio')}>
                    <Text style={styles.buttonText}>Ver Menu</Text>
                </TouchableOpacity>
            </View>
            <ImagensContinuas></ImagensContinuas>
            <View style={styles.footer}>
                <Text style={styles.linhaRodape}></Text>
                <View style={styles.infoContainer}>
                    <View style={styles.infoBox}>
                        <Text style={styles.infoTitle}>ENDEREÇO</Text>
                        <Text style={styles.infoText}>Rua Itália, Lote 26 - São Paulo</Text>
                    </View>

                    <View style={styles.infoBox}>
                        <Text style={styles.infoTitle}>TELEFONE</Text>
                        <Text style={styles.infoText}>(11) 99999-9999</Text>
                    </View>

                    <View style={styles.infoBox}>
                        <Text style={styles.infoTitle}>ATENDIMENTO & CONTATO</Text>
                        <Text style={styles.infoText}>Segunda a Sexta - 11h às 23h</Text>
                    </View>
                </View>
            </View>
        </ScrollView>
    )
}
