import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';




const petregister = () => {
    const router = useRouter();
    const [sexo, setSexo] = useState<'Macho' | 'Hembra' | null>(null);
    const [tipo, setTipo] = useState<'Perro' | 'Gato' | null>(null);


    return (
        <View style={styles.container}>
            <TouchableOpacity style={styles.backButton}>
                <Text style={styles.backArrow}>←</Text>
            </TouchableOpacity>

            <Text style={styles.sectionTitle}>Mascota</Text>

            <View style={styles.row}>
                <SelectableButton
                    label="Macho"
                    color="#9ACDFF"
                    selected={sexo === 'Macho'}
                    onPress={() => setSexo('Macho')}
                />
                <SelectableButton
                    label="Hembra"
                    color="#F5B5E7"
                    selected={sexo === 'Hembra'}
                    onPress={() => setSexo('Hembra')}
                />
            </View>

            <View style={styles.row}>
                <SelectableButton
                    label="Perro"
                    color="#8136D4"
                    selected={tipo === 'Perro'}
                    onPress={() => setTipo('Perro')}
                />
                <SelectableButton
                    label="Gato"
                    color="#FFD700"
                    selected={tipo === 'Gato'}
                    onPress={() => setTipo('Gato')}
                />
            </View>

            <Text style={styles.sectionTitle}>Cumpleaños</Text>
            <TextInput style={styles.input} placeholder="17/07/2025" />

            <Text style={styles.sectionTitle}>Raza</Text>
            <TextInput style={styles.input} placeholder="Siberiano" />

            <Text style={styles.sectionTitle}>Condiciones médicas</Text>
            <Text style={styles.smallText}>Otitis</Text>
            <View style={styles.toggleGroup}>
                <TouchableOpacity style={styles.toggleButton}><Text>Diabetes</Text></TouchableOpacity>
                <TouchableOpacity style={styles.toggleButton}><Text>Hipertiroidismo</Text></TouchableOpacity>
            </View>

            <Text style={styles.sectionTitle}>Contactos alternativos</Text>
            <View style={styles.row}>
                <TouchableOpacity style={styles.addButton}>
                    <Ionicons name="add" size={24} color="black" />
                </TouchableOpacity>
                <TextInput style={styles.inputSmall} placeholder="Teléfono" />
            </View>

            <TouchableOpacity
                style={styles.registerButton}
                onPress={() =>
                    router.push({
                        pathname: './cardcreation',
                        params: {
                            sexo: sexo,
                            tipo: tipo,
                            cumpleaños: '17/07/2025', 
                            raza: 'Siberiano',         
                            condiciones: 'Otitis',     
                            contactos: '11 4624 0659', 
                        },
                    })
                }
            >
                <Text style={styles.registerButtonText}>Registrar hocico</Text>
            </TouchableOpacity>
        </View>
    );
}


const SelectableButton = ({ label, color, selected, onPress }) => (
    <TouchableOpacity
        style={[
            styles.selectableButton,
            selected && styles.selectableButtonSelected,
        ]}
        onPress={onPress}
    >
        <View style={[styles.colorDot, { backgroundColor: color }]} />
        <Text style={styles.buttonText}>{label}</Text>
    </TouchableOpacity>
);


export default petregister;
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FAF8FC',
        padding: 20,
    },
    backButton: {
        marginBottom: 10,
    },
    backArrow: {
        fontSize: 24,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 10,
    },
    selectableButton: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#000',
        borderRadius: 20,
        paddingVertical: 6,
        paddingHorizontal: 12,
        backgroundColor: '#FFF',
        minWidth: 120,
        justifyContent: 'center',
    },
    selectableButtonSelected: {
        backgroundColor: '#EFEFEF',
    },
    colorDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        marginRight: 8,
    },
    buttonText: {
        fontSize: 16,
        fontWeight: '500',
    },

    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#e91e63',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10,
    },
    avatarText: {
        color: 'white',
        fontWeight: 'bold',
    },
    toggleGroup: {
        flexDirection: 'row',
        marginBottom: 8,
        flexWrap: 'wrap',
    },
    toggleButton: {
        borderWidth: 1,
        borderColor: '#000',
        borderRadius: 20,
        paddingHorizontal: 12,
        paddingVertical: 6,
        marginHorizontal: 4,
        marginVertical: 4,
    },
    input: {
        borderBottomWidth: 1,
        borderBottomColor: '#ccc',
        paddingVertical: 8,
        marginBottom: 16,
    },
    smallText: {
        marginBottom: 8,
        color: '#555',
    },
    addButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10,
    },
    inputSmall: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 20,
        paddingHorizontal: 12,
        paddingVertical: 6,
    },
    registerButton: {
        marginTop: 20,
        borderWidth: 1,
        borderColor: '#000',
        borderRadius: 30,
        alignItems: 'center',
        paddingVertical: 12,
    },
    registerButtonText: {
        fontWeight: 'bold',
    },
});