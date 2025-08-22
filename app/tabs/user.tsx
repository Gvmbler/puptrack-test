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
  ActivityIndicator,
  Alert,
  FlatList,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { apiClient } from '../../src/Utils/apiClient';
import HeaderConfig from '../components/HeaderConfig';

const { width } = Dimensions.get('window');
const defaultImage = 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg';

const User = () => {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [imageModalVisible, setImageModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [menuVisible, setMenuVisible] = useState(false);
  const [userPets, setUserPets] = useState<any[]>([]);
  const [missingReports, setMissingReports] = useState<any[]>([]);
  const [sightedReports, setSightedReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Animation values
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.8);

  useEffect(() => {
    fetchUserData();
  }, []);

  // Auto-refresh when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      fetchUserData();
    }, [])
  );

  const fetchUserData = async () => {
    setLoading(true);
    try {
      // Fetch user pets
      const petsResponse = await apiClient.getUserPets();
      if (petsResponse.success && petsResponse.data?.pets) {
        setUserPets(petsResponse.data.pets);
      }

      // Fetch missing reports (user's own pets)
      const missingResponse = await apiClient.getUserMissingReports();
      if (missingResponse.success && missingResponse.data?.reports) {
        setMissingReports(missingResponse.data.reports);
      }

      // Fetch sighted reports (other users' pets)
      const sightedResponse = await apiClient.getUserSightedReports();
      if (sightedResponse.success && sightedResponse.data?.reports) {
        setSightedReports(sightedResponse.data.reports);
      }
      
    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLongPress = useCallback(() => {
    setImageModalVisible(true);

    setTimeout(() => {
      opacity.value = withTiming(1, { duration: 300 });
      scale.value = withTiming(1, { duration: 300 });
    }, 50);
  }, []);

  const closeFullscreenModal = useCallback(() => {
    opacity.value = withTiming(0, { duration: 200 });
    scale.value = withTiming(0.8, { duration: 200 });

    setTimeout(() => {
      setImageModalVisible(false);
    }, 250);
  }, []);

  const openImagePickerAsync = async () => {
    const {status} = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      alert("Se necesita permiso para acceder a la galería.");
      return;
    }
   
    try {
      const pickerResult = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!pickerResult.canceled && pickerResult.assets && pickerResult.assets.length > 0) {
        setSelectedImage(pickerResult.assets[0].uri);
      }
    } catch (error) {
      console.log('Error al seleccionar imagen:', error);
    }
  };

  const deleteImage = () => {
    setProfileImage(null);
    setModalVisible(false);
  };

  const confirmImage = () => {
    if (selectedImage) {
      setProfileImage(selectedImage);
      setSelectedImage(null);
      setModalVisible(false);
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
            try {
              await logout();
              router.replace('/');
            } catch (error) {
              console.error('Error during logout:', error);
              Alert.alert('Error', 'Hubo un problema al cerrar sesión');
            }
          },
        },
      ]
    );
  };

  const getUserName = () => {
    if (user?.email) {
      const name = user.email.split('@')[0];
      return name.charAt(0).toUpperCase() + name.slice(1);
    }
    return 'Usuario';
  };

  const formatReportDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const handleMenuPress = () => {
    setMenuVisible(true);
  };

  const navigateToProfileConfig = () => {
    setMenuVisible(false);
    router.push('/profile-config');
  };

  const navigateToPetConfig = () => {
    setMenuVisible(false);
    router.push('/pet-config');
  };

  const animatedModalStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const animatedImageStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#6A0DAD" />
        <Text style={{ marginTop: 10, color: '#666' }}>Cargando perfil...</Text>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.container}>
      <HeaderConfig onPressConfiguration={handleMenuPress} />
      
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.profileContainer}>
          <TouchableOpacity
            onPress={() => setModalVisible(true)}
            onLongPress={handleLongPress}
            delayLongPress={300}
            activeOpacity={0.8}
            style={styles.profileImageContainer}
          >
            <Image
              source={{ uri: profileImage || defaultImage }}
              style={styles.profileImage}
            />
          </TouchableOpacity>

          <View style={styles.userInfo}>
            <Text style={styles.userName}>{getUserName()}</Text>
            <Text style={styles.petCount}>{userPets.length} mascotas</Text>

            <TouchableOpacity 
              style={styles.actionButton} 
              onPress={() => router.push('../ReportMissingPet')}
            >
              <Text style={styles.actionButtonText}>Reportar mascota</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Mascotas perdidas</Text>
        <View style={styles.reportsContainer}>
          {missingReports.length > 0 ? (
            <FlatList
              data={missingReports}
              renderItem={({ item }) => (
                <TouchableOpacity 
                  style={[styles.reportCard, styles.carouselCard]}
                  onPress={() => router.push(`/report/${item.id}`)}
                >
                  <View style={styles.reportHeader}>
                    <Text style={styles.reportTitle}>{item.title}</Text>
                    <Text style={styles.reportStatus}>{item.status}</Text>
                  </View>
                  <Text style={styles.reportDate}>{formatReportDate(item.date)}</Text>
                  <Text style={styles.reportLocation}>{item.location}</Text>
                  {item.images && item.images.length > 0 && (
                    <Image 
                      source={{ uri: item.images[0] }} 
                      style={styles.reportImage}
                      resizeMode="cover"
                    />
                  )}
                </TouchableOpacity>
              )}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item, index) => index.toString()}
              contentContainerStyle={styles.carouselContainer}
            />
          ) : (
            <Text style={styles.emptyText}>No hay reportes de mascotas perdidas</Text>
          )}
        </View>

        <Text style={styles.sectionTitle}>Reportes de avistajes</Text>
        <View style={styles.reportsContainer}>
          {sightedReports.length > 0 ? (
            sightedReports.map((report, index) => (
              <TouchableOpacity 
                key={index} 
                style={styles.reportCard}
                onPress={() => router.push(`/report/${report.id}`)}
              >
                <View style={styles.reportHeader}>
                  <Text style={styles.reportTitle}>{report.title}</Text>
                  <Text style={styles.reportStatus}>{report.status}</Text>
                </View>
                <Text style={styles.reportDate}>{formatReportDate(report.date)}</Text>
                <Text style={styles.reportLocation}>{report.location}</Text>
                {report.images && report.images.length > 0 && (
                  <Image 
                    source={{ uri: report.images[0] }} 
                    style={styles.reportImage}
                    resizeMode="cover"
                  />
                )}
              </TouchableOpacity>
            ))
          ) : (
            <Text style={styles.emptyText}>No hay reportes de avistajes</Text>
          )}
        </View>
      </ScrollView>

      {/* Profile Image Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Cambiar foto del perfil</Text>

            {selectedImage ? (
              <View style={styles.previewContainer}>
                <Image
                  source={{ uri: selectedImage }}
                  style={styles.previewCircle}
                />
                <View style={styles.buttonRow}>
                  <TouchableOpacity
                    style={[styles.actionButtonModal, styles.confirmButton]}
                    onPress={confirmImage}
                  >
                    <Text style={styles.confirmText}>Confirmar</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionButtonModal, styles.cancelButton]}
                    onPress={() => setSelectedImage(null)}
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

                {profileImage && (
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

      {/* Menu Modal */}
      <Modal
        visible={menuVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setMenuVisible(false)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Configuración</Text>

            <TouchableOpacity
              style={styles.optionButton}
              onPress={navigateToProfileConfig}
            >
              <View style={styles.optionContent}>
                <Ionicons name="person-outline" size={20} color="#6A0DAD" />
                <Text style={styles.option}>Configurar perfil</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.optionButton}
              onPress={navigateToPetConfig}
            >
              <View style={styles.optionContent}>
                <Ionicons name="paw-outline" size={20} color="#6A0DAD" />
                <Text style={styles.option}>Gestionar mascotas</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.optionButton}
              onPress={() => {
                setMenuVisible(false);
                handleLogout();
              }}
            >
              <View style={styles.optionContent}>
                <Ionicons name="log-out-outline" size={20} color="#FF6B6B" />
                <Text style={[styles.option, { color: '#FF6B6B' }]}>Cerrar sesión</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.optionButton}
              onPress={() => setMenuVisible(false)}
            >
              <Text style={styles.option}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Fullscreen Image Modal */}
      {Platform.OS !== 'web' && (
        <Modal
          visible={imageModalVisible}
          transparent
          animationType="none"
          onRequestClose={closeFullscreenModal}
        >
          <TouchableOpacity
            activeOpacity={1}
            style={styles.previewBackground}
            onPress={closeFullscreenModal}
          >
            <Animated.View style={[styles.previewBackground, animatedModalStyle]}>
              <TouchableOpacity
                activeOpacity={1}
                onPress={(e) => e.stopPropagation()}
              >
                <Animated.View style={[styles.circleContainer, animatedImageStyle]}>
                  <View style={styles.circleImageContainer}>
                    <Image
                      source={{ uri: profileImage || defaultImage }}
                      style={styles.fullImage}
                      resizeMode="cover"
                    />
                  </View>
                </Animated.View>
              </TouchableOpacity>
            </Animated.View>
          </TouchableOpacity>
        </Modal>
      )}
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F6FC',
    fontFamily: 'Poppins',
  },
  scrollContainer: {
    flexGrow: 1,
    paddingBottom: 80,
  },
  profileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
  },
  profileImageContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 1,
    borderColor: '#000',
    overflow: 'hidden',
    position: 'static',
    marginRight: 20,
    marginTop: 60,
  },
  profileImage: {
    width: '100%',
    height: '100%',
  },
  userInfo: {
    backgroundColor: '#F8F6FC',
    paddingTop: 60,
    marginRight: 20,
    flex: 1,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  petCount: {
    fontSize: 15,
    color: '#666',
    marginBottom: 12,
  },
  actionButton: {
    borderWidth: 1,
    borderColor: '#6A0DAD',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  actionButtonText: {
    color: '#6A0DAD',
    fontSize: 13,
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
    paddingHorizontal: 20,
  },
  reportsContainer: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  reportCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  reportTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  reportDate: {
    fontSize: 14,
    color: '#666',
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  reportStatus: {
    fontSize: 12,
    color: '#6A0DAD',
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  reportLocation: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  reportImage: {
    width: '100%',
    height: 120,
    borderRadius: 8,
    marginTop: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  carouselCard: {
    width: width * 0.8,
    marginRight: 15,
    marginBottom: 0,
  },
  carouselContainer: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  modalBackground: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  modalContainer: {
    backgroundColor: 'white',
    padding: 20,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  optionButton: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  option: {
    fontSize: 16,
    textAlign: 'center',
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  previewBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  circleContainer: {
    width: 300,
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
  },
  circleImageContainer: {
    width: 280,
    height: 280,
    borderRadius: 140,
    borderWidth: 3,
    borderColor: '#6A0DAD',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullImage: {
    width: '100%',
    height: '100%',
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
  actionButtonModal: {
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

export default User;