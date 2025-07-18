import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AntDesign from '@expo/vector-icons/AntDesign';
const headerConfig = ({ onPressConfiguration }) => {
    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                <View style={styles.logoContainer}>
                    <Text style={styles.logoText}>PupTrack</Text>
                </View>

                <View style={styles.iconsContainer}>
                    <TouchableOpacity onPress={onPressConfiguration} style={styles.iconButton}>
                        <AntDesign name="bars" size={24} color="#6A0DAD" />

                    </TouchableOpacity>
                </View>
            </View>
        </SafeAreaView>
    );
};

export default headerConfig;

const styles = StyleSheet.create({
    safeArea: {
        backgroundColor: '#F8F6FC',
    },
    container: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        paddingVertical: 12,
        paddingTop: 40,
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#F8F6FC',
    },
    logoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    logoText: {
        fontSize: 24,
        fontWeight: "bold",
        color: '#6A0DAD',
        alignSelf: "auto",
    },
    iconsContainer: {
        flexDirection: 'row',
    },
    iconButton: {
        marginLeft: 16,
    },
});