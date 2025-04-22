import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import DashboardNavigation from './dashboard';

const PageA = () => {
    return (
        <View style={styles.container}>
            <Text>Esta es la página A</Text>
            <DashboardNavigation></DashboardNavigation>
        </View>

    );
};

export default PageA;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});