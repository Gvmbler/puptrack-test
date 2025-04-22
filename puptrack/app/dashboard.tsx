import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Href, RelativePathString, useRouter } from 'expo-router';


const DashboardNavigation = () => {
    const router = useRouter();

    const handleNavigation = (page: RelativePathString) => {
        router.push(page);
    };

    return (
        <View style={styles.bottomNav}>
            <TouchableOpacity style={styles.navItem} onPress={() => handleNavigation('../pageA')}>
                <Text style={styles.navIcon}>A</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.navItem} onPress={() => handleNavigation('../pageB')}>
                <Text style={styles.navIcon}>B</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.navItem} onPress={() => handleNavigation('../pageC')}>
                <Text style={styles.navIcon}>C</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.navItem} onPress={() => handleNavigation('../pageD')}>
                <Text style={styles.navIcon}>D</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.navItem} onPress={() => handleNavigation('../pageE')}>
                <Text style={styles.navIcon}>E</Text>
            </TouchableOpacity>
        </View>
    );
};

export default DashboardNavigation;

const styles = StyleSheet.create({
    bottomNav: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: '#ddd',
        paddingVertical: 10,
        backgroundColor: '#F9F9FF',
    },
    navItem: {
        alignItems: 'center',
        justifyContent: 'center',
        padding: 10,
    },
    navIcon: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#000',
    },
});