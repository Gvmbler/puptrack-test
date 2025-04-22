import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import DashboardNavigation from './dashboard';

const HomePage = () => {
    return (
        <SafeAreaView style={styles.container}>
            {/* Contenido principal */}
            <ScrollView contentContainerStyle={styles.content}>
                {/* Encabezado */}
                <Text style={styles.headerTitle}>Bienvenido a PupTrack</Text>
                <Text style={styles.headerSubtitle}>Descubre lo que tenemos para ti</Text>

                {/* Cards de contenido */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Card 1</Text>
                    <Text style={styles.cardDescription}>Descripción breve de la Card 1.</Text>
                </View>
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Card 2</Text>
                    <Text style={styles.cardDescription}>Descripción breve de la Card 2.</Text>
                </View>
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Card 3</Text>
                    <Text style={styles.cardDescription}>Descripción breve de la Card 3.</Text>
                </View>
            </ScrollView>
            <DashboardNavigation></DashboardNavigation>
        </SafeAreaView>
    );
};

export default HomePage;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFF',
    },
    content: {
        padding: 20,
    },
    headerTitle: {
        fontSize: 32,
        fontWeight: 'bold',
        marginBottom: 10,
        textAlign: 'center',
    },
    headerSubtitle: {
        fontSize: 18,
        marginBottom: 20,
        textAlign: 'center',
        color: '#555',
    },
    card: {
        backgroundColor: '#F9F9FF',
        borderRadius: 10,
        padding: 15,
        marginBottom: 15,
        elevation: 2,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 5,
    },
    cardTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 5,
    },
    cardDescription: {
        fontSize: 16,
        color: '#555',
    },
});