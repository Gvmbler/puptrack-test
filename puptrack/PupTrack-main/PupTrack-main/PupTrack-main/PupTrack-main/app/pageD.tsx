import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const PageD = () => {
    return (
        <View style={styles.container}>
            <Text>Esta es la página D</Text>
        </View>
    );
};

export default PageD;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});