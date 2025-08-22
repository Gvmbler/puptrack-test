import React, { useState, useRef, useEffect } from 'react';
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
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { apiClient } from '../src/Utils/apiClient';
import { useAuth } from '../contexts/AuthContext';

const { width } = Dimensions.get('window');

interface Pet {
  id: string;
  name: string;
  gender: string;
  age: string;
  breed: string;
  conditions: string[];
  phones: string[];
  image?: string;
  color: string;
}

const SelectableButton = ({ label, color, selected, onPress }) => (
  <TouchableOpacity
    style={[
      styles.selectableButton,
      selected && styles.selectableButtonSelected,
    ]}
    onPress={onPress}
  >
    <View style={[styles.colorDot, { backgroundColor: color }]} />
    <Text style={styles.buttonText}>{label}</Text>
  </TouchableOpacity>
);

const PetSelectionCard = ({ pet, onSelect, isSelected }) => (
  <TouchableOpacity
    style={[styles.petCard, isSelected && styles.selectedPetCard]}
    onPress={() => onSelect(pet)}
  >
    <View style={styles.petCardImageContainer}>
      <Image
        source={{ 
          uri: pet.image || 'https://images.pexels.com/photos/2607544/pexels-photo-2607544.jpeg' 
        }}
        style={styles.petCardImage}
        resizeMode="cover"
      />
      {isSelected && (
        <View style={styles.selectedOverlay}>
          <Ionicons name="checkmark-circle" size={24} color="#8136D4" />
        </View>
      )}
    </View>
    <View style={styles.petCardInfo}>
      <Text style={styles.petCardName}>{pet.name}</Text>
      <Text style={styles.petCardDetails}>{pet.breed} • {pet.gender}</Text>
      <Text style={styles.petCardAge}>{pet.age}</Text>
    </View>
  </TouchableOpacity>
);

const ReportMissingPet = () => {
  const router = useRouter();
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState<'selection' | 'report'>('selection');
  const [userPets, setUserPets] = useState<Pet[]>([]);
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
  const [loadingPets, setLoadingPets] = useState(true);
  
  // Report form states
  const [tipo, setTipo] = useState<'Perro' | 'Gato' | null>(null);
  const [date, setDate] = useState<Date>(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isDateSelected, setIsDateSelected] = useState(false);
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [mediaFiles, setMediaFiles] = useState<any[]>([]);
  const [isPetOwner, setIsPetOwner] = useState(true); // Default to true for missing pet reports

  const calculateAge = (birthday: string): string => {
    if (!birthday) return 'N/A';
    
    try {
      const [day, month, year] = birthday.split('/').map(Number);
      const birthDate = new Date(year, month - 1, day);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      return `${age} años`;
    } catch (error) {
      return 'N/A';
    }
  };

  const fetchUserPets = async () => {
    setLoadingPets(true);
    try {
      const response = await apiClient.getUserPets();
      
      if (response.success && response.data?.pets) {
        const formattedPets: Pet[] = response.data.pets.map((pet: any) => ({
          id: pet.id.toString(),
          name: pet.name,
          gender: pet.gender,
          age: calculateAge(pet.birthday),
          breed: pet.breed,
          conditions: pet.conditions || [],
          phones: pet.contacts || [],
          image: pet.image,
          color: pet.cardColor || '#a259ff'
        }));
        
        setUserPets(formattedPets);
      } else if (response.error) {
        console.error('Error fetching pets:', response.error);
        Alert.alert('Error', 'No se pudieron cargar tus mascotas');
      }
    } catch (error) {
      console.error('Error fetching pets:', error);
      Alert.alert('Error', 'Hubo un problema al cargar las mascotas');
    } finally {
      setLoadingPets(false);
    }
  };

  useEffect(() => {
    fetchUserPets();
  }, []);

  const handlePetSelection = (pet: Pet) => {
    setSelectedPet(pet);
  };

  const proceedWithSelectedPet = () => {
    if (selectedPet) {
      // Pre-fill form with selected pet data
      setTipo(selectedPet.breed.toLowerCase().includes('gato') ? 'Gato' : 'Perro');
      // Add pet image to media files if available
      if (selectedPet.image) {
        setMediaFiles([{ uri: selectedPet.image, fromPet: true }]);
      }
      // Pre-fill description with pet info
      setDescription(`Mascota perdida: ${selectedPet.name}, ${selectedPet.breed}, ${selectedPet.gender}, ${selectedPet.age}. ${selectedPet.conditions.length > 0 ? `Condiciones médicas: ${selectedPet.conditions.join(', ')}.` : ''}`);
    }
    setCurrentStep('report');
  };

  const proceedWithNewReport = () => {
    setSelectedPet(null);
    setCurrentStep('report');
  };

  const handlerDateChange = (event, selectedDate) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (event.type === 'dismissed') {
      return;
    }
    if (selectedDate) {
      setDate(selectedDate);
      setIsDateSelected(true);
    }
  };

  const capitalizeDayAndMonth = (date: Date) => {
    const formatted = format(date, "EEEE',' dd 'de' MMMM 'del' yyyy", { locale: es });

    return formatted.replace(/\b([a-záéíóúñ]+)\b/gi, (match, word) => {
      const dias = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
      const meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
      if (dias.includes(word) || meses.includes(word)) {
        return word.charAt(0).toUpperCase() + word.slice(1);
      }
      return word;
    });
  };
  const formattedDate = capitalizeDayAndMonth(date);

  const pickImages = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      alert("Se necesita permiso para acceder a la galería.");
      return;
    }

    const remainingSlots = 6 - mediaFiles.length;
    if (remainingSlots <= 0) {
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
      selectionLimit: remainingSlots,
    });

    if (!result.canceled) {
      const selected = result.assets || [];
      const newFiles = selected.slice(0, remainingSlots);
      setMediaFiles((prev) => [...prev, ...newFiles]);
    }
  };

  const handleSubmit = async () => {
    // Validate required fields
    if (!tipo) {
      Alert.alert('Error', 'Por favor selecciona el tipo de mascota');
      return;
    }
    if (!isDateSelected) {
      Alert.alert('Error', 'Por favor selecciona la fecha');
      return;
    }
    if (!location.trim()) {
      Alert.alert('Error', 'Por favor ingresa la ubicación');
      return;
    }
    if (!description.trim()) {
      Alert.alert('Error', 'Por favor ingresa una descripción');
      return;
    }

    // Prepare report data payload
    const reportData = {
      type: 'missing',
      petType: tipo,
      date: format(date, 'yyyy-MM-dd'),
      location: location.trim(),
      description: description.trim(),
      images: mediaFiles.map(file => file.uri),
      status: 'active',
      petId: selectedPet ? parseInt(selectedPet.id) : null,
      isPetOwner: isPetOwner,
    };

    try {
      const response = await apiClient.createMissingPetReport(reportData);
      const reportId = response.data?.reportId;

      if (response.success && reportId) {
        Alert.alert(
          'Reporte enviado',
          'Tu reporte de mascota perdida ha sido publicado exitosamente.',
          [
            {
              text: 'OK',
              onPress: () => router.push(`/report/${reportId}`)
            }
          ]
        );
      } else {
        Alert.alert('Error', response.error || 'Error al enviar el reporte');
      }
    } catch (error) {
      console.error('Error submitting report:', error);
      Alert.alert('Error', 'Hubo un problema al enviar el reporte');
    }
  };

  if (currentStep === 'selection') {
    return (
      <ScrollView style={styles.scrollContainer}>
        <View style={styles.backButtonContainer}>
          <TouchableOpacity onPress={() => router.push('./tabs/user')}>
            <Ionicons name="arrow-back" size={24} color="black" />
          </TouchableOpacity>
        </View>

        <View style={styles.selectionContainer}>
          <Text style={styles.selectionTitle}>Reportar Mascota Perdida</Text>
          <Text style={styles.selectionSubtitle}>
            ¿Qué tipo de reporte quieres hacer?
          </Text>

          {loadingPets ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#8136D4" />
              <Text style={styles.loadingText}>Cargando tus mascotas...</Text>
            </View>
          ) : (
            <>
              {userPets.length > 0 && (
                <View style={styles.sectionContainer}>
                  <Text style={styles.sectionTitle}>Mis Mascotas</Text>
                  <Text style={styles.sectionDescription}>
                    Selecciona una de tus mascotas registradas
                  </Text>
                  
                  <ScrollView 
                    horizontal 
                    showsHorizontalScrollIndicator={false}
                    style={styles.petsScrollView}
                  >
                    {userPets.map((pet) => (
                      <PetSelectionCard
                        key={pet.id}
                        pet={pet}
                        onSelect={handlePetSelection}
                        isSelected={selectedPet?.id === pet.id}
                      />
                    ))}
                  </ScrollView>

                  {selectedPet && (
                    <TouchableOpacity
                      style={styles.proceedButton}
                      onPress={proceedWithSelectedPet}
                    >
                      <Text style={styles.proceedButtonText}>
                        Reportar {selectedPet.name} como perdida
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}

              <View style={styles.dividerContainer}>
                <View style={styles.divider} />
                <Text style={styles.dividerText}>O</Text>
                <View style={styles.divider} />
              </View>

              <View style={styles.sectionContainer}>
                <Text style={styles.sectionTitle}>Nueva Mascota</Text>
                <Text style={styles.sectionDescription}>
                  Reportar una mascota que no está registrada
                </Text>
                
                <TouchableOpacity
                  style={styles.newReportButton}
                  onPress={proceedWithNewReport}
                >
                  <Ionicons name="add-circle-outline" size={24} color="#8136D4" />
                  <Text style={styles.newReportButtonText}>
                    Hacer nuevo reporte
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      </ScrollView>
    );
  }

  // Report form (existing functionality)
  return (
    <ScrollView style={styles.scrollContainer}>
      <View style={styles.backButtonContainer}>
        <TouchableOpacity onPress={() => setCurrentStep('selection')}>
          <Ionicons name="arrow-back" size={24} color="black" />
        </TouchableOpacity>
      </View>

      {selectedPet && (
        <View style={styles.selectedPetBanner}>
          <Image
            source={{ 
              uri: selectedPet.image || 'https://images.pexels.com/photos/2607544/pexels-photo-2607544.jpeg' 
            }}
            style={styles.bannerPetImage}
          />
          <View style={styles.bannerPetInfo}>
            <Text style={styles.bannerPetName}>Reportando: {selectedPet.name}</Text>
            <Text style={styles.bannerPetDetails}>{selectedPet.breed} • {selectedPet.gender}</Text>
          </View>
        </View>
      )}

      <View style={styles.container}>
        <Text style={styles.sectionTitle}>Mascota</Text>
        <View style={styles.row}>
          <SelectableButton
            label="Perro"
            color="#8136D4"
            selected={tipo === 'Perro'}
            onPress={() => setTipo('Perro')}
          />
          <SelectableButton
            label="Gato"
            color="#FFD700"
            selected={tipo === 'Gato'}
            onPress={() => setTipo('Gato')}
          />
        </View>
      </View>

      <View style={styles.container}>
        <Text style={styles.sectionTitle}>Fecha</Text>
        <View style={styles.descriptionContainer}>
          <TouchableOpacity onPress={() => setShowDatePicker(true)}>
            <Text style={{ fontSize: 16, color: isDateSelected ? '#000' : '#6B7280' }}>
              {isDateSelected ? formattedDate : 'Selecciona una fecha'}
            </Text>
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              value={date}
              mode="date"
              display={Platform.OS === "android" ? "default" : "spinner"}
              onChange={handlerDateChange}
              maximumDate={new Date()}
            />
          )}
        </View>
      </View>

      <View style={styles.container}>
        <Text style={styles.sectionTitle}>Ubicación</Text>
        <View style={styles.descriptionContainer}>
          <TextInput
            style={{ fontSize: 16, color: '#000', paddingVertical: 0, height: 22 }}
            value={location}
            onChangeText={setLocation}
            textAlignVertical="top"
            placeholder="Escribe la ubicación..."
          />
        </View>
      </View>

      <View style={styles.container}>
        <Text style={styles.sectionTitle}>Descripción</Text>
        <View style={styles.descriptionContainer}>
          <TextInput
            style={styles.descriptionInput}
            value={description}
            onChangeText={(text) => {
              if (text.length <= 2200) {
                setDescription(text);
              }
            }}
            multiline
            textAlignVertical="top"
            placeholder="Escribe una descripción detallada..."
            scrollEnabled
          />
          <Text style={styles.charCount}>
            {description.length} / 2200
          </Text>
        </View>
      </View>

      <View style={styles.container}>
        <Text style={styles.sectionTitle}>Imágenes</Text>
        <Text style={styles.imageCountText}>
          {mediaFiles.length} / 6 imágenes
        </Text>

        <View style={styles.imagesContainer}>
          {mediaFiles.map((file, index) => (
            <View key={index} style={styles.imageWrapper}>
              <Image source={{ uri: file.uri }} style={styles.images} />
              <TouchableOpacity 
                style={styles.removeIcon}
                onPress={() =>
                  setMediaFiles((prev) => prev.filter((_, i) => i !== index))
                }
              >
                <Ionicons name="close" size={14} color="black" />
              </TouchableOpacity>
              {file.fromPet && (
                <View style={styles.petImageBadge}>
                  <Text style={styles.petImageBadgeText}>Mascota</Text>
                </View>
              )}
            </View>
          ))}

          {mediaFiles.length < 6 && (
            <TouchableOpacity style={styles.addImageBox} onPress={pickImages}>
              <Ionicons name="add" size={30} color="#6A0DAD" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.container}>
        <TouchableOpacity style={styles.addButton} onPress={handleSubmit}>
          <Text style={styles.addButtonText}>Publicar Reporte</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    paddingBottom: 80,
    backgroundColor: '#FAF8FC',
    paddingTop: 25,
  },
  backButtonContainer: {
    paddingLeft: 15,
    paddingTop: 10,
    alignSelf: 'flex-start',
  },
  
  // Selection screen styles
  selectionContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  selectionTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
  },
  selectionSubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
    fontSize: 16,
  },
  sectionContainer: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
  },
  petsScrollView: {
    marginBottom: 20,
  },
  petCard: {
    width: 140,
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 12,
    marginRight: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedPetCard: {
    borderColor: '#8136D4',
    backgroundColor: '#f8f4ff',
  },
  petCardImageContainer: {
    position: 'relative',
    alignItems: 'center',
    marginBottom: 8,
  },
  petCardImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  selectedOverlay: {
    position: 'absolute',
    top: -5,
    right: 15,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 2,
  },
  petCardInfo: {
    alignItems: 'center',
  },
  petCardName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  petCardDetails: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  petCardAge: {
    fontSize: 12,
    color: '#8136D4',
    fontWeight: '500',
  },
  proceedButton: {
    backgroundColor: '#8136D4',
    borderRadius: 25,
    paddingVertical: 15,
    paddingHorizontal: 20,
    alignItems: 'center',
    marginTop: 10,
  },
  proceedButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: '#ddd',
  },
  dividerText: {
    marginHorizontal: 15,
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  newReportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#8136D4',
    borderStyle: 'dashed',
    borderRadius: 15,
    paddingVertical: 20,
    paddingHorizontal: 20,
  },
  newReportButtonText: {
    color: '#8136D4',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },

  // Selected pet banner
  selectedPetBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f4ff',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 15,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#8136D4',
  },
  bannerPetImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 15,
  },
  bannerPetInfo: {
    flex: 1,
  },
  bannerPetName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#8136D4',
    marginBottom: 2,
  },
  bannerPetDetails: {
    fontSize: 14,
    color: '#666',
  },

  // Report form styles (existing)
  container: {
    flex: 1,
    alignItems: "center",
    paddingTop: 10,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "90%",
    marginBottom: 20,
  },
  selectableButton: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#000",
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: "#FFF",
    minWidth: 120,
    justifyContent: "center",
  },
  selectableButtonSelected: {
    backgroundColor: "#EFEFEF",
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "500",
  },
  descriptionContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#6A0DAD',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
    marginBottom: 10,
    maxHeight: 140,
    width: '90%',
  },
  descriptionInput: {
    fontSize: 16,
    color: '#000',
    maxHeight: 200,
    minHeight: 100,
  },
  charCount: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: -8,
    alignSelf: 'flex-end',
  },
  imageCountText: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 6,
    alignSelf: 'flex-end',
    marginRight: 25,
    marginTop: -20,
  },
  imagesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginLeft: 40,
    width: '100%',
    justifyContent: 'flex-start',
  },
  imageWrapper: {
    position: 'relative',
  },
  images: {
    width: (width - 60) / 3,
    height: (width - 60) / 3,
    borderRadius: 8,
  },
  removeIcon: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 2,
    zIndex: 1,
  },
  petImageBadge: {
    position: 'absolute',
    bottom: 2,
    left: 2,
    backgroundColor: '#8136D4',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  petImageBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  addImageBox: {
    width: (width - 60) / 3,
    height: (width - 60) / 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#6A0DAD',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  addButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#6A0DAD',
    paddingVertical: 12,
    marginTop: 20,
    borderRadius: 30,
    alignItems: 'center',
    marginBottom: 70,
    width: '90%',
    alignSelf: 'center',
  },
  addButtonText: {
    fontSize: 16,
    color: '#6A0DAD',
  },
});

export default ReportMissingPet;
