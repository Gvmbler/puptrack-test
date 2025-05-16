import React, { useState, useRef } from 'react';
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
import NavBar from './Navbar';
import * as ImagePicker from 'expo-image-picker';
import { TextInput, ScrollView as GestureScrollView } from "react-native-gesture-handler";
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from "@react-native-community/datetimepicker";
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const { width } = Dimensions.get('window');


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


const ReportMissingPet = () => {
    const [tipo, setTipo] = useState<'Perro' | 'Gato' | null>(null);
    const [date, setDate] = useState<Date>(new Date())
    const [showDatePicker, setShowDatePicker] = useState(false)
    const [location, setLocation] = useState("Gral. Felix Olazabal 349-300")
    const [description, setDescription] = useState('');
    const [mediaFiles, setMediaFiles] = useState<any[]>([])




    const handlerDateChange = (event, selectedDate) => {
        if (event.type === 'dismissed') {
            setShowDatePicker(false);
            return;
        }

        setShowDatePicker(Platform.OS === 'android');
        if (selectedDate) {
            setDate(selectedDate);
        }
    };
    const handSubmit = () => {
        console.log({
            date,
            location,
            description,
        });
    }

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
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsMultipleSelection: true,
            quality: 0.8,
            selectionLimit: 7,
        });

        if (!result.canceled) {
            const selected = result.assets || [];
            setMediaFiles((prev) => [...prev, ...selected]);
        }
    };


    return (
        <ScrollView style={styles.scrollContainer}>
            <View style={styles.container}>
                <TouchableOpacity style={styles.container}>
                    <Ionicons name="arrow-back" size={24} color="black" />
                </TouchableOpacity>
            </View>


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


            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Fecha</Text>
                <View style={styles.descriptionContainer}>
                    <TouchableOpacity onPress={() => setShowDatePicker(true)}>
                        <Text style={{ fontSize: 16, color: '#000' }}>{formattedDate}</Text>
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



            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Descripción</Text>
                <View style={styles.descriptionContainer}>
                    <TextInput
                        style={styles.descriptionInput}
                        value={description}
                        onChangeText={setDescription}
                        multiline
                        textAlignVertical="top"
                        placeholder="Escribe una descripción detallada..."
                        scrollEnabled
                    />
                </View>
            </View>


            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Contenido multimedia</Text>
                <Text style={styles.imageCountText}>
                    {mediaFiles.length} / 7 imágenes
                </Text>

                <View style={styles.imagesContainer}>
                    {mediaFiles.map((file, index) => (
                        <View key={index} style={styles.imageWrapper}>
                            <Image source={{ uri: file.uri }} style={styles.images}/>
                            <TouchableOpacity style={styles.removeIcon}
                                onPress={() =>
                                    setMediaFiles((prev) => prev.filter((_, i) => i !== index))
                                }>
                                <Ionicons name="close" size={14} color="black" />
                            </TouchableOpacity>
                        </View>
                    ))}

                    {mediaFiles.length < 7 && (
                        <TouchableOpacity style={styles.addImageBox} onPress={pickImages}>
                            <Ionicons name="add" size={30} color="#666" />
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        </ScrollView>
    );
};

export default ReportMissingPet;

const styles = StyleSheet.create({
    scrollContainer: {
        flexGrow: 1,
        paddingBottom: 80,
    },
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: "bold",
        marginBottom: 10,
    },
    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 10,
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
    section: {},
    descriptionContainer: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 3,
        marginBottom: 16,
        maxHeight: 200,
    },
    descriptionInput: {
        fontSize: 16,
        color: '#6B7280',
        maxHeight: 200,
        minHeight: 100,
    },
    dateText: {
        fontSize: 16,
        color: '#000',
    },
    imageCountText: {
        fontSize: 14,
        color: '#6B7280',
        marginBottom: 6,
        marginLeft: 25,
    },
    imagesContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
        paddingHorizontal: 25,
    },
    imageWrapper: {
        position: 'relative',
    },
    images: {
        width: (width - 70) / 3,
        height: (width - 70) / 3,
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
    addImageBox: {
        width: (width - 70) / 3,
        height: (width - 70) / 3,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#ccc',
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f9f9f9',
    },

});