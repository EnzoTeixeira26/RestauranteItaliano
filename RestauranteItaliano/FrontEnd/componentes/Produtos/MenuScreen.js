import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, ScrollView } from "react-native";

const { width: screenWidth } = Dimensions.get("window")

const menuItems = ["APERITIVOS", "PASTA", "PIZZAS", "BEBIDAS", "SOBREMESAS"]

export default function MenuScreen({ navigation, onCategoryChange }) {
    const [hoverIndex, setHoverIndex] = useState(null);
    const [activeCategory, setActiveCategory] = useState("APERITIVOS");

    const handleCategoryPress = (item, index) => {
        setActiveCategory(item);
        setHoverIndex(index);
        
        // Chama a função callback para atualizar a categoria no Cardapio
        if (onCategoryChange) {
            onCategoryChange(item);
        }
    };

    return (
        <View style={styles.menu}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scrollContainer}>
                <View style={styles.menuItemsContainer}>
                    {menuItems.map((item, index) => (
                    <TouchableOpacity 
                        key={index} 
                        style={styles.menuItem} 
                        onPress={() => handleCategoryPress(item, index)}
                        onMouseEnter={() => setHoverIndex(index)}
                        onMouseLeave={() => setHoverIndex(null)}
                    >
                        <Text style={[
                            styles.menuText, 
                            hoverIndex === index && styles.menuTextHover,
                            activeCategory === item && styles.menuTextActive
                        ]}>
                            {item}
                        </Text>
                    </TouchableOpacity>
                    ))}
                </View>
            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({
    menu: {
        paddingVertical: 10,
        backgroundColor: '#f8ebd2',
    },
    scrollContainer: {
        maxWidth: "100%",
    },
    menuItemsContainer: {
        flexDirection: "row",
        justifyContent: "space-around",
        flexWrap: "nowrap",
        width: screenWidth,
    },
    menuItem: {
        paddingVertical: 10,
        paddingHorizontal: screenWidth < 400 ? 10 : 20,
        marginHorizontal: 5,
        marginBottom: 10,
        alignItems: "center",
    },
    menuText: {
        fontWeight: "bold",
        fontSize: screenWidth < 400 ? 14 : 18,
        color: "#000",
    },
    menuTextHover: {
        textDecorationLine: 'underline',
        color: "#800000",
    },
    menuTextActive: {
        color: "#8B1E1E",
        textDecorationLine: 'underline',
        fontSize: screenWidth < 400 ? 15 : 19,
    },
});