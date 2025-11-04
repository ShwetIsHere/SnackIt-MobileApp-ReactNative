import React, { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Modal, Animated, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

interface StoreItem {
  id: string;
  name: string;
  category: string;
  price: number;
  image: string;
  unit: string;
  stock: number;
}

interface CartItem extends StoreItem {
  quantity: number;
}

interface Order {
  id: string;
  items: CartItem[];
  total: number;
  savings: number;
  date: string;
}

const CART_KEY = '@meghamart_cart';
const ORDERS_KEY = '@meghamart_orders';
const INVENTORY_KEY = '@meghamart_inventory';

const initialInventory: StoreItem[] = [
  { id: '1', name: 'Tomatoes', category: 'Vegetables', price: 40, image: 'https://images.unsplash.com/photo-1546470427-227e50f5dee5?w=400', unit: 'kg', stock: 50 },
  { id: '2', name: 'Potatoes', category: 'Vegetables', price: 30, image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400', unit: 'kg', stock: 100 },
  { id: '3', name: 'Onions', category: 'Vegetables', price: 35, image: 'https://images.unsplash.com/photo-1508747703725-719777637510?w=400', unit: 'kg', stock: 80 },
  { id: '4', name: 'Carrots', category: 'Vegetables', price: 45, image: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=400', unit: 'kg', stock: 60 },
  { id: '5', name: 'Cabbage', category: 'Vegetables', price: 25, image: 'https://images.unsplash.com/photo-1594282486552-05b4d80fbb9f?w=400', unit: 'kg', stock: 40 },
  { id: '6', name: 'Apples', category: 'Fruits', price: 120, image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400', unit: 'kg', stock: 45 },
  { id: '7', name: 'Bananas', category: 'Fruits', price: 50, image: 'https://images.unsplash.com/photo-1603833665858-e61d17a86224?w=400', unit: 'dozen', stock: 70 },
  { id: '8', name: 'Oranges', category: 'Fruits', price: 80, image: 'https://images.unsplash.com/photo-1580052614034-c55d20bfee3b?w=400', unit: 'kg', stock: 55 },
  { id: '9', name: 'Grapes', category: 'Fruits', price: 90, image: 'https://images.unsplash.com/photo-1537640538966-79f369143f8f?w=400', unit: 'kg', stock: 35 },
  { id: '10', name: 'Mangoes', category: 'Fruits', price: 150, image: 'https://images.unsplash.com/photo-1605527187253-8d1ba7133c96?w=400', unit: 'kg', stock: 25 },
  { id: '11', name: 'Milk', category: 'Dairy', price: 60, image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400', unit: 'liter', stock: 120 },
  { id: '12', name: 'Cheese', category: 'Dairy', price: 200, image: 'https://images.unsplash.com/photo-1452195100486-9cc805987862?w=400', unit: '500g', stock: 30 },
  { id: '13', name: 'Yogurt', category: 'Dairy', price: 50, image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400', unit: '500g', stock: 65 },
  { id: '14', name: 'Rice', category: 'Grains', price: 70, image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400', unit: 'kg', stock: 200 },
  { id: '15', name: 'Wheat Flour', category: 'Grains', price: 45, image: 'https://images.unsplash.com/photo-1628625698540-c23b3e5f9cda?w=400', unit: 'kg', stock: 150 },
  { id: '16', name: 'Lentils', category: 'Grains', price: 100, image: 'https://images.unsplash.com/photo-1596797882870-8c33deeabe0d?w=400', unit: 'kg', stock: 90 },
  { id: '17', name: 'Turmeric', category: 'Spices', price: 180, image: 'https://images.unsplash.com/photo-1615485500834-bc10199bc768?w=400', unit: '100g', stock: 40 },
  { id: '18', name: 'Chili Powder', category: 'Spices', price: 120, image: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=400', unit: '100g', stock: 50 },
  { id: '19', name: 'Cumin', category: 'Spices', price: 150, image: 'https://images.unsplash.com/photo-1596040033229-a0b0b7a7e626?w=400', unit: '100g', stock: 35 },
  { id: '20', name: 'Coriander', category: 'Spices', price: 80, image: 'https://images.unsplash.com/photo-1599639957043-f3aa5c986398?w=400', unit: '100g', stock: 45 },
];

export default function StoreScreen() {
  const [inventory, setInventory] = useState<StoreItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [showOrders, setShowOrders] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const scrollY = useRef(new Animated.Value(0)).current;

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [cartData, ordersData, inventoryData] = await Promise.all([
        AsyncStorage.getItem(CART_KEY), AsyncStorage.getItem(ORDERS_KEY), AsyncStorage.getItem(INVENTORY_KEY)
      ]);
      if (cartData) setCart(JSON.parse(cartData));
      if (ordersData) setOrders(JSON.parse(ordersData));
      if (inventoryData) { setInventory(JSON.parse(inventoryData)); } else { setInventory(initialInventory); await AsyncStorage.setItem(INVENTORY_KEY, JSON.stringify(initialInventory)); }
    } catch (error) { console.error('Error:', error); setInventory(initialInventory); }
  };

  const saveCart = async (newCart: CartItem[]) => { try { await AsyncStorage.setItem(CART_KEY, JSON.stringify(newCart)); setCart(newCart); } catch (error) { console.error('Error:', error); } };

  const addToCart = (item: StoreItem) => {
    const existingItem = cart.find((i) => i.id === item.id);
    if (existingItem) { saveCart(cart.map((i) => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i)); } else { saveCart([...cart, { ...item, quantity: 1 }]); }
  };

  const removeFromCart = (itemId: string) => {
    const existingItem = cart.find((i) => i.id === itemId);
    if (existingItem && existingItem.quantity > 1) { saveCart(cart.map((i) => i.id === itemId ? { ...i, quantity: i.quantity - 1 } : i)); } else { saveCart(cart.filter((i) => i.id !== itemId)); }
  };

  const placeOrder = async () => {
    try {
      const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const savings = subtotal * 0.1; const total = subtotal - savings;
      const newOrder: Order = { id: Date.now().toString(), items: [...cart], total, savings, date: new Date().toLocaleDateString() };
      const updatedInventory = inventory.map((item) => { const cartItem = cart.find((c) => c.id === item.id); if (cartItem) { return { ...item, stock: item.stock - cartItem.quantity }; } return item; });
      const newOrders = [newOrder, ...orders];
      await AsyncStorage.setItem(ORDERS_KEY, JSON.stringify(newOrders)); await AsyncStorage.setItem(INVENTORY_KEY, JSON.stringify(updatedInventory)); await AsyncStorage.removeItem(CART_KEY);
      setOrders(newOrders); setInventory(updatedInventory); setCart([]); setShowCart(false); alert('Order placed successfully! ');
    } catch (error) { console.error('Error:', error); alert('Failed to place order.'); }
  };

  const categories = ['All', ...Array.from(new Set(inventory.map((item) => item.category)))];
  const filteredInventory = inventory.filter((item) => { const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()); const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory; return matchesSearch && matchesCategory && item.stock > 0; });
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartSavings = cartTotal * 0.1; const cartFinal = cartTotal - cartSavings;

  const compactHeaderOpacity = scrollY.interpolate({ inputRange: [84, 104], outputRange: [0, 1], extrapolate: 'clamp' });
  const fullHeaderOpacity = scrollY.interpolate({ inputRange: [64, 84], outputRange: [1, 0], extrapolate: 'clamp' });

  return (
    <View className="flex-1 bg-black">
      <Animated.View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 56, backgroundColor: '#000', borderBottomWidth: 1, borderBottomColor: '#1f2937', opacity: compactHeaderOpacity, zIndex: 10, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 8 }}>
        <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#10b981', flex: 1 }}>🛒 MeghaMart</Text>
        <TouchableOpacity onPress={() => setShowOrders(true)} style={{ marginLeft: 12 }}><Ionicons name="receipt-outline" size={24} color="#10b981" /></TouchableOpacity>
      </Animated.View>

      <Animated.ScrollView className="flex-1" onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: false })} scrollEventThrottle={16}>
        <Animated.View style={{ opacity: fullHeaderOpacity }} className="bg-black pt-9 pb-4 px-4 border-b border-gray-800">
          <View className="flex-row justify-between items-center mb-4">
            <View>
              <Text className="text-white text-2xl font-bold">🛒 MeghaMart</Text>
              <Text className="text-gray-400 text-xs mt-1">Instant Grocery Delivery</Text>
            </View>
            <TouchableOpacity onPress={() => setShowOrders(true)}><Ionicons name="receipt-outline" size={28} color="#10b981" /></TouchableOpacity>
          </View>
          <View className="bg-gray-900 border border-gray-800 rounded-lg px-4 py-2 flex-row items-center">
            <Ionicons name="search" size={20} color="#6b7280" />
            <TextInput className="flex-1 ml-2 text-base text-white" placeholder="Search groceries..." value={searchQuery} onChangeText={setSearchQuery} placeholderTextColor="#6b7280" />
            {searchQuery.length > 0 && (<TouchableOpacity onPress={() => setSearchQuery('')}><Ionicons name="close-circle" size={20} color="#6b7280" /></TouchableOpacity>)}
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-3">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <TouchableOpacity key={cat} onPress={() => setSelectedCategory(cat)} className={isSelected ? 'mr-2 px-4 py-2 rounded-full bg-emerald-600' : 'mr-2 px-4 py-2 rounded-full bg-gray-900 border border-gray-800'}>
                  <Text className={isSelected ? 'font-semibold text-white' : 'font-semibold text-gray-400'}>{cat}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </Animated.View>

        <View className="p-4">
          <Text className="text-xl font-bold mb-3 text-white">{selectedCategory === 'All' ? 'All Products' : selectedCategory}</Text>
          <View className="flex-row flex-wrap justify-between">
            {filteredInventory.map((item) => {
              const inCart = cart.find((c) => c.id === item.id);
              return (
                <View key={item.id} className="w-[48%] bg-gray-900 border border-gray-800 rounded-lg overflow-hidden mb-3">
                  <Image source={{ uri: item.image }} className="w-full h-32 bg-gray-800" resizeMode="cover" />
                  <View className="p-3">
                    <Text className="font-semibold text-white text-sm" numberOfLines={1}>{item.name}</Text>
                    <Text className="text-xs text-gray-500 mb-1">{item.category}</Text>
                    <Text className="text-emerald-500 font-bold text-lg mb-1">₹{item.price}/{item.unit}</Text>
                    <Text className="text-xs text-gray-600 mb-2">Stock: {item.stock}</Text>
                    {inCart ? (
                      <View className="flex-row items-center justify-between bg-emerald-950 border border-emerald-800 rounded-lg p-1">
                        <TouchableOpacity onPress={() => removeFromCart(item.id)} className="bg-emerald-600 rounded-lg px-3 py-1"><Text className="text-white font-bold">-</Text></TouchableOpacity>
                        <Text className="font-bold text-emerald-400">{inCart.quantity}</Text>
                        <TouchableOpacity onPress={() => addToCart(item)} className="bg-emerald-600 rounded-lg px-3 py-1"><Text className="text-white font-bold">+</Text></TouchableOpacity>
                      </View>
                    ) : (
                      <TouchableOpacity onPress={() => addToCart(item)} className="bg-emerald-600 rounded-lg py-2"><Text className="text-white font-semibold text-center text-sm">Add to Cart</Text></TouchableOpacity>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      </Animated.ScrollView>

      {cart.length > 0 && (
        <TouchableOpacity onPress={() => setShowCart(true)} style={{ position: 'absolute', right: 16, bottom: 70, width: 56, height: 56, borderRadius: 28, backgroundColor: '#10b981', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 4, elevation: 8, zIndex: 20 }}>
          <Ionicons name="cart" size={28} color="white" />
          <View style={{ position: 'absolute', top: -4, right: -4, backgroundColor: '#ef4444', borderRadius: 10, width: 20, height: 20, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ color: 'white', fontSize: 12, fontWeight: 'bold' }}>{cart.reduce((sum, item) => sum + item.quantity, 0)}</Text>
          </View>
        </TouchableOpacity>
      )}

      <Modal visible={showCart} animationType="slide" transparent>
        <View className="flex-1 bg-black/80 justify-end">
          <View className="bg-gray-900 border-t-2 border-emerald-600 rounded-t-3xl p-5 max-h-[80%]">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-2xl font-bold text-white">Your Cart</Text>
              <TouchableOpacity onPress={() => setShowCart(false)}><Ionicons name="close-circle" size={32} color="#6b7280" /></TouchableOpacity>
            </View>
            <ScrollView className="mb-4">
              {cart.map((item) => (
                <View key={item.id} className="flex-row items-center justify-between bg-gray-800 border border-gray-700 rounded-lg p-3 mb-2">
                  <View className="flex-row items-center flex-1">
                    <Image source={{ uri: item.image }} className="w-16 h-16 rounded-lg bg-gray-700 mr-3" resizeMode="cover" />
                    <View className="flex-1">
                      <Text className="font-semibold text-white">{item.name}</Text>
                      <Text className="text-emerald-500 font-bold">₹{item.price} × {item.quantity}</Text>
                    </View>
                  </View>
                  <View className="flex-row items-center">
                    <TouchableOpacity onPress={() => removeFromCart(item.id)} className="bg-red-600 rounded-lg px-3 py-1 mr-2"><Text className="text-white font-bold">-</Text></TouchableOpacity>
                    <Text className="font-bold text-lg text-white mr-2">{item.quantity}</Text>
                    <TouchableOpacity onPress={() => addToCart(item)} className="bg-emerald-600 rounded-lg px-3 py-1"><Text className="text-white font-bold">+</Text></TouchableOpacity>
                  </View>
                </View>
              ))}
            </ScrollView>
            <View className="bg-gray-800 border border-gray-700 rounded-lg p-4 mb-4">
              <View className="flex-row justify-between mb-2"><Text className="text-gray-400">Subtotal:</Text><Text className="font-semibold text-white">₹{cartTotal.toFixed(2)}</Text></View>
              <View className="flex-row justify-between mb-2"><Text className="text-emerald-500">Savings (10%):</Text><Text className="font-semibold text-emerald-500">-₹{cartSavings.toFixed(2)}</Text></View>
              <View className="border-t border-gray-700 pt-2 flex-row justify-between"><Text className="font-bold text-lg text-white">Total:</Text><Text className="font-bold text-lg text-emerald-500">₹{cartFinal.toFixed(2)}</Text></View>
            </View>
            <TouchableOpacity onPress={placeOrder} className="bg-emerald-600 rounded-lg py-4"><Text className="text-white text-center font-bold text-lg">Place Order</Text></TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={showOrders} animationType="slide" transparent>
        <View className="flex-1 bg-black/80 justify-end">
          <View className="bg-gray-900 border-t-2 border-emerald-600 rounded-t-3xl p-5 max-h-[80%]">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-2xl font-bold text-white">Order History</Text>
              <TouchableOpacity onPress={() => setShowOrders(false)}><Ionicons name="close-circle" size={32} color="#6b7280" /></TouchableOpacity>
            </View>
            <ScrollView>
              {orders.length === 0 ? (
                <View className="items-center py-10"><Text className="text-gray-400 text-lg">No orders yet</Text><Text className="text-gray-500">Start shopping!</Text></View>
              ) : (
                orders.map((order) => (
                  <View key={order.id} className="bg-gray-800 border border-gray-700 rounded-lg p-4 mb-3">
                    <View className="flex-row justify-between mb-2"><Text className="font-bold text-white">Order #{order.id.slice(-6)}</Text><Text className="text-gray-400">{order.date}</Text></View>
                    {order.items.map((item) => (
                      <View key={item.id} className="flex-row items-center mb-2">
                        <Image source={{ uri: item.image }} className="w-12 h-12 rounded-lg bg-gray-700 mr-2" resizeMode="cover" />
                        <Text className="text-gray-400 text-sm flex-1">{item.name} × {item.quantity}</Text>
                      </View>
                    ))}
                    <View className="border-t border-gray-700 mt-2 pt-2 flex-row justify-between"><Text className="text-emerald-500 font-semibold">Saved: ₹{order.savings.toFixed(2)}</Text><Text className="font-bold text-white">Total: ₹{order.total.toFixed(2)}</Text></View>
                  </View>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}