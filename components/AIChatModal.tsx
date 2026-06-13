import { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from 'react-native';
import { X, Send, Bot } from 'lucide-react-native';
import { triggerLightImpact } from '@/utils/hapticsSafe';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

interface AIChatModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function AIChatModal({ visible, onClose }: AIChatModalProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Halo! Saya BinGo Assistant, pemandu pintar pengelolaan sampah Anda. Saya siap membantu menjelaskan fitur aplikasi ini.',
      sender: 'bot',
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    // Auto scroll to bottom when new message arrives
    if (scrollViewRef.current) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  const handleSend = () => {
    if (!inputText.trim()) return;

    triggerLightImpact();

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText.trim(),
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');

    // Generate bot response
    setTimeout(() => {
      const botResponse = generateBotResponse(inputText.trim().toLowerCase());
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: botResponse,
        sender: 'bot',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMessage]);
    }, 500);
  };

  const generateBotResponse = (input: string): string => {
    // BinGo Letsgo trigger
    if (input.toLowerCase().includes('bingo letsgo')) {
      return 'Lets Go! Pilih Bagian Mana yg ingin kamu ketahui?\n1. Cara Request Pickup sampah\n2. Cara Mengganti Password Akun\n3. Jenis jenis Sampah\n4. Jadwal pengambilan\n5. Cara Menghubungi Admin';
    }

    // Menu responses
    if (input === '1') {
      return 'Cara Request Pickup Sampah:\n\n1. Buka halaman Home\n2. Tap "Request Pickup"\n3. Pilih jenis sampah & timbang\n4. Ambil foto dengan kamera\n5. Konfirmasi lokasi\n6. Kirim request\n\nSopir akan segera datang! 🚛';
    }
    
    if (input === '2') {
      return 'Cara Mengganti Password:\n\n1. Hubungi Admin via WhatsApp/Email\n2. Minta Token Keamanan 6-digit\n3. Masuk ke menu "Lupa Password"\n4. Input email & token\n5. Buat password baru\n\nKeamanan akun terjamin! 🔐';
    }
    
    if (input === '3') {
      return 'Jenis-Jenis Sampah:\n\n🥬 Organik: Sisa makanan, daun\n♻️ Daur Ulang: Plastik, kertas, kaleng\n⚠️ B3: Baterai, obat, cairan kimia\n🗑️ Umum: Sampah campuran\n\nPilah sampah untuk lingkungan!';
    }
    
    if (input === '4') {
      return 'Jadwal Pengambilan:\n\n🌅 Pagi: 06:00 - 10:00\n🌞 Siang: 10:00 - 14:00\n🌇 Sore: 14:00 - 18:00\n\nRequest kapan saja, sopir siap 24/7!\nPrioritas: Bin penuh > Request user';
    }
    
    if (input === '5') {
      return 'Cara Menghubungi Admin:\n\n📱 WhatsApp: +62 811-1234-5678\n📧 Email: admin@bingo-palembang.id\n🕒 Jam Kerja: 08:00 - 17:00 WIB\n\nAdmin siap membantu Anda! 😊';
    }

    // Smart responses based on keywords
    if (input.includes('reset') || input.includes('lupa password')) {
      return 'Untuk reset password, silakan hubungi Admin untuk mendapatkan Token Keamanan 6-digit. Admin akan mengirimkan token melalui WhatsApp atau Email. 🔐';
    }

    if (input.includes('poin') || input.includes('point')) {
      return 'BinGo Points adalah sistem reward kami! Anda mendapat poin setiap kali:\n\n✅ Request pickup: +10 poin\n♻️ Sampah recyclable: +5 bonus\n🌱 Sampah organik: +3 bonus\n🔴 Bin kritis: +15 poin\n\nKumpulkan poin untuk naik level! 🏆';
    }

    if (input.includes('tong') || input.includes('bin') || input.includes('sampah penuh')) {
      return 'Untuk melaporkan tong sampah penuh:\n\n1. Buka halaman Map 🗺️\n2. Pilih tong sampah yang penuh\n3. Atau gunakan tombol "Request Pickup" di Home\n4. Sopir akan segera ditugaskan!\n\nSmart bin kami otomatis memberi alert saat ≥90% penuh. 🚨';
    }

    if (input.includes('sopir') || input.includes('collector') || input.includes('driver')) {
      return 'Sopir kami adalah pahlawan lingkungan! 🦸\n\nMereka menggunakan fitur:\n• Dashboard dengan task prioritas\n• Route mapping untuk navigasi efisien\n• Double photo verification (before/after)\n• Real-time tracking\n\nSemua untuk layanan terbaik! 🚛♻️';
    }

    if (input.includes('offline') || input.includes('tidak ada internet')) {
      return 'Jangan khawatir! BinGO bekerja offline! 📡\n\nFitur Offline-First:\n✅ Request pickup saat offline\n✅ Data tersimpan di queue\n✅ Auto-sync saat online kembali\n\nAnda akan melihat banner merah di atas saat offline. 🔴';
    }

    if (input.includes('jadwal') || input.includes('schedule')) {
      return 'Jadwal pengambilan sampah:\n\n📅 Senin-Jumat: 07:00 - 17:00\n📅 Sabtu: 07:00 - 12:00\n📅 Minggu: Libur\n\nUntuk darurat, gunakan fitur Request Pickup kapan saja! Sopir terdekat akan ditugaskan. ⚡';
    }

    if (input.includes('jenis sampah') || input.includes('kategori')) {
      return 'Jenis sampah yang kami kelola:\n\n🌱 Organic - Sisa makanan, daun\n♻️ Recyclable - Plastik, kertas, logam\n⚠️ B3/Hazardous - Baterai, elektronik\n🗑️ General - Sampah umum lainnya\n\nPilih jenis dengan benar untuk poin maksimal! 💯';
    }

    if (input.includes('foto') || input.includes('verifikasi')) {
      return 'Sistem verifikasi foto untuk transparansi! 📸\n\nSopir wajib foto:\n1️⃣ Before: Sebelum ambil sampah\n2️⃣ After: Setelah ambil sampah\n\nIni memastikan sampah Anda benar-benar diambil dengan baik. Anda juga bisa lihat foto di History! ✅';
    }

    if (input.includes('level') || input.includes('rank')) {
      return 'Level BinGO Anda:\n\n🥉 Bronze: 0-100 poin\n🥈 Silver: 100-500 poin\n🥇 Gold: 500-1000 poin\n💎 Platinum: 1000+ poin\n\nLevel lebih tinggi = lebih banyak benefit! Keep going! 🚀';
    }

    if (input.includes('halo') || input.includes('hai') || input.includes('hello') || input.includes('hi')) {
      return 'Halo! 👋 Senang bisa membantu Anda hari ini. Ada pertanyaan seputar BinGO atau pengelolaan sampah? Tanya saja! 💚';
    }

    if (input.includes('terima kasih') || input.includes('thanks') || input.includes('makasih')) {
      return 'Sama-sama! 😊 Senang bisa membantu. Jangan ragu untuk bertanya lagi kapan saja. Mari bersama jaga lingkungan! 🌍♻️';
    }

    // Default response
    return 'Saya AI Assistant BinGO. Saya bisa membantu Anda dengan:\n\n• Cara request pickup sampah\n• Informasi BinGO Points & Level\n• Reset password & keamanan\n• Jenis-jenis sampah\n• Jadwal pengambilan\n• Fitur offline mode\n• Dan masih banyak lagi!\n\nAda yang bisa saya bantu? 🤖💚';
  };

  const handleClose = () => {
    triggerLightImpact();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1 bg-gray-50"
      >
        {/* Header */}
        <View className="bg-emerald-600 pt-12 pb-4 px-4 shadow-md">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center flex-1">
              <View className="bg-white/20 p-2 rounded-full mr-3">
                <Bot size={24} color="white" />
              </View>
              <View>
                <Text className="text-white font-bold text-lg">BinGo Assistant</Text>
                <Text className="text-emerald-100 text-xs">Always here to help 🤖</Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={handleClose}
              className="bg-white/20 p-2 rounded-full"
              activeOpacity={0.7}
            >
              <X size={24} color="white" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Messages */}
        <ScrollView
          ref={scrollViewRef}
          className="flex-1 px-4 py-4"
          contentContainerStyle={{ paddingBottom: 20 }}
          keyboardShouldPersistTaps="handled"
        >
          {messages.map((message) => (
            <View
              key={message.id}
              className={`mb-3 ${
                message.sender === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <View
                className={`max-w-[80%] p-3 rounded-2xl ${
                  message.sender === 'user'
                    ? 'bg-emerald-600 rounded-tr-sm'
                    : 'bg-white rounded-tl-sm shadow-sm'
                }`}
              >
                <Text
                  className={`text-sm ${
                    message.sender === 'user' ? 'text-white' : 'text-gray-800'
                  }`}
                >
                  {message.text}
                </Text>
                <Text
                  className={`text-xs mt-1 ${
                    message.sender === 'user' ? 'text-emerald-100' : 'text-gray-400'
                  }`}
                >
                  {message.timestamp.toLocaleTimeString('id-ID', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
              </View>
            </View>
          ))}
        </ScrollView>

        {/* Input */}
        <View className="bg-white border-t border-gray-200 px-4 py-3 shadow-lg">
          <View className="flex-row items-center bg-gray-100 rounded-full px-4 py-2">
            <TextInput
              value={inputText}
              onChangeText={setInputText}
              placeholder="Ketik pesan..."
              placeholderTextColor="#9CA3AF"
              className="flex-1 text-gray-800 text-sm"
              multiline
              maxLength={500}
              onSubmitEditing={handleSend}
              returnKeyType="send"
            />
            <TouchableOpacity
              onPress={handleSend}
              disabled={!inputText.trim()}
              className={`ml-2 p-2 rounded-full ${
                inputText.trim() ? 'bg-emerald-600' : 'bg-gray-300'
              }`}
              activeOpacity={0.7}
            >
              <Send size={20} color="white" />
            </TouchableOpacity>
          </View>
          <Text className="text-xs text-gray-400 text-center mt-2">
            AI-powered by BinGO • Intelligent waste management
          </Text>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
