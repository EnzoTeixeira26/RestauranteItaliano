import { useEffect, useState } from "react";
import { Animated, Dimensions } from "react-native";
import { View, Image, StyleSheet } from "react-native";

const images = [
    require('../../assets/img1.jpg'),
    require('../../assets/img2.jpg'),
    require('../../assets/img3.png'),
    require('../../assets/img4.png'),
    require('../../assets/img5.jpg'),
];
const {height} = Dimensions.get('window');

const styles = StyleSheet.create({
    container: {
        width:'100%',
        height:'100%',
        marginHorizontal: 'auto',
        overflow: 'hidden',
    },
    image:{
        height:'100%',
        position:'absolute',
        width: '100%',
        opacity: 0.5
    },
    logo:{
        width: 190,
        height: 190,
        margin: 'auto',
        marginBottom: '0%'
    },
    containerPai:{
        height:'25%',
    }
});

export default function ImagensContinuas(){
    const [currentIndex, setCurrentIndex] = useState (0);
    const opacity = new Animated.Value(0.5);

    useEffect(() => {
        const interval = setInterval(() =>{
            Animated.sequence([
                Animated.timing(opacity,{
                    toValue:0,
                    duration:1500,
                    useNativeDriver: false,
                }),
                Animated.timing(opacity, {
                    toValue: 1,
                    duration: 1700,
                    useNativeDriver: false
                }),
            ]).start(() =>{
                setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length)
            });
        }, 1500);

        return () => clearInterval(interval)
    }, [opacity]);

    return(
        <View style={[styles.containerPai,{height: height * 0.3}]}>
            <View style={styles.container}>
                <Animated.Image source={images[currentIndex]} style={[styles.image, {opacity}]} resizeMode="cover"/>
                
            </View>
        </View>
    );
}