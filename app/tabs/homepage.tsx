import React, { useState, useRef, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, Switch, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import PetCard from '../components/PetCard';
import { apiClient } from '../../src/Utils/apiClient';
import { useAuth } from '../../contexts/AuthContext';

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

export default function HomeScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [isEnabled, setIsEnabled] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  
  const toggleSwitch = () => setIsEnabled(prev => !prev);

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  }).current;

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

  const handleLogout = async () => {
    Alert.alert(
      'Cerrar sesión',
      '¿Estás seguro de que quieres cerrar sesión?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Cerrar sesión',
          style: 'destructive',
          onPress: async () => {
            setLoggingOut(true);
            try {
              await logout();
              router.replace('/');
            } catch (error) {
              console.error('Error during logout:', error);
              Alert.alert('Error', 'Hubo un problema al cerrar sesión');
            } finally {
              setLoggingOut(false);
            }
          },
        },
      ]
    );
  };

  const testConnection = async () => {
    console.log('Testing API connection...');
    const result = await apiClient.testConnection();
    if (result.success) {
      console.log('Connection test successful:', result.data);
      setConnectionError(null);
    } else {
      console.error('Connection test failed:', result.error);
      setConnectionError(result.error || 'Connection failed');
    }
  };

  const fetchPets = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    setConnectionError(null);
    
    try {
      // First test the connection
      await testConnection();
      
      console.log('Fetching user pets...');
      const response = await apiClient.getUserPets();
      
      console.log('API Response:', response);
      
      if (response.success && response.data?.pets) {
        const formattedPets: Pet[] = response.data.pets.map((pet: any) => ({
          id: pet.id.toString(),
          name: pet.name,
          gender: pet.gender,
          age: calculateAge(pet.birthday),
          breed: pet.breed,
          conditions: pet.conditions || [],
          phones: pet.contacts || [],
          image: pet.image, // This will be the URL string from database or null
          color: pet.cardColor || '#a259ff'
        }));
        
        setPets(formattedPets);
        console.log('Loaded pets:', formattedPets.length);
        
        // Log image data for debugging
        formattedPets.forEach((pet, index) => {
          if (pet.image) {
            console.log(`Pet ${index + 1} (${pet.name}) has image:`, pet.image.substring(0, 50) + '...');
          } else {
            console.log(`Pet ${index + 1} (${pet.name}) has no image`);
          }
        });
      } else if (response.error) {
        console.error('API Error:', response.error);
        setConnectionError(response.error);
        
        if (response.error.includes('expirada')) {
          Alert.alert(
            'Sesión expirada',
            'Tu sesión ha expirado. Por favor inicia sesión nuevamente.',
            [
              {
                text: 'OK',
                onPress: async () => {
                  await logout();
                  router.replace('/');
                }
              }
            ]
          );
        } else {
          Alert.alert('Error', response.error);
        }
      }
    } catch (error) {
      console.error('Error fetching pets:', error);
      const errorMessage = error instanceof Error ? error.message : 'Hubo un problema al cargar las mascotas';
      setConnectionError(errorMessage);
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchPets(false);
  };

  // Load pets when screen becomes focused
  useFocusEffect(
    React.useCallback(() => {
      fetchPets();
    }, [])
  );

  const getUserName = () => {
    if (user?.email) {
      const name = user.email.split('@')[0];
      return name.charAt(0).toUpperCase() + name.slice(1);
    }
    return 'Usuario';
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#a259ff" />
        <Text style={{ marginTop: 10, color: '#666' }}>Cargando mascotas...</Text>
        {connectionError && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>Error de conexión:</Text>
            <Text style={styles.errorDetails}>{connectionError}</Text>
            <TouchableOpacity 
              style={styles.retryButton} 
              onPress={() => fetchPets()}
            >
              <Text style={styles.retryButtonText}>Reintentar</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header with greeting and logout button */}
      <View style={styles.header}>
        <Text style={styles.greeting}>Hola, {getUserName()}</Text>
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          disabled={loggingOut}
          activeOpacity={0.7}
        >
          {loggingOut ? (
            <ActivityIndicator size="small" color="#666" />
          ) : (
            <MaterialIcons name="logout" size={24} color="#666" />
          )}
        </TouchableOpacity>
      </View>

      {connectionError && (
        <View style={styles.connectionErrorBanner}>
          <Text style={styles.connectionErrorText}>
            Problema de conexión: {connectionError}
          </Text>
          <TouchableOpacity onPress={() => fetchPets()}>
            <Text style={styles.retryText}>Reintentar</Text>
          </TouchableOpacity>
        </View>
      )}

      {pets.length > 0 ? (
        <>
          <FlatList
            data={pets}
            keyExtractor={item => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            pagingEnabled
            onViewableItemsChanged={onViewableItemsChanged}
            viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
            style={styles.petList}
            onRefresh={onRefresh}
            refreshing={refreshing}
            renderItem={({ item }) => (
              <PetCard
                selectedColor={item.color}
                name={item.name}
                gender={item.gender}
                age={item.age}
                breed={item.breed}
                conditions={item.conditions}
                phones={item.phones}
                image={item.image}
                isCreationMode={false} // This is the key - locked mode in homepage
              />
            )}
          />

          <View style={styles.pagination}>
            {pets.map((_, idx) => (
              <View
                key={idx}
                style={[
                  styles.dot,
                  { backgroundColor: idx === currentIndex ? '#a259ff' : '#d3c1e5' }
                ]}
              />
            ))}
          </View>
        </>
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No tienes mascotas registradas</Text>
          <Text style={styles.emptySubtext}>¡Registra tu primera mascota!</Text>
        </View>
      )}

      <TouchableOpacity
        style={styles.addButton}
        onPress={() => router.push('/petregister')}
      >
        <Text style={styles.addButtonText}>＋ Nueva mascota</Text>
      </TouchableOpacity>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Paseos de la semana</Text>
        <Switch value={isEnabled} onValueChange={toggleSwitch} thumbColor="#a259ff" />
      </View>

      <View style={styles.walkCard}>
        <Text style={styles.walkDate}>02 Mié</Text>
        <View>
          <Text style={styles.walkerName}>Jorge Rivera</Text>
          <Text style={styles.walkTime}>(14:30 - 15:40)</Text>
        </View>
        <Text style={styles.walkPrice}>$2550</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
    backgroundColor: '#f9f7ff',
    paddingHorizontal: 20
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 30,
    marginBottom: 20,
  },
  greeting: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  logoutButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  connectionErrorBanner: {
    backgroundColor: '#ffebee',
    borderColor: '#f44336',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  connectionErrorText: {
    color: '#d32f2f',
    fontSize: 14,
    flex: 1,
  },
  retryText: {
    color: '#1976d2',
    fontSize: 14,
    fontWeight: 'bold',
  },
  errorContainer: {
    marginTop: 20,
    padding: 20,
    backgroundColor: '#ffebee',
    borderRadius: 8,
    alignItems: 'center',
  },
  errorText: {
    color: '#d32f2f',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  errorDetails: {
    color: '#d32f2f',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#1976d2',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  petList: {
    height: 220
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginVertical: -30
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 16,
    color: '#999',
  },
  addButton: {
    width: 200,
    marginVertical: 50,
    borderWidth: 1,
    borderColor: '#000',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 10,
    alignItems: 'center',
    alignSelf: 'center'
  },
  addButtonText: {
    fontSize: 16
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold'
  },
  walkCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#d1a3ff'
  },
  walkDate: {
    fontWeight: 'bold'
  },
  walkerName: {
    fontWeight: 'bold'
  },
  walkTime: {
    fontSize: 12,
    color: 'gray'
  },
  walkPrice: {
    fontWeight: 'bold'
  }
});