import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '@env';
import AsyncStorage from '@react-native-async-storage/async-storage';
import 'react-native-url-polyfill/auto';
import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import { decode } from 'base64-arraybuffer';

console.log('Supabase Config:', {
  url: SUPABASE_URL ? 'Loaded' : 'Missing',
  key: SUPABASE_ANON_KEY ? 'Loaded' : 'Missing'
});

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: false,
    persistSession: false,
    detectSessionInUrl: false,
  },
});

// ✅ Device ID management - SINGLE consistent ID per device
export const getDeviceId = async () => {
  try {
    let deviceId = await AsyncStorage.getItem('device_id');
    if (!deviceId) {
      // Generate a consistent device ID that never changes
      deviceId = `device_${Platform.OS}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      await AsyncStorage.setItem('device_id', deviceId);
      console.log('📱 Generated NEW device ID:', deviceId);
    } else {
      console.log('📱 Using EXISTING device ID:', deviceId);
    }
    return deviceId;
  } catch (error) {
    console.error('Error getting device ID:', error);
    return 'unknown_device';
  }
};

// ✅ Get current logged in user for this specific device
export const getCurrentLoggedInUser = async () => {
  try {
    const deviceId = await getDeviceId();
    console.log('🔍 Checking for user logged in on device:', deviceId);
    
    const { data: users, error } = await supabase
      .from('registered')
      .select('*')
      .eq('device_id', deviceId)
      .eq('is_logged_in', true)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        console.log('ℹ️ No user logged in on this device');
        return null;
      }
      console.error('❌ Error fetching logged in user:', JSON.stringify(error, null, 2));
      return null;
    }

    console.log('✅ User logged in on this device:', users?.name);
    return users;
  } catch (error) {
    console.error('Error in getCurrentLoggedInUser:', error);
    return null;
  }
};

// ✅ Logout user from this specific device
export const logoutUserFromDevice = async (empId = null) => {
  try {
    const deviceId = await getDeviceId();
    
    let query = supabase
      .from('registered')
      .update({ 
        is_logged_in: false,
        device_id: null,
        last_logout: new Date().toISOString()
      })
      .eq('device_id', deviceId);

    if (empId) {
      query = query.eq('emp_id', empId);
    }

    const { error } = await query;

    if (error) {
      console.error('Error logging out user:', error);
      return false;
    }

    console.log('✅ User logged out from device:', deviceId);
    return true;
  } catch (error) {
    console.error('Error in logoutUserFromDevice:', error);
    return false;
  }
};



export const uploadToSupabase = async (bucketName, imageUri, empId, userName) => {
  try {
    if (!imageUri) {
      console.log('No image URI provided');
      return null;
    }

    console.log(`🚀 Starting image upload to Storage bucket: ${bucketName}`);
    
    // Read the file as a base64 string
    const encoding = FileSystem?.EncodingType?.Base64 || 'base64';
    const base64 = await FileSystem.readAsStringAsync(imageUri, {
      encoding,
    });

    const timestamp = Date.now();
    const cleanUserName = (userName || 'unknown').replace(/[^a-zA-Z0-9]/g, '_');
    const ext = imageUri.substring(imageUri.lastIndexOf('.') + 1) || 'jpg';
    const fileName = `${empId || 'EMP'}_${cleanUserName}_${timestamp}.${ext}`;
    
    // We determine content type from extension
    let contentType = 'image/jpeg';
    if (ext.toLowerCase() === 'png') contentType = 'image/png';
    else if (ext.toLowerCase() === 'webp') contentType = 'image/webp';

    // Decode base64 to ArrayBuffer for Supabase Storage
    const arrayBuffer = decode(base64);

    const { data, error } = await supabase.storage
      .from(bucketName)
      .upload(fileName, arrayBuffer, {
        contentType,
        cacheControl: '3600',
        upsert: true,
      });

    if (error) {
      console.error(`❌ Storage Error [${bucketName}]:`, error);
      throw error;
    }

    console.log(`✅ Upload successful: ${data.path}`);

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from(bucketName)
      .getPublicUrl(fileName);

    return publicUrl;
  } catch (error) {
    console.error(`🔴 CRITICAL: Upload failed for bucket ${bucketName}:`, error);
    throw new Error(`Image upload failed: ${error.message}`);
  }
};

// ✅ Get image from database by ID
export const getImageFromDatabase = async (imageId) => {
  try {
    const { data, error } = await supabase
      .from('image_url')
      .select('image_data, mime_type, file_name')
      .eq('id', imageId)
      .single();

    if (error) {
      console.error('Error fetching image from database:', error);
      return null;
    }

    if (data) {
      return `data:${data.mime_type};base64,${data.image_data}`;
    }

    return null;
  } catch (error) {
    console.error('Error in getImageFromDatabase:', error);
    return null;
  }
};

// ✅ Delete image from database by ID
export const deleteImageFromDatabase = async (imageId) => {
  try {
    const { error } = await supabase
      .from('image_url')
      .delete()
      .eq('id', imageId);

    if (error) {
      console.error('Error deleting image from database:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error in deleteImageFromDatabase:', error);
    return false;
  }
};
