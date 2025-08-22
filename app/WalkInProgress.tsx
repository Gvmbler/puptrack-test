import React, { useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  ScrollView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { Ionicons } from '@expo/vector-icons';
import BottomSheet, { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import Feather from '@expo/vector-icons/Feather';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function WalkInProgress() {
  const bottomSheetRef = useRef<BottomSheet>(null);
  const router = useRouter();
  const snapPoints = useMemo(() => ['30%', '90%'], []);

  const walkData = {
    walker: {
      name: 'María González',
      photo: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=400',
      rating: 4.9,
      reviews: 127,
    },
    progress: {
      completedKm: 1.8,
      totalKm: 2.5,
      elapsedTime: '25 min',
      progressPercentage: 72,
    },
    details: {
      destination: 'Parque Tres de Febrero, Palermo',
      estimatedDuration: '45 min',
      totalDistance: '2.5 km',
      price: '$850',
      petName: 'Max',
      petCount: 2,
      paymentMethod: 'Efectivo',
    },
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.mapContainer}>
        <View style={styles.mapPlaceholder} />
      </View>

      <BottomSheet
        ref={bottomSheetRef}
        index={0}
        snapPoints={snapPoints}
        enablePanDownToClose={false}
        backgroundStyle={styles.sheetBackground}
        handleIndicatorStyle={styles.dragBar}
      >
        <View style={styles.modalContent}>
          {/* walkerSection */}
          <TouchableOpacity
            style={styles.walkerSection}
            onPress={() => router.push('/walkerProfile')}
          >
            <Image source={{ uri: walkData.walker.photo }} style={styles.walkerPhoto} />
            <View style={styles.walkerInfo}>
              <Text style={styles.walkerName}>{walkData.walker.name}</Text>
              <View style={styles.ratingContainer}>
                <Ionicons name="star" size={16} color="#FFD700" />
                <Text style={styles.rating}>{walkData.walker.rating}</Text>
                <Text style={styles.reviews}>({walkData.walker.reviews} reseñas)</Text>
              </View>
              <Text style={styles.walkStatus}>
                Paseando {walkData.details.petCount} perro{walkData.details.petCount > 1 ? 's' : ''}
              </Text>
            </View>

            <TouchableOpacity onPress={() => router.push('/chat')}>
              <Ionicons name="chevron-forward" size={20} color="#6A0DAD" />
            </TouchableOpacity>
          </TouchableOpacity>

          {/* quickStats */}
          <View style={styles.detailedStats}>
            <View style={styles.statCard}>
              <View style={styles.statIcon}>
                <Ionicons name="time-outline" size={20} color="#6A0DAD" />
              </View>
              <Text style={styles.statCardValue}>{walkData.progress.elapsedTime}</Text>
              <Text style={styles.statCardLabel}>Tiempo transcurrido</Text>
            </View>
            <View style={styles.statCard}>
              <View style={styles.statIcon}>
                <Ionicons name="navigate-outline" size={20} color="#6A0DAD" />
              </View>
              <Text style={styles.statCardValue}>{walkData.progress.completedKm} km</Text>
              <Text style={styles.statCardLabel}>Distancia recorrida</Text>
            </View>
          </View>

        </View>

        {/* Contenido expandido en scroll */}
        <BottomSheetScrollView
          style={{ paddingHorizontal: 20 }}
          contentContainerStyle={{ paddingBottom: 100 }}
        >
          <View style={styles.progressSection}>
            <Text style={styles.sectionTitle}>Progreso del paseo</Text>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${walkData.progress.progressPercentage}%` },
                ]}
              />
            </View>
            <View style={styles.progressStats}>
              <Text style={styles.progressText}>
                {walkData.progress.completedKm} / {walkData.progress.totalKm} km completados
              </Text>
              <Text style={styles.progressPercentage}>
                {walkData.progress.progressPercentage}%
              </Text>
            </View>
          </View>



          <View style={styles.walkDetails}>
            <Text style={styles.sectionTitle}>Detalles del paseo</Text>
            <View style={styles.detailItem}>
              <Feather name="map-pin" size={16} color="#6B7280" />
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Destino:</Text>
                <Text style={styles.detailValue}>{walkData.details.destination}</Text>
              </View>
            </View>
            <View style={styles.detailItem}>
              <Ionicons name="navigate-outline" size={16} color="#6B7280" />
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Distancia total:</Text>
                <Text style={styles.detailValue}>{walkData.details.totalDistance}</Text>
              </View>
            </View>
            <View style={styles.detailItem}>
              <Ionicons name="time-outline" size={16} color="#6B7280" />
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Duración estimada:</Text>
                <Text style={styles.detailValue}>{walkData.details.estimatedDuration}</Text>
              </View>
            </View>
            <View style={styles.detailItem}>
              <Ionicons name="card-outline" size={16} color="#6B7280" />
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Método de pago:</Text>
                <Text style={styles.detailValue}>{walkData.details.paymentMethod}</Text>
              </View>
            </View>
            <View style={styles.priceContainer}>
              <Text style={styles.priceLabel}>Precio del paseo:</Text>
              <Text style={styles.priceValue}>{walkData.details.price}</Text>
            </View>

            {/* Si es con mercado pago, no se muestra el texto */}
            {walkData.details.paymentMethod === 'Efectivo' && (
              <Text style={{ color: '#DC2626', fontSize: 12, marginTop: 6 }}>
                Recordá abonar el paseo en efectivo al finalizar
              </Text>
            )}
          </View>

          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.actionButton}>
              <View style={styles.actionIcon}>
                <Ionicons name="chatbox-outline" size={20} color="#6A0DAD" />
              </View>
              <Text style={styles.actionText}>Chat</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <View style={styles.actionIcon}>
                <Ionicons name="share-social-outline" size={20} color="#6A0DAD" />
              </View>
              <Text style={styles.actionText}>Compartir</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.mainButtons}>
            <TouchableOpacity style={styles.cancelButton} onPress={() => router.push('/searchingWalker')}>
              <Ionicons name="alert-circle-outline" size={20} color="#DC2626" />
              <Text style={styles.cancelButtonText}>Cancelar paseo</Text>
            </TouchableOpacity>
          </View>
        </BottomSheetScrollView>
      </BottomSheet>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  mapContainer: {
    ...StyleSheet.absoluteFillObject,
  },
  mapPlaceholder: {
    flex: 1,
    backgroundColor: '#E8F4FD',
  },
  sheetBackground: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  dragBar: {
    backgroundColor: '#D1D5DB',
    width: 40,
    height: 5,
    alignSelf: 'center',
    borderRadius: 3,
    marginTop: 8,
  },
  modalContent: {
    paddingHorizontal: 20,
  },
  walkerSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 20,
  },
  walkerPhoto: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 15,
  },
  walkerInfo: {
    flex: 1,
  },
  walkerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 5,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  rating: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginLeft: 5,
  },
  reviews: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 5,
  },
  walkStatus: {
    fontSize: 14,
    color: '#6A0DAD',
    fontWeight: '500',
  },
  progressSection: {
    paddingVertical: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 15,
  },
  progressBar: {
    height: 12,
    backgroundColor: '#E5E7EB',
    borderRadius: 6,
    marginBottom: 10,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#6A0DAD',
    borderRadius: 6,
  },
  progressStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressText: {
    fontSize: 14,
    color: '#4B5563',
  },
  progressPercentage: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#6A0DAD',
  },
  detailedStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 20,
    borderTopWidth: 1,
    borderColor: '#F3F4F6',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 5,
  },
  statIcon: {
    backgroundColor: '#F3E8FF',
    borderRadius: 22,
    padding: 8,
    marginBottom: 8,
  },
  statCardValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  statCardLabel: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
  walkDetails: {
    paddingVertical: 20,
    borderTopWidth: 1,
    borderColor: '#F3F4F6',
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  detailContent: {
    marginLeft: 12,
    flex: 1,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  detailValue: {
    fontSize: 14,
    color: '#1A1A1A',
  },
  priceContainer: {
    backgroundColor: '#FFF9E6',
    borderRadius: 12,
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  priceLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  priceValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 20,
    borderTopWidth: 1,
    borderColor: '#F3F4F6',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  actionButton: {
    alignItems: 'center',
  },
  actionIcon: {
    backgroundColor: '#F3E8FF',
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionText: {
    color: '#6A0DAD',
    fontWeight: '600',
    fontSize: 12,
  },
  mainButtons: {
    paddingTop: 20,
  },
  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEE2E2',
    borderRadius: 16,
    paddingVertical: 15,
    gap: 8,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#DC2626',
  },
 
});