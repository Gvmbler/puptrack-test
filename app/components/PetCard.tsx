import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Alert,
} from 'react-native';
import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

export interface PetCardProps {
  selectedColor: string;
  name: string;
  gender: string;
  age: string;
  breed: string;
  conditions: string[];
  phones: string[];
  image?: string;
  onImageSelected?: (imageUri: string) => void;
  isCreationMode?: boolean;
}

const defaultPetImage = 'https://images.pexels.com/photos/2607544/pexels-photo-2607544.jpeg';

const PetCard: React.FC<PetCardProps> = ({
  selectedColor,
  name,
  gender,
  age,
  breed,
  conditions,
  phones,
  image,
  onImageSelected,
  isCreationMode = false,
}) => {
  const [petImage, setPetImage] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [tempImage, setTempImage] = useState<string | null>(null);

  // Initialize pet image when component mounts or image prop changes
  useEffect(() => {
    if (image) {
      setPetImage(image);
    } else if (!isCreationMode) {
      // In view mode, use default image if no image is provided
      setPetImage(defaultPetImage);
    } else {
      // In creation mode, start with no image
      setPetImage(null);
    }
  }, [image, isCreationMode]);

  const openImagePickerAsync = useCallback(async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permiso denegado', 'Se necesita permiso para acceder a la galería.');
      return;
    }
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
      if (!result.canceled && result.assets?.length) {
        setTempImage(result.assets[0].uri);
      }
    } catch (error) {
      console.log('Error al seleccionar imagen:', error);
    }
  }, []);

  const confirmImage = useCallback(() => {
    if (tempImage) {
      setPetImage(tempImage);
      setTempImage(null);
      setModalVisible(false);
      
      // Notify parent component about image selection
      if (onImageSelected) {
        onImageSelected(tempImage);
      }
    }
  }, [tempImage, onImageSelected]);

  const deleteImage = useCallback(() => {
    setPetImage(null);
    setTempImage(null);
    setModalVisible(false);
    
    // Notify parent component about image deletion
    if (onImageSelected) {
      onImageSelected('');
    }
  }, [onImageSelected]);

  const handleImagePress = () => {
    // Only allow image changes in creation mode
    if (isCreationMode) {
      setModalVisible(true);
    }
    // In view mode, do nothing - image is locked
  };

  const getImageSource = () => {
    if (petImage) {
      // Check if it's a base64 image from database
      if (petImage.startsWith('data:image/')) {
        return { uri: petImage };
      }
      // Check if it's a file URI from image picker
      if (petImage.startsWith('file://') || petImage.startsWith('content://')) {
        return { uri: petImage };
      }
      // Check if it's a regular URL
      if (petImage.startsWith('http://') || petImage.startsWith('https://')) {
        return { uri: petImage };
      }
      // Fallback to treating it as a URI
      return { uri: petImage };
    }
    return null;
  };

  const renderImageContent = () => {
    const imageSource = getImageSource();
    
    if (imageSource) {
      return (
        <Image 
          source={imageSource} 
          style={styles.photoCircle} 
          resizeMode="cover"
          onError={(error) => {
            console.log('Image load error:', error);
            // Fallback to default image on error
            if (isCreationMode) {
              setPetImage(null);
            } else {
              setPetImage(defaultPetImage);
            }
          }}
        />
      );
    }
    
    // Show add image placeholder only in creation mode
    if (isCreationMode) {
      return (
        <>
          <MaterialIcons name="camera-alt" size={32} color="#000" />
          <Text style={styles.addText}>Agregar</Text>
        </>
      );
    }
    
    // In view mode without image, show default
    return (
      <Image 
        source={{ uri: defaultPetImage }} 
        style={styles.photoCircle} 
        resizeMode="cover" 
      />
    );
  };

  return (
    <View style={[styles.card, { borderColor: selectedColor }]}>      
      <View style={styles.imageContainer}>
        <TouchableOpacity
          style={[
            styles.photoCircle, 
            { borderColor: selectedColor },
            !isCreationMode && styles.lockedPhotoCircle
          ]}
          onPress={handleImagePress}
          activeOpacity={isCreationMode ? 0.8 : 1}
        >
          {renderImageContent()}
          {!isCreationMode && (
            <View style={styles.lockOverlay}>
              <MaterialIcons name="lock" size={16} color="rgba(255,255,255,0.8)" />
            </View>
          )}
        </TouchableOpacity>
        <Text style={[styles.nameText]}>{name}</Text>
      </View>

      <View style={styles.infoSection}>
        <View style={styles.infoRow}>
          <MaterialCommunityIcons name="gender-male" size={16} />
          <Text style={styles.infoText}>{gender}</Text>
        </View>
        <View style={styles.infoRow}>
          <MaterialCommunityIcons name="calendar" size={16} />
          <Text style={styles.infoText}>{age}</Text>
        </View>
        <View style={styles.infoRow}>
          <MaterialCommunityIcons name="dog" size={16} />
          <Text style={styles.infoText}>{breed}</Text>
        </View>
        <View style={styles.infoRow}>
          <MaterialCommunityIcons name="stethoscope" size={16} />
          <Text style={styles.infoText}>{conditions.length > 0 ? conditions.join(', ') : 'Ninguna'}</Text>
        </View>
        <View style={styles.infoRow}>
          <MaterialIcons name="phone" size={16} />
          <Text style={styles.infoText}>{phones.length > 0 ? phones.join(' / ') : 'No especificado'}</Text>
        </View>
      </View>

      {/* Modal only shows in creation mode */}
      {isCreationMode && (
        <Modal
          visible={modalVisible}
          transparent
          animationType="slide"
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.modalBackground}>
            <View style={styles.modalContainer}>
              <Text style={styles.modalTitle}>Foto de la mascota</Text>
              {tempImage ? (
                <View style={styles.previewContainer}>
                  <Image
                    source={{ uri: tempImage }}
                    style={styles.previewCircle}
                  />
                  <View style={styles.buttonRow}>
                    <TouchableOpacity
                      style={[styles.actionButton, styles.confirmButton]}
                      onPress={confirmImage}
                    >
                      <Text style={styles.confirmText}>Confirmar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.actionButton, styles.cancelButton]}
                      onPress={() => setTempImage(null)}
                    >
                      <Text style={styles.cancelText}>Cancelar</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <>                
                  <TouchableOpacity
                    style={styles.optionButton}
                    onPress={openImagePickerAsync}
                  >
                    <Text style={styles.option}>Subir foto</Text>
                  </TouchableOpacity>
                  {petImage && (
                    <TouchableOpacity
                      style={styles.optionButton}
                      onPress={deleteImage}
                    >
                      <Text style={[styles.option, { color: 'red' }]}>Suprimir foto actual</Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    style={styles.optionButton}
                    onPress={() => setModalVisible(false)}
                  >
                    <Text style={styles.option}>Cancelar</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    height: 200,
    width: 310,
    backgroundColor: '#fff',
    borderRadius: 45,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 0,
    marginRight: 10,
    marginTop: 40,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  imageContainer: {
    alignItems: 'center',
    marginLeft: 16,
    marginRight: 16,
  },
  photoCircle: {
    width: 80,
    height: 80,
    borderRadius: 50,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  lockedPhotoCircle: {
    opacity: 0.9,
  },
  lockOverlay: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 10,
    padding: 2,
  },
  nameText: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 8,
    textAlign: 'center',
  },
  addText: {
    fontSize: 12,
    marginTop: 4,
  },
  infoSection: {
    flex: 1,
    justifyContent: 'center',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  infoText: {
    marginLeft: 6,
    fontSize: 14,
    flexShrink: 1,
    flexWrap: 'wrap',
  },
  modalBackground: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  modalContainer: {
    backgroundColor: 'white',
    marginHorizontal: 20,
    borderRadius: 15,
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  optionButton: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  option: {
    fontSize: 16,
    textAlign: 'center',
  },
  previewContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  previewCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderColor: '#000',
    borderWidth: 2,
    marginBottom: 15,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 20,
  },
  actionButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    minWidth: 120,
    alignItems: 'center',
  },
  confirmButton: {
    backgroundColor: '#6A0DAD',
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  confirmText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  cancelText: {
    color: '#333',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default PetCard;