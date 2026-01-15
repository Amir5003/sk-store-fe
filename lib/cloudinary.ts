import api from '@/services/api';

/**
 * Upload image to Cloudinary via backend API
 * @param file - The image file to upload
 * @returns Promise with the uploaded image URL
 */
export const uploadToCloudinary = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append('image', file);

  try {
    const response = await api.post('/upload/image', formData);

    return response.data.url;
  } catch (error: any) {
    console.error('Upload error:', error);
    throw new Error(error.message || 'Failed to upload image');
  }
};

/**
 * Upload multiple images to Cloudinary via backend API
 * @param files - Array of image files to upload
 * @returns Promise with array of uploaded image URLs
 */
export const uploadMultipleToCloudinary = async (files: File[]): Promise<string[]> => {
  const formData = new FormData();
  files.forEach(file => {
    formData.append('images', file);
  });

  try {
    const response = await api.post('/upload/images', formData);

    return response.data.images.map((img: any) => img.url);
  } catch (error: any) {
    console.error('Multiple upload error:', error);
    throw new Error(error.message || 'Failed to upload images');
  }
};
