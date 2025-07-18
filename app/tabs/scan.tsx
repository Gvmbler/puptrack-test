import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    Image,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    Button,
    Animated,
} from 'react-native';
import { CameraView, useCameraPermissions, CameraType } from 'expo-camera';
import Svg, { Path, G } from 'react-native-svg';

const NoseYellow = require('../assets/images/nose_yellow.png');
const NosePurple = require('../assets/images/nose_purple.png');

const { width, height } = Dimensions.get('window');

const NoseScanScreen: React.FC = () => {
    const [facing, setFacing] = useState<CameraType>('back');
    const [permission, requestPermission] = useCameraPermissions();

    const [progress, setProgress] = useState(0);
    const [processing, setProcessing] = useState(false);
    const animatedProgress = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (!permission?.granted) return;

        /* const interval = setInterval(() => {
          if (cameraRef.current && !processing && progress < 100) {
            setProcessing(true);
            cameraRef.current
              .takePictureAsync({ base64: true, skipProcessing: true }) --> ver tema de animacion y sonido
              .then(() => {
                // Simulacion
                return new Promise(resolve => {
                  setTimeout(() => {
                    resolve({ success: true, progress: Math.floor(Math.random() * 15) + 5 });
                  }, 500);
                });
              })
              .then((data: any) => {
                if (data.success) {
                  setProgress(prev => Math.min(prev + data.progress, 100));
                }
              })
              .catch(console.error)
              .finally(() => setProcessing(false));
    
          }
        }, 1500);
    
        return () => clearInterval(interval);
      }, [permission, progress, processing]);
     */
        const interval = setInterval(() => {
            if (!processing && progress < 100) {
                setProcessing(true);
                new Promise(resolve => {
                    setTimeout(() => {
                        resolve({
                            success: true,
                            progress: Math.floor(Math.random() * 15) + 5, // 5-20%
                        });
                    }, 500);
                })
                    .then((data: any) => {
                        if (data.success) {
                            setProgress(prev => Math.min(prev + data.progress, 100));
                        }
                    })
                    .catch(console.error)
                    .finally(() => setProcessing(false));
            }
        }, 1500);

        return () => clearInterval(interval);
    }, [permission, progress, processing]);

    if (!permission) {
        return (
            <View style={styles.container}>
                <Text>Loading permissions...</Text>
            </View>
        );
    }

    if (!permission.granted) {
        return (
            <View style={styles.container}>
                <Text style={styles.message}>We need your permission to use the camera</Text>
                <Button title="Grant Permission" onPress={requestPermission} />
            </View>
        );
    }


    return (
        <View style={styles.container}>
            <CameraView
                style={StyleSheet.absoluteFillObject}
                facing={facing}
            />
            <View style={styles.overlay}>
                {/* Progreso arriba */}
                <View style={styles.header}>
                    <View style={styles.progressBarContainer}>
                        <View style={[styles.progressBarFill, { width: `${progress}%` }]} />
                    </View>
                </View>
                {/* Guía e instrucciones */}
                <View style={styles.centerContent}>
                    <Text style={styles.instructionText}>
                        Estamos escaneando su identidad perruna, ¡quedese quieto!
                    </Text>
                    <Image source={progress < 100 ? NosePurple : NoseYellow} style={styles.noseImage} />

                </View>

                {/* Botones abajo */}
                <View style={styles.buttonRow}>
                    <TouchableOpacity style={styles.actionButton} onPress={() => setProgress(0)}>
                        <Text style={styles.actionButtonText}>Resetear</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.actionButton} onPress={() => console.log('Search')}>
                        <Text style={styles.actionButtonText}>Buscar</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    header: {
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingTop: 40,
        paddingBottom: 12,
        backgroundColor: '#F8F6FC',
    },
    progressBarContainer: {
        flex: 1,
        height: 25,
        backgroundColor: '#6A0DAD',
        borderRadius: 20,
        justifyContent: 'center',
        marginLeft: 8, // si querés algo de padding a la izquierda
        marginRight: 16,
    },
    progressBarFill: {
        height: '100%',
        backgroundColor: '#FFD700',
        borderRadius: 12,
    },
    centerContent: {
        alignItems: 'center',
        width: "90%",
    },
    instructionText: {
        textAlign: 'center',
        fontSize: 18,
        color: '#ffffffcc',
        marginBottom: 10,
    },
    noseImage: {
        width: 220,
        height: 220,
        resizeMode: 'contain',
        opacity: 0.7,
    },
    buttonRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        width: '80%',
        marginBottom: 100,
    },
    actionButton: {
        backgroundColor: '#6A0DAD',
        paddingVertical: 12,
        paddingHorizontal: 25,
        borderRadius: 14,
        shadowColor: '#6A0DAD', //000
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 3,
    },
    actionButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
    message: {
        marginBottom: 10,
    },

});

export default NoseScanScreen;