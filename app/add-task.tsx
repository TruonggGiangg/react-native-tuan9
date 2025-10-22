import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image, SafeAreaView } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { useRouter } from 'expo-router';
import { addItemAsync } from '@/lib/database';
import { AntDesign } from '@expo/vector-icons';

export default function AddTaskScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const [job, setJob] = useState('');

  const handleFinish = async () => {
    if (job.trim() !== '') {
      await addItemAsync(db, job.trim());
      router.back(); 
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header tùy chỉnh */}
      <View style={styles.header}>
        <View style={styles.userInfo}>
          <Image source={{ uri: 'https://i.pravatar.cc/40' }} style={styles.userImage} />
          <View>
            <Text style={styles.userName}>Hi Twinkle</Text>
            <Text style={styles.greeting}>Have a great day ahead</Text>
          </View>
        </View>
        <TouchableOpacity onPress={() => router.back()}>
          <AntDesign name="close" size={24} color="black" />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>ADD YOUR JOB</Text>
        <TextInput
          style={styles.input}
          placeholder="input your job"
          value={job}
          onChangeText={setJob}
          placeholderTextColor="#999"
        />
        <TouchableOpacity style={styles.button} onPress={handleFinish}>
          <Text style={styles.buttonText}>FINISH</Text>
          <AntDesign name="arrow-right" size={20} color="white" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
// Lưu ý: Image `notepad.png` cần được đặt trong thư mục `assets/images`
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, paddingTop: 50 },
  userInfo: { flexDirection: 'row', alignItems: 'center' },
  userImage: { width: 40, height: 40, borderRadius: 20, marginRight: 10 },
  userName: { fontSize: 16, fontWeight: 'bold' },
  greeting: { fontSize: 12, color: '#666' },
  content: { flex: 1, alignItems: 'center', padding: 20, paddingTop: 40 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#333', marginBottom: 30 },
  input: { width: '100%', height: 50, backgroundColor: '#f0f4f7', borderRadius: 10, paddingHorizontal: 15, fontSize: 16, borderWidth: 1, borderColor: '#ddd', marginBottom: 40 },
  notepadImage: { width: 150, height: 150, resizeMode: 'contain', marginBottom: 'auto' },
  button: { width: '100%', height: 50, backgroundColor: '#5DADE2', borderRadius: 10, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 20 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginRight: 10 },
});