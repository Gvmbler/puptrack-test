import React, { useState, useRef } from 'react';
import { View, Text, Image, ScrollView, FlatList, TouchableOpacity, Switch, StyleSheet } from 'react-native';
import DashboardNavigation from './Navbar';
import { Ionicons, FontAwesome } from '@expo/vector-icons';
import NavBar from './Navbar';
import { useRouter } from 'expo-router';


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
    },
    {
        id: '2',
        name: 'Toby',
        gender: 'Macho',
        age: '5 años',
        breed: 'Border Collie',
        conditions: ['Ninguna'],
        phones: ['11 1234 5678'],
        image: 'https://placedog.net/300/300?id=2',
        color: '#d1a3ff'
    }
];





export default function HomeScreen() {
    const router = useRouter();
    const [isEnabled, setIsEnabled] = useState(true);
    const [currentIndex, setCurrentIndex] = useState(0);
    const toggleSwitch = () => setIsEnabled(previousState => !previousState);

    const onViewableItemsChanged = useRef(({ viewableItems }) => {
        if (viewableItems.length > 0) {
            setCurrentIndex(viewableItems[0].index);
        }
    }).current;

    return (
        <View style={styles.container}>
            <Text style={styles.greeting}>Hola, Luca</Text>

            <FlatList
                data={pets}
                keyExtractor={(item) => item.id}
                horizontal
                showsHorizontalScrollIndicator={false}
                pagingEnabled
                onViewableItemsChanged={onViewableItemsChanged}
                viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
                style={styles.petList}
                renderItem={({ item }) => (
                    <View style={[styles.petCard, { borderColor: item.color }]}>
                        <View style={styles.leftSection}>
                            <View style={[styles.imageContainer, { borderColor: item.color }]}>
                                <Image source={{ uri: item.image }} style={styles.petImage} />
                            </View>
                            <Text style={styles.petName}>{item.name}</Text>
                        </View>

                        <View style={styles.petInfo}>
                            <Text style={styles.iconText}>♂ {item.gender}</Text>
                            <Text style={styles.iconText}>🎂 {item.age}</Text>
                            <Text style={styles.iconText}>🐾 {item.breed}</Text>
                            <Text style={styles.iconText}>🩺 {item.conditions.join(', ')}</Text>
                            <Text style={styles.iconText}>📞 {item.phones.join(' / ')}</Text>
                        </View>
                    </View>
                )}
            />

            <View style={{ flexDirection: 'row', justifyContent: 'center', marginVertical: -30 }}>
                {pets.map((_, index) => (
                    <View
                        key={index}
                        style={{
                            width: 8,
                            height: 8,
                            borderRadius: 4,
                            backgroundColor: index === currentIndex ? '#a259ff' : '#d3c1e5',
                            marginHorizontal: 4
                        }}
                    />
                ))}
            </View>

            <TouchableOpacity style={styles.addButton} onPress={() => router.push('/petregister')}>
                <Text style={styles.addButtonText} >＋ Nueva mascota</Text>
            </TouchableOpacity>

            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Paseos de la semana</Text>
                <Switch value={isEnabled} onValueChange={toggleSwitch} thumbColor={'#a259ff'} />
            </View>

            <View style={styles.walkCard}>
                <Text style={styles.walkDate}>02 Mié</Text>
                <View>
                    <Text style={styles.walkerName}>Jorge Rivera</Text>
                    <Text style={styles.walkTime}>(14:30 - 15:40)</Text>
                </View>
                <Text style={styles.walkPrice}>$2550</Text>
            </View>

            <NavBar />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 50,
        backgroundColor: '#f9f7ff',
        paddingHorizontal: 20
    },
    greeting: {
        fontSize: 32,
        marginTop: 30,
        fontWeight: 'bold',
        marginBottom: 20,
        alignSelf: 'center'
    },
    petList: {
        height: 220
    },
    petCard: {
        height: 200,
        width: 310,
        backgroundColor: '#fff',
        borderRadius: 45,
        padding: 0,
        marginRight: 10,
        marginTop: 40,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 3,
    },
    leftSection: {
        alignItems: 'center',
        marginRight: 15,
        width: 100
    },
    imageContainer: {
        width: 81,
        height: 80,
        borderRadius: 40,
        borderWidth: 2,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden'
    },
    petImage: {
        width: 80,
        height: 80,
        borderRadius: 50,
        marginBottom: 5
    },
    petInfo: {
        flex: 1,
        flexDirection: 'column',
        justifyContent: 'center'
    },
    iconText: {
        fontSize: 13,
        marginBottom: 15,
        marginLeft: 15,
    },
    petName: {
        fontWeight: 'bold',
        fontSize: 14,
        textAlign: 'center'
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
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold'
    },
    walkCard: {
        backgroundColor: '#fff',
        borderRadius: 10,
        padding: 15,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#d1a3ff'
    },
    walkDate: {
        fontWeight: 'bold'
    },
    walkerName: {
        fontWeight: 'bold'
    },
    walkTime: {
        fontSize: 12,
        color: 'gray'
    },
    walkPrice: {
        fontWeight: 'bold'
    },
    navBar: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        height: 60,
        borderTopWidth: 1,
        borderColor: '#ddd',
        marginTop: 20
    },
    navHomeIcon: {
        backgroundColor: '#f1e4ff',
        padding: 10,
        borderRadius: 30
    }
});
