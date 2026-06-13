import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  LayoutAnimation,
  UIManager,
} from 'react-native';
import { useRouter, Redirect } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import SafeMotiView from '@/components/SafeMotiView';
import { useAuthStore } from '@/stores/authStore';
import { UserRole } from '@/types';
import {
  Trash2,
  User,
  Briefcase,
  Shield,
  Mail,
  Lock,
  Fingerprint,
  ChevronRight,
} from 'lucide-react-native';
import Constants from 'expo-constants';

// Conditional import for LocalAuthentication - avoid crashes in Expo Go
let LocalAuthentication: any = null;
const isExpoGo = Constants.appOwnership === 'expo';

if (!isExpoGo) {
  try {
    LocalAuthentication = require('expo-local-authentication');
  } catch (error) {
    console.log('LocalAuthentication not available:', error);
  }
}

// Enable LayoutAnimation on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function Index() {
  console.log('[Index] 🎯 Component rendering...', { 
    isExpoGo,
    platform: Constants.platform?.android || 'unknown',
    appOwnership: Constants.appOwnership 
  });
  
  const router = useRouter();
  const { isAuthenticated, user, isBiometricEnabled, login, loadBiometricPreference } = useAuthStore();
  
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [showLoginForm, setShowLoginForm] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadBiometricPreference();
  }, []);

  // If already authenticated, redirect based on role
  if (isAuthenticated && user) {
    if (user.role === 'admin') {
      return <Redirect href="/admin/dashboard" />;
    }
    if (user.role === 'collector') {
      return <Redirect href="/(tabs-collector)/dashboard" />;
    }
    return <Redirect href="/(tabs-user)/home" />;
  }

  const handleRoleSelect = async (role: UserRole) => {
    // If same role clicked again, collapse
    if (selectedRole === role && showLoginForm) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setShowLoginForm(false);
      setSelectedRole(null);
      setEmail('');
      setPassword('');
      return;
    }

    setSelectedRole(role);
    setEmail('');
    setPassword('');

    // Try biometric first if enabled
    if (isBiometricEnabled) {
      const biometricSuccess = await attemptBiometricAuth(role);
      if (biometricSuccess) return;
    }

    // Expand form with animation
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setShowLoginForm(true);
  };

  const attemptBiometricAuth = async (role: UserRole): Promise<boolean> => {
    // Skip biometric auth in Expo Go to prevent crashes
    if (isExpoGo || !LocalAuthentication) {
      return false;
    }
    
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();

      if (!hasHardware || !isEnrolled) {
        return false;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Unlock BinGo!',
        fallbackLabel: 'Use Password',
        cancelLabel: 'Cancel',
      });

      if (result.success) {
        // Auto-login with demo credentials
        const demoCredentials = {
          user: { email: 'warga@bingo.com', password: 'warga123' },
          collector: { email: 'sopir@bingo.com', password: 'sopir123' },
          admin: { email: 'admin@bingo.com', password: 'admin123' },
        };
        
        const creds = demoCredentials[role];
        setIsLoading(true);
        
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1500));
        await login(creds.email, creds.password, role);
        
        navigateToDashboard(role);
        return true;
      }
    } catch (error) {
      console.error('[Biometric] Error:', error);
    }
    return false;
  };

  const handleLogin = async () => {
    if (!selectedRole) return;

    // Validation
    if (!email.includes('@')) {
      Alert.alert('Error', 'Email harus mengandung "@"');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Error', 'Password minimal 6 karakter');
      return;
    }

    setIsLoading(true);
    
    try {
      // Simulate API call with 1.5s delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      await login(email, password, selectedRole);
      navigateToDashboard(selectedRole);
    } catch (error: any) {
      Alert.alert('Login Gagal', error?.message || 'Email atau password salah');
      setIsLoading(false);
    }
  };

  const navigateToDashboard = (role: UserRole) => {
    if (role === 'admin') {
      router.replace('/admin/dashboard');
    } else if (role === 'collector') {
      router.replace('/(tabs-collector)/dashboard');
    } else {
      router.replace('/(tabs-user)/home');
    }
  };

  const getRoleInfo = (role: UserRole) => {
    const info = {
      user: {
        icon: User,
        title: 'Warga',
        subtitle: 'Request pickup sampah',
        color: '#10B981',
        hint: 'warga@bingo.com',
      },
      collector: {
        icon: Briefcase,
        title: 'Petugas',
        subtitle: 'Kelola tugas pengangkutan',
        color: '#3B82F6',
        hint: 'sopir@bingo.com',
      },
      admin: {
        icon: Shield,
        title: 'Admin',
        subtitle: 'Monitoring & kontrol sistem',
        color: '#EF4444',
        hint: 'admin@bingo.com',
      },
    };
    return info[role];
  };

  return (
    <View className="flex-1">
      {/* Gradient Background */}
      <LinearGradient
        colors={['#0f2027', '#203a43', '#2c5364']}
        className="flex-1"
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1"
        >
          <ScrollView
            contentContainerStyle={{ flexGrow: 1 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View className="flex-1 items-center justify-center px-6 py-12">
              {/* Logo Section - Animated */}
              <SafeMotiView
                from={{ opacity: 0, translateY: -50 }}
                animate={{ opacity: 1, translateY: 0 }}
                transition={{ type: 'timing', duration: 800, delay: 100 }}
                className="items-center mb-12"
              >
                <View className="rounded-full p-8 mb-6 border-2 border-white/30"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    shadowColor: '#fff',
                    shadowOffset: { width: 0, height: 0 },
                    shadowOpacity: 0.3,
                    shadowRadius: 20,
                    elevation: 10,
                  }}
                >
                  <Trash2 size={72} color="#FFFFFF" strokeWidth={2.5} />
                </View>
                <Text className="text-white text-6xl font-bold mb-3 tracking-wider">
                  BinGo!
                </Text>
                <Text className="text-white/90 text-lg font-medium">
                  Smart Waste Management
                </Text>
                <Text className="text-white/60 text-sm mt-2">
                  Palembang 2026
                </Text>
              </SafeMotiView>

              {/* Role Selection Cards - Animated */}
              <View className="w-full">
                {(['user', 'collector', 'admin'] as UserRole[]).map((role, index) => {
                  const info = getRoleInfo(role);
                  const Icon = info.icon;
                  const isSelected = selectedRole === role;
                  
                  return (
                    <SafeMotiView
                      key={role}
                      from={{ opacity: 0, translateY: 50 }}
                      animate={{ opacity: 1, translateY: 0 }}
                      transition={{ 
                        type: 'timing', 
                        duration: 600, 
                        delay: 300 + (index * 150) 
                      }}
                      className="mb-4"
                    >
                      {/* Glassmorphism Card */}
                      <TouchableOpacity
                        onPress={() => handleRoleSelect(role)}
                        activeOpacity={0.7}
                        disabled={isLoading}
                        style={{
                          backgroundColor: isSelected 
                            ? 'rgba(255, 255, 255, 0.15)' 
                            : 'rgba(255, 255, 255, 0.1)',
                          borderRadius: 24,
                          borderWidth: 1,
                          borderColor: isSelected 
                            ? 'rgba(255, 255, 255, 0.3)' 
                            : 'rgba(255, 255, 255, 0.2)',
                          padding: 20,
                          shadowColor: '#000',
                          shadowOffset: { width: 0, height: 4 },
                          shadowOpacity: 0.3,
                          shadowRadius: 8,
                          elevation: 5,
                        }}
                      >
                        <View className="flex-row items-center">
                          <View
                            className="rounded-2xl p-4 mr-4"
                            style={{ 
                              backgroundColor: info.color + '40',
                              borderWidth: 1,
                              borderColor: info.color + '60',
                            }}
                          >
                            <Icon size={32} color={info.color} strokeWidth={2} />
                          </View>
                          <View className="flex-1">
                            <Text className="text-white text-xl font-bold mb-1">
                              {info.title}
                            </Text>
                            <Text className="text-white/70 text-sm">
                              {info.subtitle}
                            </Text>
                          </View>
                          <View className="bg-white/20 rounded-full px-4 py-2">
                            <ChevronRight size={20} color="#FFF" />
                          </View>
                        </View>

                        {/* Expandable Login Form */}
                        {isSelected && showLoginForm && (
                          <View className="mt-6 pt-6 border-t border-white/20">
                            {/* Demo Hint */}
                            <View className="bg-white/20 rounded-xl p-3 mb-4">
                              <Text className="text-white text-xs font-medium">
                                💡 Demo: {info.hint} / password123
                              </Text>
                            </View>

                            {/* Email Input */}
                            <View className="mb-4">
                              <Text className="text-white text-sm font-semibold mb-2">
                                Email
                              </Text>
                              <View 
                                className="flex-row items-center rounded-xl px-4 py-3"
                                style={{ backgroundColor: 'rgba(255, 255, 255, 0.2)' }}
                              >
                                <Mail size={20} color="#FFF" />
                                <TextInput
                                  value={email}
                                  onChangeText={setEmail}
                                  placeholder="email@example.com"
                                  placeholderTextColor="rgba(255, 255, 255, 0.5)"
                                  keyboardType="email-address"
                                  autoCapitalize="none"
                                  editable={!isLoading}
                                  className="flex-1 ml-3 text-white text-base"
                                />
                              </View>
                            </View>

                            {/* Password Input */}
                            <View className="mb-6">
                              <Text className="text-white text-sm font-semibold mb-2">
                                Password
                              </Text>
                              <View 
                                className="flex-row items-center rounded-xl px-4 py-3"
                                style={{ backgroundColor: 'rgba(255, 255, 255, 0.2)' }}
                              >
                                <Lock size={20} color="#FFF" />
                                <TextInput
                                  value={password}
                                  onChangeText={setPassword}
                                  placeholder="Minimal 6 karakter"
                                  placeholderTextColor="rgba(255, 255, 255, 0.5)"
                                  secureTextEntry
                                  editable={!isLoading}
                                  className="flex-1 ml-3 text-white text-base"
                                />
                              </View>
                            </View>

                            {/* Login Button */}
                            <TouchableOpacity
                              onPress={handleLogin}
                              disabled={isLoading}
                              className="rounded-xl py-4 flex-row items-center justify-center"
                              style={{
                                backgroundColor: isLoading 
                                  ? 'rgba(255, 255, 255, 0.3)' 
                                  : info.color,
                              }}
                            >
                              {isLoading ? (
                                <>
                                  <ActivityIndicator size="small" color="#FFF" />
                                  <Text className="text-white font-bold text-lg ml-3">
                                    Memproses...
                                  </Text>
                                </>
                              ) : (
                                <Text className="text-white font-bold text-lg">
                                  Masuk
                                </Text>
                              )}
                            </TouchableOpacity>
                          </View>
                        )}
                      </TouchableOpacity>
                    </SafeMotiView>
                  );
                })}
              </View>

              {/* Footer */}
              <SafeMotiView
                from={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ type: 'timing', duration: 800, delay: 1000 }}
                className="mt-12 items-center"
              >
                <Text className="text-white/50 text-xs">
                  Created by Haikal Syarif
                </Text>
                {isBiometricEnabled ? (
                  <View className="flex-row items-center mt-3">
                    <Fingerprint size={16} color="rgba(255,255,255,0.5)" />
                    <Text className="text-white/50 text-xs ml-2">
                      Biometric Login Enabled
                    </Text>
                  </View>
                ) : null}
              </SafeMotiView>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    </View>
  );
}
