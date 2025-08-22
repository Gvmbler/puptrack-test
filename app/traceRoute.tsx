import React, { useMemo, useRef, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    Modal,
    ScrollView,
    SafeAreaView,
    TextInput,
    TouchableWithoutFeedback,
    Pressable,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import { useRouter, useLocalSearchParams } from 'expo-router';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';

const { width, height } = Dimensions.get('window');

const TraceRoute = () => {
    const router = useRouter();
    const bottomSheetRef = useRef<BottomSheet>(null);
    const snapPoints = useMemo(() => ['10%', '90%'], []);

    const [activeTool, setActiveTool] = useState<'trace' | 'erase' | null>(null);
    const [modalVisible, setModalVisible] = useState(false);
    const [petCount, setPetCount] = useState('');
    const [petCountError, setPetCountError] = useState('');
    const [meetingPoint, setMeetingPoint] = useState('');
    const [paymentMethod, setPaymentMethod] = useState<'MercadoPago' | 'Efectivo'>('MercadoPago');
    const [observations, setObservations] = useState('');


    const [routePoints, setRoutePoints] = useState<{ latitude: number; longitude: number }[]>([]);


    const address = 'Av. Corrientes 1234';
    const distance = 2.5;
    const duration = 25;
    const calculatePrice = () => 400 + distance * 200;
    const hasRoute = true;

    const handleTrace = () => setActiveTool(prev => (prev === 'trace' ? null : 'trace'));
    const handleErase = () => setActiveTool(prev => (prev === 'erase' ? null : 'erase'));


    const getDistanceFromLatLonInKm = (lat1, lon1, lat2, lon2) => {
        const R = 6371; // Radio de la tierra en km
        const dLat = (lat2 - lat1) * (Math.PI / 180);
        const dLon = (lon2 - lon1) * (Math.PI / 180);
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * (Math.PI / 180)) *
            Math.cos(lat2 * (Math.PI / 180)) *
            Math.sin(dLon / 2) *
            Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c; // en km
    };

    const calculateRouteDistance = () => {
        if (routePoints.length < 2) return 0;

        let distance = 0;
        for (let i = 0; i < routePoints.length - 1; i++) {
            const p1 = routePoints[i];
            const p2 = routePoints[i + 1];
            distance += getDistanceFromLatLonInKm(p1.latitude, p1.longitude, p2.latitude, p2.longitude);
        }

        distance *= 2; // ida + vuelta
        return distance;
    };

    const estimateTime = (distanceKm: number) => {
        const minutesPerKm = 12;
        return Math.round(distanceKm * minutesPerKm);
    };

    const totalDistance = calculateRouteDistance();
    const estimatedTime = estimateTime(totalDistance);

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.mapContainer}>
                <View style={styles.mapPlaceholder} />
            </View>

            <View style={styles.buttonContainer}>
                <View style={styles.buttonWrapper}>
                    <TouchableOpacity
                        style={[styles.buttonAction, activeTool === 'trace' && styles.activeButton, styles.shadow]}
                        onPress={handleTrace}
                    >
                        <FontAwesome5 name="pencil-alt" size={30} color={activeTool === 'trace' ? '#F8F6FC' : '#6A0DAD'} />
                    </TouchableOpacity>
                </View>

                <View style={styles.buttonWrapper}>
                    <TouchableOpacity
                        style={[styles.buttonAction, activeTool === 'erase' && styles.activeButton, styles.shadow]}
                        onPress={handleErase}
                    >
                        <FontAwesome5 name="eraser" size={30} color={activeTool === 'erase' ? '#F8F6FC' : '#6A0DAD'} />
                    </TouchableOpacity>
                </View>
            </View>

            {/* {hasRoute && routePoints.length > 1 && (
                <TouchableOpacity style={styles.routeInfoPanel} onPress={() => setModalVisible(true)} activeOpacity={0.9}>
                    <Text style={styles.routeDistance}>Distancia total: {totalDistance.toFixed(2)} km</Text>
                    <Text style={styles.routeTime}>Tiempo estimado: {estimatedTime} minutos</Text>
                </TouchableOpacity>
            )} */}

            <BottomSheet
                ref={bottomSheetRef}
                index={0}
                snapPoints={snapPoints}
                enablePanDownToClose={false}
                backgroundStyle={styles.sheetBackground}
                handleIndicatorStyle={styles.dragBar}
                  
            >
                <View style={styles.routeInfo}>
                    <Text style={styles.routeDistance}>Distancia total: 2.10 km</Text>
                    <Text style={styles.routeTime}>Tiempo estimado: 25 minutos</Text>

                </View>

                <BottomSheetScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
                    <View style={styles.modalField}>
                        <View style={styles.fieldIcon}>
                            <Ionicons name="location-sharp" size={20} color="#6A0DAD" />
                        </View>
                        <View style={styles.fieldContent}>
                            <Text style={styles.fieldLabel}>Dirección de destino</Text>
                            <Text style={styles.fieldValue}>{address}</Text>
                            <TouchableOpacity style={styles.editAddressButton} onPress={() => router.push('./setAddress')}>
                                <Text style={styles.editAddressText}>Editar</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View style={styles.modalField}>
                        <View style={styles.fieldIcon}>
                            <Ionicons name="paw" size={20} color="#6A0DAD" />
                        </View>
                        <View style={styles.fieldContent}>
                            <Text style={styles.fieldLabel}>Cantidad de mascotas</Text>
                            <TextInput
                                style={styles.fieldInput}
                                value={petCount}
                                onChangeText={(count) => {
                                    const numericValue = parseInt(count, 10);
                                    if (count === '') {
                                        setPetCount('');
                                        setPetCountError('');
                                    } else if (!isNaN(numericValue)) {
                                        if (numericValue > 0 && numericValue <= 5) {
                                            setPetCount(count);
                                            setPetCountError('');
                                        } else {
                                            setPetCountError('Máximo 5 mascotas por paseo');
                                        }
                                    }
                                }}
                                keyboardType="numeric"
                                placeholder="1"
                            />
                            {petCountError !== '' && (
                                <Text style={styles.errorText}>{petCountError}</Text>
                            )}
                        </View>
                    </View>

                    <View style={styles.modalField}>
                        <View style={styles.fieldIcon}>
                            <Ionicons name="card" size={20} color="#6A0DAD" />
                        </View>
                        <View style={styles.fieldContent}>
                            <Text style={styles.fieldLabel}>Método de pago</Text>
                            <View style={styles.paymentOptions}>
                                <TouchableOpacity
                                    style={[
                                        styles.paymentOption,
                                        paymentMethod === 'MercadoPago' && styles.selectedPayment
                                    ]}
                                    onPress={() => setPaymentMethod('MercadoPago')}
                                >
                                    <Text
                                        style={[
                                            styles.paymentText,
                                            paymentMethod === 'MercadoPago' && styles.selectedPaymentText
                                        ]}
                                    >
                                        MercadoPago
                                    </Text>
                                </TouchableOpacity>
                                
                                <TouchableOpacity
                                    style={[
                                        styles.paymentOption,
                                        paymentMethod === 'Efectivo' && styles.selectedPayment
                                    ]}
                                    onPress={() => setPaymentMethod('Efectivo')}
                                >
                                    <Text
                                        style={[
                                            styles.paymentText,
                                            paymentMethod === 'Efectivo' && styles.selectedPaymentText
                                        ]}
                                    >
                                        Efectivo
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>

                    <View style={styles.modalField}>
                        <View style={styles.fieldIcon}>
                            <Ionicons name="document-text" size={20} color="#6A0DAD" />
                        </View>
                        <View style={styles.fieldContent}>
                            <Text style={styles.fieldLabel}>Observaciones para el paseador</Text>
                            <TextInput
                                style={[styles.fieldInput, styles.textArea]}
                                value={observations}
                                onChangeText={setObservations}
                                placeholder="Información adicional sobre tu mascota o el paseo..."
                                multiline
                                numberOfLines={3}
                            />
                        </View>
                    </View>

                    <View style={styles.priceContainer}>
                        <View style={styles.priceBreakdown}>
                            <Text style={styles.priceBreakdownText}>Precio base: $400</Text>
                            <Text style={styles.priceBreakdownText}>Distancia ({distance.toFixed(1)} km): ${(distance * 200).toFixed(0)}</Text>
                        </View>
                        <View style={styles.priceTotal}>
                            <Text style={styles.priceLabel}>Total estimado:</Text>
                            <Text style={styles.priceValue}>${calculatePrice()}</Text>
                        </View>
                    </View>

                    <TouchableOpacity style={[styles.confirmButton, { marginBottom: 45 }]} onPress={() => router.push('./WalkInProgress')}>
                        <Text style={styles.confirmButtonText}>Solicitar paseador</Text>
                    </TouchableOpacity>
                </BottomSheetScrollView>


            </BottomSheet>

        </SafeAreaView >
    );
};

export default TraceRoute;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        fontFamily: 'Poppins',
    },
    mapContainer: {
        flex: 1,
        position: 'relative',
    },
    mapPlaceholder: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 40,
    },
    buttonContainer: {
        position: 'absolute',
        bottom: 120,
        right: 15,
        gap: 12,
        alignItems: 'flex-end',
    },
    buttonWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    buttonAction: {
        backgroundColor: '#F8F6FC',
        borderColor: '#6A0DAD',
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
    },
    activeButton: {
        backgroundColor: '#6A0DAD',
    },
    shadow: {
        shadowColor: '#6A0DAD',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 3,
    },
   
    confirmButton: {
        backgroundColor: '#6A0DAD',
        paddingVertical: 16,
        borderRadius: 50,
        alignItems: 'center',
    },
    confirmButtonText: {
        color: '#fff',
        fontSize: 16,
    },
   
    sheetBackground: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
    },
    dragBar: {
        backgroundColor: '#D1D5DB',
        width: 40,
        height: 5,
        alignSelf: 'center',
        borderRadius: 3,
        marginTop: 8,
    },
    modalContainer: {
        backgroundColor: '#FAF8FC',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingHorizontal: 20,
        paddingBottom: 40,
        maxHeight: '90%',
        width: '100%',
    },
    modalContent: {
        paddingVertical: 20,
        paddingHorizontal: 20,
    },
    routeInfo: {
        alignItems: 'center',
        paddingBottom: 12,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderColor: '#eee',
    },

    modalField: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 25,
    },
    fieldIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#F3E8FF',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 15,
    },
    fieldContent: {
        flex: 1,
    },
    fieldLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#6B7280',
        marginBottom: 8,
    },
    fieldValue: {
        fontSize: 16,
        color: '#1A1A1A',
        fontWeight: '500',
    },
    fieldInput: {
        fontSize: 16,
        color: '#1A1A1A',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
        paddingVertical: 8,
    },
    textArea: {
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 8,
        padding: 12,
        height: 80,
        textAlignVertical: 'top',
    },
    editAddressButton: {
        marginTop: 5,
    },
    editAddressText: {
        fontSize: 14,
        color: '#6A0DAD',
        fontWeight: '600',
    },
    errorText: {
        color: 'red',
        fontSize: 12,
        marginTop: 4,
    },
    paymentOptions: {
        flexDirection: 'row',
        marginVertical: 10,
        gap: 10,
    },
    paymentOption: {
        flex: 1,
        backgroundColor: '#F0F0F0',
        borderWidth: 2,
        borderColor: '#E5E7EB',
        padding: 10,
        borderRadius: 10,
        alignItems: 'center',
    },
    selectedPayment: {
        borderColor: '#6A0DAD',
        backgroundColor: '#F3E8FF',
    },
    paymentText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#6B7280',
    },
    selectedPaymentText: {
        color: '#6A0DAD',
    },
    priceContainer: {
        backgroundColor: '#F3E8FF',
        borderRadius: 12,
        padding: 20,
        marginTop: 10,
        marginBottom: 20,
    },
    priceBreakdown: {
        marginBottom: 10,
    },
    priceBreakdownText: {
        fontSize: 14,
        color: '#6B7280',
        marginBottom: 2,
    },
    priceTotal: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
        paddingTop: 10,
    },
    priceLabel: {
        fontSize: 16,
        fontWeight: '600',
        color: '#6A0DAD',
    },
    priceValue: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#6A0DAD',
    },


    routeInfoPanel: {
        backgroundColor: '#FAF8FC',
        padding: 20,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        position: 'absolute',
        bottom: 0,
        width: '100%',
        elevation: 10,
        shadowColor: '#6A0DAD',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        alignItems: 'center',
    },
    routeDistance: {
        fontSize: 16,
        color: '#6A0DAD',
        fontWeight: 'bold',
    },
    routeTime: {
        fontSize: 16,
        color: '#6B7280',
    },

});