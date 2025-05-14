import React, { useState, useRef } from 'react';
import {
    View,
    Image,
    TouchableOpacity,
    Text,
    StyleSheet,
    Modal,
    Alert,
} from 'react-native';
import NavBar from './Navbar';
import { Ionicons, FontAwesome } from '@expo/vector-icons';
import { MaterialCommunityIcons, FontAwesome5, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { report } from 'process';
import * as ImagePicker from 'expo-image-picker';
import { GestureDetector, Gesture, GestureHandlerRootView } from 'react-native-gesture-handler';

import { LongPressGesture } from 'react-native-gesture-handler';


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

const defaultImage = 'https://static.vecteezy.com/system/resources/previews/013/360/247/non_2x/default-avatar-photo-icon-social-media-profile-sign-symbol-vector.jpg';
const User = () => {
    const router = useRouter();

    const [profileImage, setProfileImage] = useState<string | null>(null);
    const [modalVisible, setModalVisible] = useState(false);
    const [imageModalVisible, setImageModalVisible] = useState(false);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);

    let openImagePickerAsync = async () => {
        let permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (permissionResult.granted === false) {
            alert("Permission to access camera roll is required!");
            return;
        }
        const pickerResult = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: false, 
            quality: 1,
        });
        if (!pickerResult.canceled) {
            setSelectedImage(pickerResult.assets[0].uri); 
        }

    }
    const deleteImage = () => {
        setProfileImage(null);
        setModalVisible(false);
    };

    const longPressGesture = Gesture.LongPress()
        .minDuration(300)
        .onStart(() => {
            setImageModalVisible(true);
        });



    return (
        <View style={styles.container}>
            <GestureDetector gesture={longPressGesture}>
                <TouchableOpacity onPress={() => setModalVisible(true)} activeOpacity={0.8}>
                    <Image
                        source={{ uri: profileImage || defaultImage }}
                        style={styles.profileImage}
                    />
                </TouchableOpacity>
            </GestureDetector>
            <Modal visible={modalVisible} transparent animationType="slide">
                <View style={styles.modalBackground}>
                    <View style={styles.modalContainer}>
                        <Text style={styles.modalTitle}>Cambiar foto del perfil</Text>

                        {selectedImage && (
                            <View style={styles.previewContainer}>
                                <Image
                                    source={{ uri: selectedImage }}
                                    style={styles.previewCircle}
                                />
                                <TouchableOpacity
                                    style={styles.confirmButton}
                                    onPress={() => {
                                        setProfileImage(selectedImage);
                                        setSelectedImage(null);
                                        setModalVisible(false);
                                    }}
                                >
                                    <Text style={styles.confirmText}>Confirmar</Text>
                                </TouchableOpacity>
                            </View>
                        )}

                        {!selectedImage && (
                            <>
                                <TouchableOpacity onPress={openImagePickerAsync}>
                                    <Text style={styles.option}>Subir foto</Text>
                                </TouchableOpacity>
                            </>
                        )}

                        <TouchableOpacity onPress={deleteImage}>
                            <Text style={[styles.option, { color: 'red' }]}>Suprimir foto actual</Text>
                        </TouchableOpacity>

                        <TouchableOpacity onPress={() => {
                            setSelectedImage(null);
                            setModalVisible(false);
                        }}>
                            <Text style={styles.option}>Cancelar</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            <Modal visible={imageModalVisible} transparent animationType="fade">
                <TouchableOpacity
                    style={styles.previewBackground}
                    onPress={() => setImageModalVisible(false)}
                    activeOpacity={1}
                >
                    <Image
                        source={{ uri: profileImage || defaultImage }}
                        style={styles.fullImage}
                        resizeMode="contain"
                    />
                </TouchableOpacity>
            </Modal>
            <NavBar />
        </View>
    );
}

export default User;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    profileImage: {
        width: 120,
        height: 120,
        borderRadius: 60,
        borderColor: '#000',
        borderWidth: 2,
    },
    modalBackground: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0,0,0,0.4)',
    },
    modalContainer: {
        backgroundColor: 'white',
        padding: 20,
        borderTopLeftRadius: 15,
        borderTopRightRadius: 15,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 15,
    },
    option: {
        fontSize: 16,
        paddingVertical: 10,
        textAlign: 'center',
    },
    previewBackground: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.9)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    fullImage: {
        width: '90%',
        height: '90%',
    },
    previewContainer: {
        alignItems: 'center',
        marginBottom: 20,
    },
    previewCircle: {
        width: 120,
        height: 120,
        borderRadius: 60,
        borderColor: '#000',
        borderWidth: 2,
        marginBottom: 10,
    },
    confirmButton: {
        backgroundColor: '#4CAF50',
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 20,
    },
    confirmText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
    },


});