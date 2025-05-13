import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useRouter, usePathname } from 'expo-router';

import { FontAwesome5 } from '@expo/vector-icons';

const icons = [
    { name: 'fingerprint', key: 'scan', route: '/scan', lib: 'FontAwesome5' }, //No encontré una que venga con esto, busca una si queres pri.
    { name: 'map-marker', key: 'map', route: '/map', lib: 'FontAwesome' },
    { name: 'home', key: 'home', route: '/homepage', lib: 'FontAwesome' },
    { name: 'paw', key: 'walks', route: '/walks', lib: 'FontAwesome' },
    { name: 'user', key: 'user', route: '/user', lib: 'FontAwesome' },
];

const NavBar = () => {
    const router = useRouter();
    const pathname = usePathname();

    const handlePress = (icon) => {
        router.push(icon.route);
    };

    return (
        <View style={styles.navBarContainer}>
            <View style={styles.navBar}>
                {icons.map((icon, index) => {
                    const isActive = pathname === icon.route;

                    return (
                        <TouchableOpacity
                            key={icon.key}
                            onPress={() => handlePress(icon)}
                            style={[
                                styles.iconWrapper,
                                isActive && styles.activeIconWrapper,
                                index === 2 && styles.centerSpacing,
                            ]}
                        >
                            <View style={[isActive ? styles.floatingIcon : styles.normalIcon]}>
                                <FontAwesome
                                    name={icon.name}
                                    size={28}
                                    color={isActive ? '#a259ff' : 'gray'}
                                />
                            </View>
                        </TouchableOpacity>
                    );
                })}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    navBarContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        alignItems: 'center',
    },
    navBar: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        width: '90%',
        height: 60,
        backgroundColor: 'white',
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 10,
    },
    iconWrapper: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    activeIconWrapper: {
        top: -20,
    },
    normalIcon: {
        width: 50,
        height: 50,
        alignItems: 'center',
        justifyContent: 'center',
    },
    floatingIcon: {
        width: 60,
        height: 60,
        backgroundColor: '#f1e4ff',
        borderRadius: 30,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOpacity: 0.2,
        shadowRadius: 5,
        elevation: 8,
    },
    centerSpacing: {
        marginHorizontal: 15,
    },
});

export default NavBar;