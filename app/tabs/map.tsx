import React, { useState, useCallback } from 'react';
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
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    withTiming,
} from 'react-native-reanimated';


const map = () => {
    const router = useRouter();

    // States to control label visibility
    const showLostLabel = useSharedValue(0);
    const showSightedLabel = useSharedValue(0);


    const lostLabelStyle = useAnimatedStyle(() => ({
        opacity: withTiming(showLostLabel.value, { duration: 200 }),
        transform: [{ translateY: withTiming(showLostLabel.value ? 0 : 10) }],
    }));

    const sightedLabelStyle = useAnimatedStyle(() => ({
        opacity: withTiming(showSightedLabel.value, { duration: 200 }),
        transform: [{ translateY: withTiming(showSightedLabel.value ? 0 : 10) }],
    }));

    const handlePressIn = (type: 'lost' | 'sighted') => {
        if (type === 'lost') showLostLabel.value = 1;
        if (type === 'sighted') showSightedLabel.value = 1;
    };

    const handlePressOut = (type: 'lost' | 'sighted') => {
        if (type === 'lost') {
            showLostLabel.value = 0;
            router.push('../ReportMissingPet');
        }
        if (type === 'sighted') {
            showSightedLabel.value = 0;
            router.push('../Report');
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.buttonContainer}>

                <View style={styles.buttonWrapper}>
                    <Animated.View style={[styles.label, lostLabelStyle]}>
                        <Text style={styles.labelText}>Perdí mi mascota</Text>
                    </Animated.View>
                    <TouchableOpacity
                        style={[styles.buttonAction, { backgroundColor: '#FFD700' }]}
                        onPressIn={() => handlePressIn('lost')}
                        onPressOut={() => handlePressOut('lost')}
                    >
                        <Ionicons name="alert-circle" size={36} color="#6A0DAD" />
                    </TouchableOpacity>
                </View>

                <View style={styles.buttonWrapper}>
                    <Animated.View style={[styles.label, sightedLabelStyle]}>
                        <Text style={styles.labelText}>Vi una mascota</Text>
                    </Animated.View>
                    <TouchableOpacity
                        style={[styles.buttonAction, { backgroundColor: '#6A0DAD' }]}
                        onPressIn={() => handlePressIn('sighted')}
                        onPressOut={() => handlePressOut('sighted')}
                    >
                        <Ionicons name="eye" size={36} color="#FFD700" />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

export default map;

const styles = StyleSheet.create({

    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonContainer: {
        position: 'absolute',
        bottom: 100,
        right: 15,
        gap: 5,
        alignItems: 'flex-end',

    },
    buttonWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    buttonAction: {
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#6A0DAD', //000
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 3,
    },
    label: {
        marginRight: 6,
        paddingHorizontal: 8,
        paddingVertical: 4,
        backgroundColor: '#000',
        borderRadius: 6,
    },
    labelText: {
        color: '#fff',
        fontSize: 12,
    },
});