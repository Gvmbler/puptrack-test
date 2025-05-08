import React from 'react';
import { View, Text, StyleSheet, ScrollView,TouchableOpacity } from 'react-native';
import NavBar from './Navbar';
import { Ionicons, FontAwesome } from '@expo/vector-icons';
import { MaterialCommunityIcons, FontAwesome5, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { report } from 'process';

const pets = [
    {
        id: '1',
        name: 'Backy Fernandez',
        gender: 'Macho',
        age: '10 años',
        breed: 'Beagle',
        conditions: ['Displasia de retina', 'Otitis'],
        phones: ['11 4624 0659', '11 9060 3454'],
        image: 'https://placedog.net/300/300?id=1',
        color: '#a259ff'
    }
];
const user = () => {
    const router = useRouter();

    return (
        <View style={styles.container}>
            <TouchableOpacity>
                <MaterialIcons name="camera-alt" size={32} color="#000" />
            <Text style={styles.addText}>Agregar</Text>
            </TouchableOpacity>

            <Text style={styles.addTitules}>lukf</Text>
            <Text style={styles.addText}>2 mascotas</Text>

            <TouchableOpacity style={styles.addButton} onPress={() => router.push('/petregister')}>
                <Text style={styles.addButtonText} >Enviar mensaje</Text>
            </TouchableOpacity>

            <Text style={styles.addTitules}>Mascotas perdidas</Text>

            <View style={styles.infoSection}>
                    <Text style={styles.petName}>Nombre mascota</Text>
                    <View style={styles.infoRow}>
                        <MaterialCommunityIcons name="gender-male" size={16} />
                        <Text style={styles.infoText}>Macho</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <MaterialCommunityIcons name="calendar" size={16} />
                        <Text style={styles.infoText}>10 años</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <FontAwesome5 name="dog" size={16} />
                        <Text style={styles.infoText}>Beagle</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <MaterialCommunityIcons name="stethoscope" size={16} />
                        <Text style={styles.infoText}>Displasia de retina, Otitis</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <MaterialIcons name="phone" size={16} />
                        <Text style={styles.infoText}>11 4624 0659 / 11 9060 3454</Text>
                    </View>

                    <Text style={styles.addTitules}>Reporte avistajes</Text>
                    <View style= {styles.containerReport}>
                        
                    </View>


            


            <NavBar/>
        </View>
        </View>
    );
};

export default user;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    
    addTitules: {
        fontSize: 12,
        marginTop: 4,
    },

    addText: {
        fontSize: 12,
        marginTop: 4,
    },

    addButton: {
        width: 200,

        marginVertical: 50,
        borderWidth: 1,
        borderColor: '#000',
        borderRadius: 20,
        paddingVertical: 8,
        paddingHorizontal: 10,
        alignItems: 'center',
        alignSelf: 'center'
    },
    addButtonText: {
        fontSize: 16
    },

    infoSection: {
        flex: 1,
        justifyContent: 'center',
    },
    petName: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    infoText: {
        marginLeft: 6,
        fontSize: 14,
    },
    chooseColorText: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 10,
        alignSelf: 'flex-start',
    },
    colorGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        marginBottom: 20,
    },
    colorBox: {
        width: 30,
        height: 30,
        borderRadius: 4,
        margin: 5,
        borderWidth: 1,
        borderColor: '#ccc',
    },
    containerReport:{

    },

});

