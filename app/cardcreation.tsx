import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import PetCard from './components/PetCard';
import { apiClient } from '../src/Utils/apiClient';

const colors = [
  '#F8B3B3', '#F8D1B3', '#F8F1B3', '#B3F8C5',
  '#B3D9F8', '#B3B8F8', '#E1B3F8', '#F8B3E6',
  '#E57373', '#F8A73D', '#F8E73D', '#4CAF50',
  '#3F51B5', '#9C27B0'
];

const CardCreation = () => {
  const params = useLocalSearchParams();
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);

  const calculateAge = (birthday: string): string => {
    const [day, month, year] = birthday.split('/').map(Number);
    const birthDate = new Date(year, month - 1, day);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return `${age} años`;
  };

  const handleImageSelected = (imageUri: string) => {
    // Convert empty string to undefined for consistency
    setSelectedImage(imageUri === '' ? undefined : imageUri);
  };

  const handleConfirm = async () => {
    if (!selectedColor) {
      Alert.alert('Error', 'Por favor seleccione un color para la tarjeta');
      return;
    }
  
    setLoading(true);
  
    try {
      let uploadedImageUrl: string | undefined = undefined;
  
      // 1. Upload image if one is selected
      if (selectedImage) {
        console.log('Uploading image:', selectedImage);
        
        const formData = new FormData();
        
        const filename = selectedImage.split('/').pop() || 'image.jpg';
        const match = /\.(\w+)$/.exec(filename);
        const ext = match?.[1] || 'jpg';
        const type = `image/${ext}`;
  
        formData.append('image', {
          uri: selectedImage,
          name: filename,
          type,
        } as any);
  
        // Get auth token for upload
        const token = await apiClient.getAuthToken();
        
        const uploadUrl = `http://${process.env.EXPO_PUBLIC_API_SERVER_IP || '192.168.1.44'}:3000/api/upload`;
        console.log('Upload URL:', uploadUrl);
        
        const response = await fetch(uploadUrl, {
          method: 'POST',
          body: formData,
          headers: {
            'Authorization': `Bearer ${token}`,
            // Don't set Content-Type for FormData, let the browser set it
          },
        });
  
        const responseText = await response.text();
        console.log('Upload response:', responseText);
        
        let json;
        try {
          json = JSON.parse(responseText);
        } catch (parseError) {
          console.error('Failed to parse response as JSON:', responseText);
          throw new Error('Server returned invalid response');
        }
        
        if (!response.ok || !json.url) {
          throw new Error(json.error || 'Error al subir imagen');
        }
        
        uploadedImageUrl = json.url;
        console.log('Image uploaded successfully to:', uploadedImageUrl);
      }
  
      // 2. Create pet with URL
      const petData = {
        name: params.name,
        gender: params.sexo,
        birthday: params.birthday,
        breed: params.breed,
        conditions: params.conditions ? String(params.conditions).split(' ') : [],
        contacts: params.contacts ? String(params.contacts).split('/') : [],
        cardColor: selectedColor,
        image: uploadedImageUrl, // Can be undefined
      };
  
      console.log('Creating pet with data:', petData);
      
      const response2 = await apiClient.createPet(petData);
  
      if (response2.success) {
        Alert.alert(
          'Éxito',
          'La tarjeta ha sido creada y guardada exitosamente',
          [
            {
              text: 'OK',
              onPress: () => {
                router.push('/tabs/homepage');
              },
            },
          ]
        );
      } else {
        Alert.alert('Error', response2.error || 'Hubo un error al guardar los datos.');
      }
    } catch (error: any) {
      console.error('Error:', error);
      Alert.alert('Error', error.message || 'Hubo un error al guardar los datos o subir la imagen.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.successText}>El hocico ha sido registrado exitosamente</Text>

      <PetCard
        name={params.name as string}
        selectedColor={selectedColor ?? '#000'}
        gender={params.sexo as string}
        age={calculateAge(params.birthday as string)}
        breed={params.breed as string}
        conditions={params.conditions ? String(params.conditions).split(' ') : []}
        phones={params.contacts ? String(params.contacts).split('/') : []}
        image={selectedImage}
        onImageSelected={handleImageSelected}
        isCreationMode={true}
      />

      <Text style={styles.chooseColorText}>Elegir color</Text>

      <View style={styles.colorGrid}>
        {colors.map((color, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.colorBox,
              { backgroundColor: color },
              selectedColor === color && styles.colorBoxSelected
            ]}
            onPress={() => setSelectedColor(color)}
            disabled={loading}
          />
        ))}
      </View>

      <TouchableOpacity 
        style={[styles.confirmButton, loading && styles.confirmButtonDisabled]}
        onPress={handleConfirm}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#8136D4" />
        ) : (
          <Text style={styles.confirmButtonText}>Confirmar</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#FAF8FC',
    flexGrow: 1,
    alignItems: 'center',
  },
  successText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  chooseColorText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    alignSelf: 'flex-start',
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginBottom: 20,
  },
  colorBox: {
    width: 30,
    height: 30,
    borderRadius: 4,
    margin: 5,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  colorBoxSelected: {
    borderColor: '#000',
    borderWidth: 2,
  },
  confirmButton: {
    borderWidth: 1,
    borderColor: '#8136D4',
    borderRadius: 25,
    paddingVertical: 10,
    paddingHorizontal: 40,
    backgroundColor: '#FFF',
    minHeight: 45,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmButtonDisabled: {
    opacity: 0.6,
  },
  confirmButtonText: {
    fontSize: 16,
    color: '#8136D4',
    fontWeight: 'bold',
  },
});

export default CardCreation;