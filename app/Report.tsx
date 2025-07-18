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
    Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Animated as RNAnimated } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    runOnJS,
} from 'react-native-reanimated';
import {
    GestureDetector,
    Gesture,
} from 'react-native-gesture-handler';
import { useAuth } from '../contexts/AuthContext';
import { apiClient } from '../src/Utils/apiClient';
const { width } = Dimensions.get('window');

// Sample data - in a real app, this would come from the API
const sampleComments = [
    {
        id: '1',
        user: 'martu_12',
        userAvatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg',
        comment: '¡Lo vi cerca de la plaza!',
        time: '2 horas',
        isPinned: true,
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    },
    {
        id: '2',
        user: 'juan_perez',
        userAvatar: 'https://images.pexels.com/photos/91227/pexels-photo-91227.jpeg',
        comment: 'Parece estar en buen estado',
        time: '1 día',
        isPinned: false,
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
    },
];

const Report = () => {
    const router = useRouter();
    const params = useLocalSearchParams();
    const { user } = useAuth();
    const flatListRef = useRef<FlatList>(null);
    const scrollX = useRef(new RNAnimated.Value(0)).current;
    const [currentIndex, setCurrentIndex] = useState(1);
    const [comments, setComments] = useState(sampleComments);
    const [newComment, setNewComment] = useState('');
    const [isCommentsModalVisible, setCommentsModalVisible] = useState(false);
    const [isBookmarked, setIsBookmarked] = useState(false);
    const [optionsModalVisible, setOptionsModalVisible] = useState(false);
    const [deleteConfirmVisible, setDeleteConfirmVisible] = useState(false);
    const [returnedConfirmVisible, setReturnedConfirmVisible] = useState(false);
    const inputRef = useRef<TextInput>(null);

    // Report data - in a real app, this would be fetched from API
    const reportData = {
        user: params.user || 'luca.f',
        userAvatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg',
        timePublication: '• 18 h',
        date: params.date || '02/12/2024',
        address: params.address || 'Av. Santa Fe 1234, Palermo',
        type: params.type || 'perdido',
        description: params.description || 'Descripción del reporte de la mascota.',
        images: [
            'https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg',
            'https://images.pexels.com/photos/2607544/pexels-photo-2607544.jpeg',
            'https://images.pexels.com/photos/1805164/pexels-photo-1805164.jpeg',
            'https://images.pexels.com/photos/1629781/pexels-photo-1629781.jpeg',
        ]
    };

    const baseImages = reportData.images.map((uri, index) => ({ id: index.toString(), uri }));
    const images = [
        baseImages[baseImages.length - 1],
        ...baseImages,
        baseImages[0],
    ];

    const handleMomentumEnd = (event: any) => {
        const offset = event.nativeEvent.contentOffset.x;
        const width = Dimensions.get('window').width * 0.9;
        let index = Math.round(offset / width);

        if (index === 0) {
            flatListRef.current?.scrollToIndex({ index: baseImages.length, animated: false });
            setCurrentIndex(baseImages.length);
        } else if (index === images.length - 1) {
            flatListRef.current?.scrollToIndex({ index: 1, animated: false });
            setCurrentIndex(1);
        } else {
            setCurrentIndex(index);
        }
    };

    const scrollToIndex = (index: number) => {
        flatListRef.current?.scrollToIndex({ index: index + 1, animated: true });
        setCurrentIndex(index + 1);
    };

    const togglePinComment = (commentId: string) => {
        const pinnedCount = comments.filter(c => c.isPinned).length;
        const comment = comments.find(c => c.id === commentId);

        if (comment) {
            if (comment.isPinned || (!comment.isPinned && pinnedCount < 3)) {
                setComments(comments.map(c =>
                    c.id === commentId ? { ...c, isPinned: !c.isPinned } : c
                ));
            }
        }
    };

    const formatTime = (date: Date) => {
        const now = new Date();
        const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

        if (diffInHours < 24) {
            return `• ${diffInHours} ${diffInHours === 1 ? 'hora' : 'horas'}`;
        } else {
            const diffInDays = Math.floor(diffInHours / 24);
            return `• ${diffInDays} ${diffInDays === 1 ? 'día' : 'días'}`;
        }
    };

    const addComment = () => {
        if (newComment.trim()) {
            const newCommentObj = {
                id: Date.now().toString(),
                user: user?.email?.split('@')[0] || 'yo',
                userAvatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg',
                comment: newComment,
                time: 'ahora',
                isPinned: false,
                timestamp: new Date(),
            };

            setComments([newCommentObj, ...comments]);
            setNewComment('');
        }
    };

    const pinnedComments = comments.filter(c => c.isPinned);
    const regularComments = comments.filter(c => !c.isPinned);
    const sortedComments = [
        ...pinnedComments,
        ...regularComments.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime()),
    ];

    const translateY = useSharedValue(0);
    const modalStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: translateY.value }],
    }));

    const closeModal = () => {
        setCommentsModalVisible(false);
        translateY.value = 0;
    };

    const panGesture = Gesture.Pan()
        .onUpdate((event) => {
            if (event.translationY > 0) {
                translateY.value = event.translationY;
            }
        })
        .onEnd(() => {
            if (translateY.value > 100) {
                runOnJS(closeModal)();
            } else {
                translateY.value = withSpring(0, { damping: 20 });
            }
        });

    const toggleBookmark = () => {
        setIsBookmarked(!isBookmarked);
        // TODO: Save bookmark to API
    };

    const handleUserPress = (username: string) => {
        router.push(`/profile/${username}`);
    };

    useEffect(() => {
        if (isCommentsModalVisible) {
            setTimeout(() => {
                inputRef.current?.focus();
            }, 300);
        }
    }, [isCommentsModalVisible]);

    const isOwner = user?.email?.split('@')[0] === reportData.user;

    return (
        <View style={styles.scrollContainer}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color="black" />
                </TouchableOpacity>
                <Text style={{ fontSize: 21, color: 'black', marginLeft: 20 }}>Reporte</Text>
            </View>

            <ScrollView style={styles.container}>
                <View style={styles.user}>
                    <TouchableOpacity onPress={() => handleUserPress(reportData.user as any)}>
                        <Image
                            source={{ uri: reportData.userAvatar }}
                            style={{ width: 50, height: 50, borderRadius: 25 }}
                        />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleUserPress(reportData.user as any)}>
                        <Text style={{ fontSize: 16, fontWeight: 'bold', marginLeft: 10 }}>{reportData.user}</Text>
                    </TouchableOpacity>
                    <Text style={{ fontSize: 14, color: '#6B7280', marginLeft: 10 }}>{reportData.timePublication}</Text>
                    {isOwner && (
                        <TouchableOpacity
                            style={{ marginLeft: 'auto' }}
                            onPress={() => setOptionsModalVisible(true)}
                        >
                            <Ionicons name="ellipsis-vertical" size={20} color="#6B7280" />
                        </TouchableOpacity>
                    )}
                </View>

                <View style={styles.infoContainer}>
                    <View style={styles.date}>
                        <Ionicons name="calendar" size={20} color="#6A0DAD" />
                        <Text style={{ fontSize: 16, marginLeft: 10 }}>{reportData.date}</Text>
                    </View>
                    <View style={styles.address}>
                        <Ionicons name="location-sharp" size={20} color="#6A0DAD" />
                        <Text style={{ fontSize: 16, marginLeft: 10 }}>{reportData.address}</Text>
                    </View>
                </View>

                {/* Carousel */}
                <View style={styles.carouselWrapper}>
                    <RNAnimated.FlatList
                        ref={flatListRef}
                        data={images}
                        keyExtractor={(item, index) => `${item.id}-${index}`}
                        horizontal
                        pagingEnabled
                        showsHorizontalScrollIndicator={false}
                        onMomentumScrollEnd={handleMomentumEnd}
                        onScroll={RNAnimated.event(
                            [{ nativeEvent: { contentOffset: { x: scrollX } } }],
                            { useNativeDriver: false }
                        )}
                        getItemLayout={(_, index) => ({
                            length: Dimensions.get('window').width * 0.9,
                            offset: Dimensions.get('window').width * 0.9 * index,
                            index,
                        })}
                        initialScrollIndex={1}
                        renderItem={({ item }) => (
                            <View style={styles.imageContainer}>
                                <Image source={{ uri: item.uri }} style={styles.carouselImage} />
                            </View>
                        )}
                    />
                    <View style={styles.dotsContainer}>
                        {baseImages.map((_, i) => {
                            const inputRange = [
                                (i) * Dimensions.get('window').width * 0.9,
                                (i + 1) * Dimensions.get('window').width * 0.9,
                                (i + 2) * Dimensions.get('window').width * 0.9,
                            ];

                            const dotScale = scrollX.interpolate({
                                inputRange,
                                outputRange: [0.8, 1.2, 0.8],
                                extrapolate: 'clamp',
                            });

                            const dotColor = scrollX.interpolate({
                                inputRange,
                                outputRange: ['#D1C4E9', '#6A0DAD', '#D1C4E9'],
                                extrapolate: 'clamp',
                            });

                            return (
                                <TouchableOpacity key={i} onPress={() => scrollToIndex(i)}>
                                    <RNAnimated.View
                                        style={[
                                            styles.dot,
                                            {
                                                backgroundColor: dotColor,
                                                transform: [{ scale: dotScale }],
                                            },
                                        ]}
                                    />
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>

                <View style={styles.actionContainer}>
                    <View style={styles.actionButton}>
                        <TouchableOpacity onPress={() => setCommentsModalVisible(true)}>
                            <Ionicons name="chatbubble-outline" size={24} color="#6A0DAD" />
                        </TouchableOpacity>

                        <TouchableOpacity style={{ marginLeft: 16 }} onPress={toggleBookmark}>
                            <Ionicons
                                name={isBookmarked ? 'bookmark' : 'bookmark-outline'}
                                size={24}
                                color="#6A0DAD"
                            />
                        </TouchableOpacity>
                        <TouchableOpacity style={{ marginLeft: 16 }}>
                            <Ionicons name="share-social-outline" size={24} color="#6A0DAD" />
                        </TouchableOpacity>
                    </View>
                    <View style={styles.statusBadge}>
                        <Text style={styles.statusText}>
                            {reportData.type === 'perdido' ? 'PERDIDO' : 'AVISTADO'}
                        </Text>
                    </View>
                </View>

                <View style={styles.commentContainer}>
                    <Text style={styles.description}>
                        <TouchableOpacity onPress={() => handleUserPress(reportData.user as any)}>
                            <Text style={styles.username}>{reportData.user}</Text>
                        </TouchableOpacity>
                        <Text> {reportData.description}</Text>
                    </Text>

                    {/* Pinned comments */}
                    {pinnedComments.length > 0 && (
                        <View style={styles.pinnedCommentsContainer}>
                            <Text style={styles.pinnedCommentsTitle}>Comentarios</Text>
                            {pinnedComments.map(comment => (
                                <View key={comment.id} style={styles.commentItem}>
                                    <TouchableOpacity onPress={() => handleUserPress(comment.user)}>
                                        <Text style={styles.username}>{comment.user}</Text>
                                    </TouchableOpacity>
                                    <Text style={styles.commentContent}> {comment.comment}</Text>
                                    <Ionicons
                                        name="paw"
                                        size={16}
                                        color="#6A0DAD"
                                        style={styles.pinIcon}
                                    />
                                </View>
                            ))}
                            {regularComments.length > 0 && (
                                <TouchableOpacity onPress={() => setCommentsModalVisible(true)}>
                                    <Text style={styles.viewAllComments}>
                                        Ver {regularComments.length} comentario{regularComments.length > 1 ? 's' : ''} más
                                    </Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    )}
                </View>
            </ScrollView>

            {/* Comment input */}
            <TouchableOpacity
                onPress={() => setCommentsModalVisible(true)}
                style={styles.commentInputContainer}
            >
                <Text style={[styles.commentInput, { color: '#999' }]}>
                    Añade un comentario...
                </Text>
                <Ionicons name="send" size={24} color="#6A0DAD" />
            </TouchableOpacity>

            {/* Comments Modal */}
            <Modal visible={isCommentsModalVisible} animationType="slide" transparent>
                <TouchableOpacity
                    style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.3)' }}
                    activeOpacity={1}
                    onPressOut={() => setCommentsModalVisible(false)}
                >
                    <GestureDetector gesture={panGesture}>
                        <Animated.View
                            style={[styles.modalContainer, modalStyle]}
                            onStartShouldSetResponder={() => true}
                        >
                            <View style={styles.dragHandle} />

                            <View style={styles.modalHeader}>
                                <Text style={styles.modalTitle}>Comentarios</Text>
                                <TouchableOpacity onPress={() => setCommentsModalVisible(false)}>
                                    <Ionicons name='close' size={24} color="#6A0DAD" />
                                </TouchableOpacity>
                            </View>

                            <ScrollView style={styles.modalCommentsScroll}>
                                {sortedComments.map(comment => (
                                    <View key={comment.id} style={styles.modalCommentItem}>
                                        <TouchableOpacity onPress={() => handleUserPress(comment.user)}>
                                            <Image source={{ uri: comment.userAvatar }} style={styles.commentAvatar} />
                                        </TouchableOpacity>
                                        <View style={{ flex: 1 }}>
                                            <View style={styles.modalCommentHeader}>
                                                <TouchableOpacity onPress={() => handleUserPress(comment.user)}>
                                                    <Text style={styles.username}>{comment.user}</Text>
                                                </TouchableOpacity>
                                                <Text style={styles.commentTime}>{formatTime(comment.timestamp)}</Text>
                                            </View>
                                            <Text style={styles.commentContent}>{comment.comment}</Text>
                                        </View>
                                        {isOwner && (
                                            <TouchableOpacity onPress={() => togglePinComment(comment.id)}>
                                                <Ionicons
                                                    name={comment.isPinned ? 'paw' : 'paw-outline'}
                                                    size={18}
                                                    color="#6A0DAD"
                                                />
                                            </TouchableOpacity>
                                        )}
                                    </View>
                                ))}
                            </ScrollView>

                            <View style={styles.commentInputContainer}>
                                <TextInput
                                    ref={inputRef}
                                    style={styles.commentInput}
                                    placeholder="Añade un comentario..."
                                    value={newComment}
                                    onChangeText={setNewComment}
                                />
                                <TouchableOpacity onPress={addComment} style={styles.commentButton}>
                                    <Ionicons name="send" size={24} color="#6A0DAD" />
                                </TouchableOpacity>
                            </View>
                        </Animated.View>
                    </GestureDetector>
                </TouchableOpacity>
            </Modal>

            {/* Owner Options Modal */}
            <Modal
                visible={optionsModalVisible}
                transparent
                animationType='slide'
                onRequestClose={() => setOptionsModalVisible(false)}
            >
                <TouchableOpacity
                    activeOpacity={1}
                    onPress={() => setOptionsModalVisible(false)}
                    style={styles.modalBackground}
                >
                    <TouchableOpacity
                        activeOpacity={1}
                        onPress={(e) => e.stopPropagation()}
                        style={styles.modalOpContainer}
                    >
                        <TouchableOpacity
                            style={styles.optionButton}
                            onPress={() => {
                                setOptionsModalVisible(false);
                                router.push('/ReportMissingPet');
                            }}
                        >
                            <Text style={styles.option}>Editar publicación</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.optionButton}
                            onPress={() => {
                                setOptionsModalVisible(false);
                                setReturnedConfirmVisible(true);
                            }}
                        >
                            <Text style={styles.option}>Volvió a casa</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.optionButton}
                            onPress={() => {
                                setOptionsModalVisible(false);
                                setDeleteConfirmVisible(true);
                            }}
                        >
                            <Text style={[styles.option, { color: 'red' }]}>Eliminar publicación</Text>
                        </TouchableOpacity>
                    </TouchableOpacity>
                </TouchableOpacity>
            </Modal>

            {/* Delete Confirmation Modal */}
            <Modal
                visible={deleteConfirmVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setDeleteConfirmVisible(false)}
            >
                <TouchableOpacity
                    style={styles.confirmModalBackground}
                    activeOpacity={1}
                    onPressOut={() => setDeleteConfirmVisible(false)}
                >
                    <TouchableOpacity
                        style={styles.confirmModalContainer}
                        activeOpacity={1}
                        onPress={(e) => e.stopPropagation()}
                    >
                        <Text style={styles.confirmTitle}>¿Eliminar la publicación?</Text>
                        <Text style={styles.confirmMessage}>
                            Esta publicación se eliminará y todos los datos se perderán.
                            También se eliminará del mapa, los comentarios, interacciones que usen esta publicación o parte de ella.
                        </Text>

                        <TouchableOpacity style={styles.confirmButton} onPress={() => {
                            setDeleteConfirmVisible(false);
                            Alert.alert('Eliminada', 'La publicación ha sido eliminada');
                            router.back();
                        }}>
                            <Text style={[styles.confirmText, { color: 'red' }]}>Eliminar</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.confirmButton} onPress={() => setDeleteConfirmVisible(false)}>
                            <Text style={styles.confirmCancelText}>Cancelar</Text>
                        </TouchableOpacity>
                    </TouchableOpacity>
                </TouchableOpacity>
            </Modal>

            {/* Returned Home Confirmation Modal */}
            <Modal
                visible={returnedConfirmVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setReturnedConfirmVisible(false)}
            >
                <TouchableOpacity
                    style={styles.confirmModalBackground}
                    activeOpacity={1}
                    onPressOut={() => setReturnedConfirmVisible(false)}
                >
                    <TouchableOpacity
                        style={styles.confirmModalContainer}
                        activeOpacity={1}
                        onPress={(e) => e.stopPropagation()}
                    >
                        <Text style={styles.confirmTitle}>Regresó a casa</Text>
                        <Text style={styles.confirmMessage}>
                            Al confirmar que el perro volvió a su hogar, el reporte se marcará como finalizado.
                            Todos los datos y el ícono en el mapa serán eliminados. ¿Deseas continuar?
                        </Text>

                        <TouchableOpacity style={styles.confirmButton} onPress={() => {
                            setReturnedConfirmVisible(false);
                            Alert.alert('Marcado como finalizado', 'El reporte ha sido marcado como que volvió a casa');
                            router.back();
                        }}>
                            <Text style={[styles.confirmText, { color: '#6A0DAD' }]}>Continuar</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.confirmButton} onPress={() => setReturnedConfirmVisible(false)}>
                            <Text style={styles.confirmCancelText}>Cancelar</Text>
                        </TouchableOpacity>
                    </TouchableOpacity>
                </TouchableOpacity>
            </Modal>
        </View>
    );
};

export default Report;

const styles = StyleSheet.create({
    scrollContainer: {
        flex: 1,
        backgroundColor: '#FAF8FC',
        fontFamily: 'Poppins',
        paddingTop: 25,
    },
    header: {
        flexDirection: 'row',
        paddingLeft: 15,
        paddingTop: 10,
        alignSelf: 'flex-start',
        paddingBottom: 10,
    },
    container: {
        flex: 1,
        paddingTop: 10,
        paddingBottom: 80,
    },
    user: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '90%',
        alignSelf: 'center',
        borderRadius: 12,
        marginBottom: 20,
    },
    infoContainer: {
        width: '90%',
        alignSelf: 'center',
        marginBottom: 10,
    },
    date: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    address: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    carouselWrapper: {
        width: '90%',
        borderRadius: 16,
        alignSelf: 'center',
        marginBottom: 10,
    },
    imageContainer: {
        width: Dimensions.get('window').width * 0.9,
        height: 200,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    carouselImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
        borderRadius: 16,
    },
    dotsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 2,
        marginBottom: 10,
        paddingVertical: 8,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginHorizontal: 5,
        backgroundColor: '#D1C4E9',
    },
    actionContainer: {
        width: '90%',
        alignSelf: 'center',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 1,
        marginBottom: 16,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    statusBadge: {
        backgroundColor: '#FFD700',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 20,
    },
    statusText: {
        color: '#000',
        fontWeight: 'bold',
        fontSize: 14,
    },
    commentContainer: {
        width: '90%',
        alignSelf: 'center',
        marginTop: 8,
    },
    description: {
        fontSize: 14,
        color: '#333',
        marginBottom: 8,
    },
    username: {
        fontWeight: 'bold',
        marginRight: 4,
    },
    commentItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
        flexWrap: 'wrap',
    },
    modalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#EEE',
    },
    commentContent: {
        fontSize: 14,
        color: '#444',
        flex: 1,
    },
    commentTime: {
        fontSize: 12,
        color: '#6B7280',
    },
    pinIcon: {
        marginLeft: 4,
    },
    commentInputContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
        backgroundColor: '#FFF',
        borderTopWidth: 1,
        borderTopColor: '#EEE',
    },
    commentInput: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#DDD',
        borderRadius: 20,
        paddingHorizontal: 15,
        paddingVertical: 15,
        marginRight: 10,
    },
    commentButton: {
        padding: 5,
    },
    pinnedCommentsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 8,
        flexWrap: 'wrap',
    },
    pinnedCommentsTitle: {
        color: '#6A0DAD',
        fontSize: 14,
        fontWeight: 'bold',
        marginRight: 8,
    },
    viewAllComments: {
        color: '#666',
        fontSize: 14,
        marginVertical: 8,
        marginLeft: 10,
    },
    modalBackground: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0,0,0,0.4)',
    },
    modalContainer: {
        flex: 1,
        backgroundColor: '#FAF8FC',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        marginTop: 50,
        paddingTop: 12,
    },
    modalTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#6A0DAD',
        textAlign: 'center',
        flex: 1,
    },
    dragHandle: {
        width: 50,
        height: 5,
        borderRadius: 3,
        backgroundColor: '#CCC',
        alignSelf: 'center',
        marginBottom: 10,
    },
    modalCommentsScroll: {
        flex: 1,
        padding: 16,
    },
    modalCommentItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 15,
    },
    modalCommentHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
        flexWrap: 'wrap',
        gap: 4,
    },
    commentAvatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        marginRight: 10,
    },
    modalOpContainer: {
        backgroundColor: '#FAF8FC',
        padding: 20,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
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
    confirmModalBackground: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
    },
    confirmModalContainer: {
        width: '85%',
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 20,
        elevation: 5,
    },
    confirmTitle: {
        fontSize: 17,
        fontWeight: 'bold',
        color: '#000',
        marginBottom: 12,
        textAlign: 'center',
    },
    confirmMessage: {
        fontSize: 14,
        color: '#555',
        textAlign: 'center',
        marginBottom: 24,
    },
    confirmButton: {
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: '#eee',
    },
    confirmText: {
        fontSize: 16,
        textAlign: 'center',
        fontWeight: 'bold',
    },
    confirmCancelText: {
        color: '#000',
        fontSize: 16,
        textAlign: 'center',
    },
});