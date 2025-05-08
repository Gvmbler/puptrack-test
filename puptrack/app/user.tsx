import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import NavBar from './Navbar';

const user = () => {
    return (
        <View style={styles.container}>
            <Text>Esta es la página D</Text>
            <NavBar/>
        </View>
    );
};

export default user;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});