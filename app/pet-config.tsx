import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Modal,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { apiClient } from '../src/Utils/apiClient';
import PetCard from './components/PetCard';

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
  birthday?: string;
  cardColor?: string;
}

const PetConfig = () => {
  const router = useRouter();
  const { user } = useAuth();
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [petToDelete, setPetToDelete] = useState<Pet | null>(null);

  useEffect(() => {
    loadUserPets();
  }, []);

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

  const loadUserPets = async () => {
    setLoading(true);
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
          color: pet.cardColor || '#6A0DAD',
          birthday: pet.birthday,
          cardColor: pet.cardColor,
        }));
        
        setPets(formattedPets);
      } else if (response.error) {
        console.error('Error fetching pets:', response.error);
        Alert.alert('Error', 'No se pudieron cargar las mascotas');
      }
    } catch (error) {
      console.error('Error fetching pets:', error);
      Alert.alert('Error', 'Hubo un problema al cargar las mascotas');
    } finally {
      setLoading(false);
    }
  };

  const handleEditPet = (pet: Pet) => {
    // Navigate to pet creation screen with edit mode
    router.push({
      pathname: '/AddPet',
      params: {
        editMode: 'true',
        petId: pet.id,
        petData: JSON.stringify(pet)
      }
    });
  };

  const handleDeletePet = (pet: Pet) => {
    setPetToDelete(pet);
    setDeleteModalVisible(true);
  };

  const confirmDeletePet = async () => {
    if (!petToDelete) return;

    try {
      const response = await apiClient.deletePet(parseInt(petToDelete.id));
      
      if (response.success) {
        setPets(pets.filter(pet => pet.id !== petToDelete.id));
        Alert.alert('Éxito', 'Mascota eliminada correctamente');
      } else {
        Alert.alert('Error', response.error || 'No se pudo eliminar la mascota');
      }
    } catch (error) {
      console.error('Error deleting pet:', error);
      Alert.alert('Error', 'Hubo un problema al eliminar la mascota');
    } finally {
      setDeleteModalVisible(false);
      setPetToDelete(null);
    }
  };

  const handleAddNewPet = () => {
    router.push('/AddPet');
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#6A0DAD" />
        <Text style={styles.loadingText}>Cargando mascotas...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="black" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Gestionar Mascotas</Text>
        <TouchableOpacity onPress={handleAddNewPet}>
          <Ionicons name="add" size={24} color="#6A0DAD" />
        </TouchableOpacity>
      </View>

      {pets.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="paw" size={80} color="#ccc" />
          <Text style={styles.emptyTitle}>No tienes mascotas registradas</Text>
          <Text style={styles.emptySubtitle}>
            Agrega tu primera mascota para comenzar
          </Text>
          <TouchableOpacity style={styles.addButton} onPress={handleAddNewPet}>
            <Text style={styles.addButtonText}>Agregar Mascota</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
          <View style={styles.petsContainer}>
            <Text style={styles.sectionTitle}>Mis Mascotas ({pets.length})</Text>
            
            {pets.map((pet, index) => (
              <View key={pet.id} style={styles.petContainer}>
                <PetCard
                  selectedColor={pet.color}
                  name={pet.name}
                  gender={pet.gender}
                  age={pet.age}
                  breed={pet.breed}
                  conditions={pet.conditions}
                  phones={pet.phones}
                  image={pet.image}
                  isCreationMode={false}
                />
                
                <View style={styles.petActions}>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => handleEditPet(pet)}
                  >
                    <Ionicons name="pencil" size={20} color="#6A0DAD" />
                    <Text style={styles.actionText}>Editar</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={[styles.actionButton, styles.deleteButton]}
                    onPress={() => handleDeletePet(pet)}
                  >
                    <Ionicons name="trash" size={20} color="#FF6B6B" />
                    <Text style={[styles.actionText, { color: '#FF6B6B' }]}>Eliminar</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
            
            <TouchableOpacity style={styles.addNewButton} onPress={handleAddNewPet}>
              <Ionicons name="add-circle-outline" size={24} color="#6A0DAD" />
              <Text style={styles.addNewButtonText}>Agregar Nueva Mascota</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        visible={deleteModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>¿Eliminar mascota?</Text>
            <Text style={styles.modalMessage}>
              ¿Estás seguro de que quieres eliminar a "{petToDelete?.name}"? 
              Esta acción no se puede deshacer.
            </Text>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelModalButton]}
                onPress={() => setDeleteModalVisible(false)}
              >
                <Text style={styles.cancelModalText}>Cancelar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.modalButton, styles.deleteModalButton]}
                onPress={confirmDeletePet}
              >
                <Text style={styles.deleteModalText}>Eliminar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F6FC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
    fontSize: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 20,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 10,
    textAlign: 'center',
    marginBottom: 30,
  },
  addButton: {
    backgroundColor: '#6A0DAD',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  scrollContainer: {
    flex: 1,
  },
  petsContainer: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  petContainer: {
    marginBottom: 30,
    alignItems: 'center',
  },
  petActions: {
    flexDirection: 'row',
    marginTop: 15,
    gap: 15,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#6A0DAD',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  deleteButton: {
    borderColor: '#FF6B6B',
  },
  actionText: {
    marginLeft: 5,
    fontSize: 14,
    fontWeight: '600',
    color: '#6A0DAD',
  },
  addNewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: '#6A0DAD',
    borderStyle: 'dashed',
    marginTop: 20,
  },
  addNewButtonText: {
    marginLeft: 10,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#6A0DAD',
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 25,
    marginHorizontal: 20,
    maxWidth: 350,
    width: '100%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 15,
  },
  modalMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 25,
    lineHeight: 22,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelModalButton: {
    backgroundColor: '#f0f0f0',
  },
  deleteModalButton: {
    backgroundColor: '#FF6B6B',
  },
  cancelModalText: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
  },
  deleteModalText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default PetConfig;