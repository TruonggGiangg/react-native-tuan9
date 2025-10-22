import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { SQLiteProvider } from 'expo-sqlite';
import { migrateDbIfNeeded } from '@/lib/database'; // Import từ file mới

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    // Bọc toàn bộ ứng dụng trong SQLiteProvider
    <SQLiteProvider databaseName="db.db" onInit={migrateDbIfNeeded}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack>
          {/* Màn hình chào mừng */}
          <Stack.Screen name="index" options={{ headerShown: false }} />
          
          {/* Màn hình danh sách Todo */}
          <Stack.Screen name="todo" options={{ headerShown: false }} />
          
          {/* Màn hình thêm Task (dạng modal) */}
          <Stack.Screen 
            name="add-task" 
            options={{ 
              presentation: 'modal', 
              headerShown: false, // Ẩn header mặc định
            }} 
          />
        </Stack>
        <StatusBar style="auto" />
      </ThemeProvider>
    </SQLiteProvider>
  );
}