import React from 'react';
import {
    View,
    Image,
    TouchableOpacity,
    Text,
    Dimensions,
    StyleSheet,
    ScrollView,
    Modal,
    Platform,
} from 'react-native';

import Feather from '@expo/vector-icons/Feather';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useRouter } from 'expo-router';



const walks = () => {
    const router = useRouter();
    return (
        <GestureHandlerRootView style={styles.container}>
        <ScrollView style={styles.scrollContainer}>
            <View style={styles.containerWalk}>
                <View style={styles.newWalk}>
                    <Text style={styles.sectionTitle}>Paseos</Text>
                    <Text style={styles.subtitules}>Gestiona los paseos de tu mascota</Text>
                    <TouchableOpacity style={styles.newWalkButton} onPress={() =>  router.push('/Report')}>
                        <Text style={styles.newWalkButtonText}>+  Nuevo Paseo</Text>
                    </TouchableOpacity>
                </View>
                <View style={styles.newWalk}>
                    <Text style={styles.sectionTitle}>Paseos Activos</Text>
                    <Text style={styles.subtitules}>Ve el estado del paseo</Text>
                    <View style={styles.previewWalk}>
                        <Feather name="map-pin" size={48} color="#D1D5DB" />
                        <Text style={styles.sectionTitle}>No hay paseos activos</Text>
                        <Text style={styles.subtitules}> Solicita un nuevo paseo para comenzar</Text>
                    </View>
                </View>

            </View>
           
        </ScrollView>
        </GestureHandlerRootView>
        
    );
};

export default walks;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F6FC',
        fontFamily: 'Poppins',
    },
    scrollContainer: {
        flexGrow: 1,
        paddingBottom: 80,
    },
    containerWalk: {
        flex: 1,
        alignContent: 'center',
        paddingTop: 50,
    },

    newWalk: {
        marginTop: 20,
        marginBottom: 30,
        paddingHorizontal: 20,
    },

    sectionTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 5,
    },
    subtitules: {
        fontSize: 16,
        color: '#666666',
        marginBottom: 15,

    },
    newWalkButton: {
        backgroundColor: '#6A0DAD',
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#6A0DAD',
        alignItems: 'center',

        shadowColor: '#6A0DAD',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 3,
    },

    newWalkButtonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
        marginLeft: 10,
    },
    
    previewWalk: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding:  30,
        marginTop: 5,
        alignItems: 'center',
        justifyContent: 'flex-start',
        shadowColor: '#6A0DAD', 
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 3,
      },
});