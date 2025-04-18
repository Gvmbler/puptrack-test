import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, Alert } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

const RegisterScreen = () => {
    const [usePhone, setUsePhone] = useState(false);

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const router = useRouter();

    const handleRegister = () => {
        if (!name || (!email && !phone) || !password || !confirmPassword) {
            Alert.alert('Error', 'Completa todos los campos');
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert('Error', 'Las contraseñas no coinciden');
            return;
        }

        console.log({
            name,
            email: usePhone ? null : email,
            phone: usePhone ? phone : null,
            password,
        });

        Alert.alert('Registro Exitoso', 'Bienvenido a PupTrack');

        router.push('/'); // Redirige a login
    };

    return (
        <SafeAreaView style={styles.container}>
            <Text style={styles.title}>PupTrack</Text>

            <View style={{ flexDirection: 'row', justifyContent: 'center', marginBottom: 20 }}>
                <TouchableOpacity
                    onPress={() => setUsePhone(false)}
                    style={[styles.toggleButton, !usePhone && styles.activeToggle]}
                >
                    <Text style={!usePhone ? styles.activeText : styles.inactiveText}>E-mail</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={() => setUsePhone(true)}
                    style={[styles.toggleButton, usePhone && styles.activeToggle]}
                >
                    <Text style={usePhone ? styles.activeText : styles.inactiveText}>Número de Teléfono</Text>
                </TouchableOpacity>
            </View>

            <TextInput
                placeholder="Nombre"
                placeholderTextColor="#999"
                style={styles.input}
                value={name}
                onChangeText={setName}
            />

            {usePhone ? (
                <TextInput
                    placeholder="Número de Teléfono"
                    placeholderTextColor="#999"
                    style={styles.input}
                    keyboardType="phone-pad"
                    value={phone}
                    onChangeText={setPhone}
                />
            ) : (
                <TextInput
                    placeholder="E-mail"
                    placeholderTextColor="#999"
                    style={styles.input}
                    keyboardType="email-address"
                    value={email}
                    onChangeText={setEmail}
                />
            )}

            <TextInput
                placeholder="Contraseña"
                placeholderTextColor="#999"
                secureTextEntry
                style={styles.input}
                value={password}
                onChangeText={setPassword}
            />

            <TextInput
                placeholder="Confirmar Contraseña"
                placeholderTextColor="#999"
                secureTextEntry
                style={styles.input}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
            />

            <TouchableOpacity style={styles.button} onPress={handleRegister}>
                <Text style={styles.buttonText}>Registrate</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.googleButton}>
                <Text style={styles.googleText}>G</Text>
            </TouchableOpacity>

            <View style={styles.loginContainer}>
                <Text style={styles.loginText}>¿Ya tienes una cuenta?</Text>
                <TouchableOpacity onPress={() => router.push('/')}>
                    <Text style={styles.loginLink}> Inicia Sesión</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

export default RegisterScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9F9FF',
        padding: 20,
        justifyContent: 'center',
    },
    title: {
        fontSize: 42,
        fontWeight: 'bold',
        marginBottom: 40,
        textAlign: 'left',
        marginLeft: 10,
        marginTop: 20,
    },
    input: {
        borderBottomWidth: 1,
        borderBottomColor: '#ccc',
        marginBottom: 20,
        paddingVertical: 8,
        fontSize: 16,
    },
    button: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: '#000',
        paddingVertical: 12,
        borderRadius: 30,
        alignItems: 'center',
        marginTop: 10,
    },
    buttonText: {
        color: '#000',
        fontSize: 16,
        fontWeight: '500',
    },
    googleButton: {
        backgroundColor: '#FFF',
        width: 50,
        height: 50,
        borderRadius: 25,
        alignSelf: 'center',
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 3,
        marginBottom: 50,
        marginTop: 50
    },
    googleText: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    loginContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
    },
    loginText: {
        color: '#333',
    },
    loginLink: {
        color: '#4F90F7',
        fontWeight: '500',
    },
    toggleButton: {
        flex: 1,
        paddingVertical: 10,
        borderBottomWidth: 2,
        borderColor: 'transparent',
        alignItems: 'center',
    },
    activeToggle: {
        borderColor: '#8A2BE2',
    },
    activeText: {
        color: '#8A2BE2',
        fontWeight: 'bold',
    },
    inactiveText: {
        color: '#aaa',
    },
});