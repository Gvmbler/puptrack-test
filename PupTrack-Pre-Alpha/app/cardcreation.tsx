import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { MaterialCommunityIcons, FontAwesome5, MaterialIcons } from '@expo/vector-icons';

const colors = [
    '#F8B3B3', '#F8D1B3', '#F8F1B3', '#B3F8C5',
    '#B3D9F8', '#B3B8F8', '#E1B3F8', '#F8B3E6',
    '#E57373', '#F8A73D', '#F8E73D', '#4CAF50',
    '#3F51B5', '#9C27B0'
];

const cardcreation = () => {
    const [selectedColor, setSelectedColor] = useState<string | null>(null);
    const [cumpleaños, setCumpleaños] = useState('');
    const [raza, setRaza] = useState('');
    const [condiciones, setCondiciones] = useState('');
    const [contacto, setContacto] = useState('');

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Text style={styles.successText}>El hocico ha sido registrado exitosamente</Text>

            <View style={[styles.card, selectedColor ? { borderColor: selectedColor } : {}]}>
                <TouchableOpacity
                    style={[styles.photoCircle, selectedColor ? { borderColor: selectedColor } : {}]}
                >
                    <MaterialIcons name="camera-alt" size={32} color="#000" />
                    <Text style={styles.addText}>Agregar</Text>
                </TouchableOpacity>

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
                </View>
            </View>

            <Text style={styles.chooseColorText}>Elegir color</Text>

            <View style={styles.colorGrid}>
                {colors.map((color, index) => (
                    <TouchableOpacity
                        key={index}
                        style={[
                            styles.colorBox,
                            { backgroundColor: color },
                            selectedColor === color && styles.colorBoxSelected
                        ]}
                        onPress={() => setSelectedColor(color)}
                    />
                ))}
            </View>

            <TouchableOpacity style={styles.confirmButton}>
                <Text style={styles.confirmButtonText}>Confirmar</Text>
            </TouchableOpacity>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        padding: 20,
        backgroundColor: '#FAF8FC',
        flexGrow: 1,
        alignItems: 'center',
    },
    successText: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 20,
        textAlign: 'center',
    },
    card: {
        borderWidth: 1,
        borderColor: '#000', // default color, overridden when selectedColor exists
        borderRadius: 16,
        padding: 16,
        width: '100%',
        backgroundColor: '#FFF',
        flexDirection: 'row',
        marginBottom: 20,
    },
    photoCircle: {
        borderWidth: 1,
        borderColor: '#000', // default color, overridden when selectedColor exists
        borderRadius: 50,
        width: 80,
        height: 80,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
    },
    addText: {
        fontSize: 12,
        marginTop: 4,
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
    colorBoxSelected: {
        borderColor: '#000',
        borderWidth: 2,
    },
    confirmButton: {
        borderWidth: 1,
        borderColor: '#8136D4',
        borderRadius: 25,
        paddingVertical: 10,
        paddingHorizontal: 40,
        backgroundColor: '#FFF',
    },
    confirmButtonText: {
        fontSize: 16,
        color: '#8136D4',
        fontWeight: 'bold',
    },
});

export default cardcreation;
