import { useState, useEffect, useCallback } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, Image, Alert } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { AntDesign, FontAwesome, MaterialIcons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';

// Import từ file database.ts
import { 
  ItemEntity, 
  updateItemDoneStatusAsync, 
  deleteItemAsync 
} from '@/lib/database';

export default function TodoScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  
  const [items, setItems] = useState<ItemEntity[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const refetchItems = useCallback(async () => {
    try {
      const allItems = await db.getAllAsync<ItemEntity>('SELECT * FROM items ORDER BY id DESC');
      setItems(allItems);
    } catch (error) {
      console.error('Lỗi khi tải lại items:', error);
    }
  }, [db]);

  // Dùng useFocusEffect để tải lại dữ liệu mỗi khi quay lại màn hình này
  useFocusEffect(
    useCallback(() => {
      refetchItems();
    }, [refetchItems])
  );

  const toggleItemDone = async (id: number, currentDoneStatus: boolean) => {
    await updateItemDoneStatusAsync(db, id, !currentDoneStatus);
    await refetchItems();
  };

  const handleDeleteItem = async (id: number) => {
    await deleteItemAsync(db, id);
    await refetchItems();
  };

  const handleEditItem = (id: number, currentValue: string) => {
    Alert.alert("Chỉnh sửa", `Chức năng chỉnh sửa cho item "${currentValue}" chưa được cài đặt.`);
  };

  const filteredItems = items.filter(item =>
    item.value.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <AntDesign name="arrow-left" size={24} color="black" />
        </TouchableOpacity>
        <View style={styles.userInfo}>
          <Image source={{ uri: 'https://i.pravatar.cc/50' }} style={styles.userImage}/>
          <View>
            <Text style={styles.userName}>Hi Twinkle</Text>
            <Text style={styles.greeting}>Have a great day ahead</Text>
          </View>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <FontAwesome name="search" size={20} color="#ccc" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search"
          onChangeText={setSearchQuery}
          value={searchQuery}
        />
      </View>

      <ScrollView style={styles.listArea}>
        {filteredItems.map((item) => (
          <Item
            key={item.id}
            item={item}
            onToggleDone={toggleItemDone}
            onDelete={handleDeleteItem}
            onEdit={handleEditItem}
          />
        ))}
      </ScrollView>

      {/* Nút FAB giờ sẽ điều hướng đến màn hình add-task */}
      <View style={{position: 'absolute', bottom: 32, left: "42%",flex: 1, justifyContent: "center", width: "100%"}}>
        <TouchableOpacity style={styles.fab} onPress={() => router.push('/add-task')}>
            <AntDesign name="plus" size={30} color="white" />
        </TouchableOpacity>
      </View>
      
    </View>
  );
}

// Component Item giữ nguyên, có thể đặt trong cùng file hoặc tách ra
function Item({ item, onToggleDone, onDelete, onEdit }: {
  item: ItemEntity;
  onToggleDone: (id: number, currentDoneStatus: boolean) => void;
  onDelete: (id: number) => void;
  onEdit: (id: number, currentValue: string) => void;
}) {
    const { id, done, value } = item;
    return (
        <View style={[styles.itemWrapper, done && styles.itemWrapperDone]}>
            <TouchableOpacity onPress={() => onToggleDone(id, done)} style={styles.checkboxContainer}>
                {done ? <MaterialIcons name="check-box" size={24} color="#5DADE2" /> : <MaterialIcons name="check-box-outline-blank" size={24} color="#ccc" />}
            </TouchableOpacity>
            <Text style={[styles.itemText, done && styles.itemTextDone]}>{value}</Text>
            <View style={styles.itemActions}>
                {!done && <TouchableOpacity onPress={() => onDelete(id)} style={styles.deleteButton}><AntDesign name="delete" size={18} color="white" /></TouchableOpacity>}
                <TouchableOpacity onPress={() => onEdit(id, value)} style={styles.editButton}><FontAwesome name="pencil" size={18} color="#ccc" /></TouchableOpacity>
            </View>
        </View>
    );
}

// Styles (giữ nguyên từ file cũ)
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f7f7f7' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20, paddingTop: 50, backgroundColor: '#fff', borderBottomLeftRadius: 30, borderBottomRightRadius: 30, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 5, elevation: 5 },
  userInfo: { flexDirection: 'row', alignItems: 'center', marginLeft: 20 },
  userImage: { width: 50, height: 50, borderRadius: 25, marginRight: 15, borderWidth: 2, borderColor: '#eee' },
  userName: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  greeting: { fontSize: 14, color: '#666' },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 15, marginHorizontal: 20, marginTop: 20, paddingHorizontal: 15, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 3, elevation: 3 },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, fontSize: 16, color: '#333', height: 48 },
  listArea: { flex: 1, paddingTop: 10 },
  itemWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 15, padding: 15, marginVertical: 8, marginHorizontal: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 3, elevation: 3 },
  itemWrapperDone: { backgroundColor: '#e0f7fa', opacity: 0.8 },
  checkboxContainer: { padding: 5, marginRight: 10 },
  itemText: { flex: 1, fontSize: 16, color: '#333' },
  itemTextDone: { textDecorationLine: 'line-through', color: '#888' },
  itemActions: { flexDirection: 'row', alignItems: 'center' },
  deleteButton: { backgroundColor: '#ff4c4c', width: 30, height: 30, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginLeft: 10 },
  editButton: { width: 30, height: 30, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginLeft: 10 },
  fab: { width: 60, height: 60, alignItems: 'center', justifyContent: 'center',  backgroundColor: '#5DADE2', borderRadius: 30, elevation: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 4 },
});