import React, { useState, useCallback, useEffect } from 'react';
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

import Feather from '@expo/vector-icons/Feather';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { TextInput } from 'react-native-gesture-handler';

const ConfirmLocation = () => {
  const router = useRouter();
  const rawAddress = useLocalSearchParams().selectedAddress;
  const [address, setAddress] = useState(
    Array.isArray(rawAddress) ? rawAddress[0] : rawAddress || ''
  );


  useEffect(() => {
    if (rawAddress) {
      const newAddress = Array.isArray(rawAddress) ? rawAddress[0] : rawAddress;
      if (newAddress !== address) {
        setAddress(newAddress);
      }
    }
  }, [rawAddress]);




  return (
    <View style={styles.container}>
      <View style={styles.mapPlaceholder}>{/*mapita */}</View>

      <View style={styles.modalContainer}>
        <Text style={styles.modalTitle}>Confirma tu dirección</Text>
        <TouchableOpacity onPress={() => router.push('./setAddress')} style={styles.setAddress}>
          <Feather name="map-pin" size={20} color="#6A0DAD" style={{ marginLeft: 10 }} />
          <TextInput
            style={styles.input}
            value={address}
            editable={false}
            pointerEvents="none"
          />
        </TouchableOpacity>
        <TouchableOpacity style={styles.confirmButton} onPress={() => router.push('./traceRoute')}>
          <Text style={styles.confirmButtonText}>Confirmar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default ConfirmLocation;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F6FC',
    fontFamily: 'Poppins',
  },
  mapPlaceholder: {
    flex: 1,
    backgroundColor: '#EEE9F5',
  },
  modalContainer: {
    backgroundColor: '#FAF8FC',
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    marginTop: -20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  setAddress: { //flatlist
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 6,
    shadowColor: '#6A0DAD',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
    marginBottom: 15,
  },
  input: {
    fontSize: 16,
    color: '#000',
  },
  confirmButton: {
    backgroundColor: '#6A0DAD',
    paddingVertical: 16,
    borderRadius: 50,
    alignItems: 'center',
  },
  confirmButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },

});