import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const PageB = () => {
    return (
        <View style={styles.container}>
            <Text>Esta es la página B</Text>
        </View>
    );
};

export default PageB;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});