import React, { useState, useRef } from 'react';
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
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { TextInput } from 'react-native-gesture-handler';


const setAddress = () => {
    const router = useRouter();
    const [address, setAddress] = useState('');

    const [recentAddresses] = useState([
        'Av. Santa Fe 1234, Palermo',
        'Av. Corrientes 5678, Villa Crespo',
        'Av. Cabildo 9012, Belgrano',
        'Plaza San Martín, Retiro',
        'Parque Centenario, Caballito',
        'Plaza San Martín, Retiro',
        'Av. Santa Fe 1234, Palermo',
        //fijarse flatlist
    ]);

    const handleUseCurrentLocation = () => {
        setAddress('Mi ubicación actual');
        // Simular obtención de ubicación actual
        setTimeout(() => {
            router.push('./walks');
        }, 1000);
    };

    const handleAddressSelect = (selectedAddress: string) => {
        setAddress(selectedAddress);
        // Simular geocodificación y navegar al mapa
        router.push('./walks');
    };


    return (
        <ScrollView style={styles.scrollContainer}>
            <View style={styles.container}>
                <View style={styles.backButtonContainer}>
                    <TouchableOpacity onPress={() => router.push('./walks')}>
                        <Ionicons name="arrow-back" size={24} color="black" />
                    </TouchableOpacity>
                </View>
                <View style={styles.containerAddress}>

                    <Text style={styles.sectionTitle}>Punto de encuentro</Text>
                    <View style={styles.setAddress}>
                        <Ionicons name="search" size={20} color="#6B7280" />
                        <TextInput
                            style={styles.input}
                            value={address}
                            onChangeText={setAddress}
                            placeholder="Ingresa la dirección"
                            autoFocus
                            //onSubmitEditing={() => handleAddressSearch(searchAddress)}
                            //handleAddressSelectreturnKeyType="search"
                        />

                    </View>


                    <TouchableOpacity style={styles.setAddress} onPress={handleUseCurrentLocation}>
                        <View style={styles.locationIcon}>
                            <Ionicons name="location-sharp" size={20} color="#6B7280" />
                        </View>
                        <Text style={styles.subtitules}>Usar mi ubicación actual</Text>
                    </TouchableOpacity>

                    <View style={styles.recentHeader}>
                        <Ionicons name="time-outline" size={25} color="#6B7280" />
                        <Text style={styles.sectionTitle}>Direcciones recientes</Text>
                    </View>
                    <View style={styles.recentList}>
                        {recentAddresses.map((recentAddress, index) => (
                            <TouchableOpacity
                                key={index}
                                style={styles.setAddress}
                                onPress={() => handleAddressSelect(recentAddress)}

                            >
                                <View style={styles.addressIcon}>
                                    <Ionicons name="location-sharp" size={20} color="#6B7280" />

                                </View>
                                <Text style={styles.subtitules}>{recentAddress}</Text>

                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            </View>

        </ScrollView>
    );
};

export default setAddress;

const styles = StyleSheet.create({
    scrollContainer: {
        flexGrow: 1,
        paddingBottom: 80,
        backgroundColor: '#FAF8FC',
        fontFamily: 'Poppins',
        paddingTop: 25,
    },
    container: {
        flex: 1,
        alignItems: "center",
        paddingTop: 10,
    },
    backButtonContainer: {
        paddingLeft: 15,
        paddingTop: 10,
        alignSelf: 'flex-start',
    },
    containerAddress: {
        flex: 1,
        alignContent: 'center',
        paddingTop: 10,
        width: '90%',
        paddingBottom: 80,

    },
    setAddressHeader: {
        marginTop: 20,
        marginBottom: 30,
        paddingHorizontal: 20,

    },
    setAddress: { //flatlist
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        shadowColor: '#6A0DAD',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 3,
        marginBottom: 15,
    },

    input: {
        fontSize: 16,
        color: '#000',
    },

    sectionTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 5,
    },

    locationIcon: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#F3E8FF',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 15,
    },
    subtitules: {
        fontSize: 16,
        color: '#666666',
        marginBottom: 15,
    },
    recentHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
        marginTop: 20,
    },

    recentList: {
        gap: 10,
    },

    addressIcon: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#F3F4F6',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 15,
    },
    bottomContainer: {
        paddingHorizontal: 20,
        paddingVertical: 20,
        backgroundColor: '#FFFFFF',
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
    },

});