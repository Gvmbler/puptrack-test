import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const PageE = () => {
    return (
        <View style={styles.container}>
            <Text>Esta es la página E</Text>
        </View>
    );
};

export default PageE;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});