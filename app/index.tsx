import React, { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, Alert, ActivityIndicator } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';

const AuthScreen = () => {
  const router = useRouter();
  const { login, loginWithPhone, register, registerWithPhone, isLoading, isAuthenticated } = useAuth();
  
  const [isLogin, setIsLogin] = useState(true);
  const [usePhone, setUsePhone] = useState(false);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      router.replace('./tabs/homepage');
    }
  }, [isAuthenticated]);

  if (isLoading) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color="#8A2BE2" />
        <Text style={{ marginTop: 10, textAlign: 'center' }}>Verificando sesión...</Text>
      </View>
    );
  }

  const validateInputs = () => {
    if (!isLogin) {
      if (!usePhone) {
        if (!email) {
          Alert.alert('Error', 'Ingresa el correo electrónico.');
          return false;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          Alert.alert('Error', 'Ingresa un correo válido');
          return false;
        }
      } else {
        if (!phone) {
          Alert.alert('Error', 'Ingresa el número telefónico.');
          return false;
        }
      }
      
      if (!password || !confirmPassword) {
        Alert.alert('Error', 'Ingresa ambas contraseñas');
        return false;
      }
      
      if (password !== confirmPassword) {
        Alert.alert('Error', 'Las contraseñas no coinciden');
        return false;
      }
    } else {
      if (!usePhone) {
        if (!email) {
          Alert.alert('Error', 'Ingresa el correo electrónico.');
          return false;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          Alert.alert('Error', 'Ingresa un correo válido');
          return false;
        }
      } else {
        if (!phone) {
          Alert.alert('Error', 'Ingresa el número telefónico.');
          return false;
        }
      }
      
      if (!password) {
        Alert.alert('Error', 'Ingresa tu contraseña');
        return false;
      }
    }
    
    return true;
  };

  const handleAuth = async () => {
    if (!validateInputs()) return;

    setLoading(true);
    
    try {
      let result;
      
      if (isLogin) {
        if (usePhone) {
          result = await loginWithPhone(phone, password);
        } else {
          result = await login(email, password);
        }
      } else {
        if (usePhone) {
          result = await registerWithPhone(phone, password);
        } else {
          result = await register(email, password);
        }
      }

      if (result.success) {
        Alert.alert(
          isLogin ? 'Inicio de sesión' : 'Registro exitoso',
          isLogin ? 'Bienvenido' : 'Bienvenido a PupTrack',
          [
            {
              text: 'OK',
              onPress: () => router.replace('./tabs/homepage')
            }
          ]
        );
      } else {
        Alert.alert('Error', result.error || 'Error desconocido');
      }
    } catch (error) {
      console.error('Error en autenticación:', error);
      Alert.alert('Error', 'Hubo un problema con la conexión. Intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>PupTrack</Text>

      {/* Toggle Login / Register */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          onPress={() => setIsLogin(true)}
          style={[styles.tabButton, isLogin && styles.tabActive]}
        >
          <Text style={isLogin ? styles.tabTextActive : styles.tabTextInactive}>Iniciar sesión</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setIsLogin(false)}
          style={[styles.tabButton, !isLogin && styles.tabActive]}
        >
          <Text style={!isLogin ? styles.tabTextActive : styles.tabTextInactive}>Registrarse</Text>
        </TouchableOpacity>
      </View>

      {/* Toggle Email / Phone */}
      <View style={styles.toggleRow}>
        <TouchableOpacity onPress={() => setUsePhone(false)} style={[styles.toggleOption, !usePhone && styles.activeOption]}>
          <Text style={!usePhone ? styles.activeText : styles.inactiveText}>E-mail</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setUsePhone(true)} style={[styles.toggleOption, usePhone && styles.activeOption]}>
          <Text style={usePhone ? styles.activeText : styles.inactiveText}>Numero de Telefono</Text>
        </TouchableOpacity>
      </View>

      {/* Email or Phone Field */}
      <TextInput
        placeholder={usePhone ? 'Número de Teléfono' : 'E-mail'}
        placeholderTextColor="#999"
        keyboardType={usePhone ? 'phone-pad' : 'email-address'}
        style={styles.input}
        value={usePhone ? phone : email}
        onChangeText={usePhone ? setPhone : setEmail}
        editable={!loading}
      />

      {/* Password */}
      <View style={styles.passwordContainer}>
        <TextInput
          placeholder="Contraseña"
          placeholderTextColor="#999"
          secureTextEntry={!showPassword}
          style={styles.inputPassword}
          value={password}
          onChangeText={setPassword}
          editable={!loading}
        />
        <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
          <MaterialIcons name={showPassword ? 'visibility' : 'visibility-off'} size={20} color="#999" />
        </TouchableOpacity>
      </View>

      {!isLogin && (
        <View style={styles.passwordContainer}>
          <TextInput
            placeholder="Confirmar contraseña"
            placeholderTextColor="#999"
            secureTextEntry={!showConfirmPassword}
            style={styles.inputPassword}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            editable={!loading}
          />
          <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
            <MaterialIcons name={showConfirmPassword ? 'visibility' : 'visibility-off'} size={20} color="#999" />
          </TouchableOpacity>
        </View>
      )}

      {/* Forgot Password (Login) */}
      {isLogin && (
        <TouchableOpacity>
          <Text style={styles.forgotPassword}>¿Has olvidado tu contraseña?</Text>
        </TouchableOpacity>
      )}

      {/* Action Button */}
      <TouchableOpacity 
        style={[styles.button, loading && styles.buttonDisabled]} 
        onPress={handleAuth}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#8A2BE2" />
        ) : (
          <Text style={styles.buttonText}>{isLogin ? 'Iniciar sesión' : 'Registrarse'}</Text>
        )}
      </TouchableOpacity>

      <Text style={styles.orText}>o {isLogin ? 'iniciar sesión' : 'registrarse'} con...</Text>

      {/* Social Login */}
      <View style={styles.socialRow}>
        <TouchableOpacity style={styles.socialButton}>
          <Text style={styles.googleText}>G</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.socialButton}>
          <Text style={styles.googleText}>f</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default AuthScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9F9FF',
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 42,
    fontWeight: 'bold',
    marginBottom: 40,
    textAlign: 'center',
  },
  tabContainer: {
    flexDirection: 'row',
    borderRadius: 25,
    overflow: 'hidden',
    backgroundColor: '#eee',
    marginBottom: 20,
    alignSelf: 'center',
  },
  tabButton: {
    paddingVertical: 10,
    paddingHorizontal: 30,
  },
  tabActive: {
    backgroundColor: '#fff',
  },
  tabTextActive: {
    fontWeight: 'bold',
    color: '#000',
  },
  tabTextInactive: {
    color: '#aaa',
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 20,
  },
  toggleOption: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderBottomWidth: 2,
    borderColor: 'transparent',
  },
  activeOption: {
    borderColor: '#8A2BE2',
  },
  activeText: {
    color: '#8A2BE2',
    fontWeight: 'bold',
  },
  inactiveText: {
    color: '#aaa',
  },
  input: {
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    marginBottom: 20,
    paddingVertical: 8,
    fontSize: 16,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    marginBottom: 20,
    justifyContent: 'space-between',
  },
  inputPassword: {
    flex: 1,
    paddingVertical: 8,
    fontSize: 16,
  },
  forgotPassword: {
    color: '#4F90F7',
    textAlign: 'right',
    marginBottom: 30,
  },
  button: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#8A2BE2',
    paddingVertical: 12,
    borderRadius: 30,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#8A2BE2',
    fontSize: 16,
    fontWeight: '500',
  },
  orText: {
    textAlign: 'center',
    color: '#666',
    marginBottom: 10,
  },
  socialRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 15,
  },
  socialButton: {
    backgroundColor: '#fff',
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  googleText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
});