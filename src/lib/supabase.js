import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const AuthStore = {
  store: new Map(),
  getItem: (key) => AuthStore.store.get(key) || null,
  setItem: (key, value) => {
    AuthStore.store.set(key, value);
    AsyncStorage.setItem(key, String(value)).catch(e => console.log('AsyncStorage set error:', e));
  },
  removeItem: (key) => {
    AuthStore.store.delete(key);
    AsyncStorage.removeItem(key).catch(e => console.log('AsyncStorage remove error:', e));
  },
  init: async () => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      if (keys.length > 0) {
        const values = await AsyncStorage.multiGet(keys);
        values.forEach(([key, value]) => {
          if (value !== null) {
            AuthStore.store.set(key, value);
          }
        });
      }
    } catch (e) {
      console.log('AsyncStorage init error:', e);
    }
  }
};

const supabaseUrl = 'https://tpsseozcdntqugdlbrvb.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRwc3Nlb3pjZG50cXVnZGxicnZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA5MjA0NTcsImV4cCI6MjA5NjQ5NjQ1N30.Nsy1xdro0jf3GJ-a7v3TPVIL3u7bySpLjnGs2eVE5i4';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
export const getSecret = async (key) => {
  const { data, error } = await supabase
    .from('secrets')
    .select('value')
    .eq('key', key)
    .single();
  if (error) {
    console.error('Supabase secret fetch error', error);
    return null;
  }
  return data?.value || null;
};

