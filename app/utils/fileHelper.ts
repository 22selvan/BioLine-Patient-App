import RNFS from 'react-native-fs';
import { Asset } from 'react-native-image-picker';
import { Platform } from 'react-native';

const IMAGES_DIR = `${RNFS.DocumentDirectoryPath}/images`;

/**
 * Ensure the persistent images directory exists.
 */
const ensureImageDirExists = async () => {
  const exists = await RNFS.exists(IMAGES_DIR);
  if (!exists) {
    await RNFS.mkdir(IMAGES_DIR);
  }
};

/**
 * Copies an image to the persistent DocumentDirectoryPath/images folder.
 */
export const copyImageToDocument = async (image: Asset): Promise<Asset> => {
  if (!image.uri) throw new Error('Invalid image URI');
 console.log('Copied image to:before', image);
  await ensureImageDirExists();

  const fileName = `image_${Date.now()}.jpg`;
  const destPath = `${IMAGES_DIR}/${fileName}`;

  const sourcePath =
    Platform.OS === 'ios' ? image.uri.replace('file://', '') : image.uri;

  await RNFS.copyFile(sourcePath, destPath);
  console.log('Copied image to:', {
    ...image,
    uri: `file://${destPath}`,
    fileName,
    type: 'image/jpeg',
  });

  return {
    ...image,
    uri: `file://${destPath}`,
    fileName,
    type: 'image/jpeg',
  };
};

/**
 * Deletes a specific image from DocumentDirectoryPath/images.
 */
export const deleteDocumentImage = async (image: Asset): Promise<void> => {
  if (!image.uri) {
    console.warn('No URI found on image');
    return;
  }

  const filePath = image.uri.replace('file://', '');
  console.log('Attempting to delete file:', filePath);

  try {
    const exists = await RNFS.exists(filePath);
    console.log('File exists?', exists);

    if (exists) {
      await RNFS.unlink(filePath);
      console.log(`Deleted file: ${filePath}`);
    } else {
      console.warn(`File not found: ${filePath}`);
    }
  } catch (error) {
    console.warn('Failed to delete document image:', error);
  }
};

/**
 * Returns all saved image files from the images folder.
 */
export const getAllSavedImages = async (): Promise<Asset[]> => {
  await ensureImageDirExists();

  const files = await RNFS.readDir(IMAGES_DIR);

  const filtered = await Promise.all(
    files
      .filter(file => file.isFile() && file.name.endsWith('.jpg'))
      .map(async file => {
        const exists = await RNFS.exists(file.path);
        console.log({
              uri: `file://${file.path}`,
              fileName: file.name,
              type: 'image/jpeg',
            },'Copied image to: filepath exists', file);
        
        return exists
          ? {
              uri: `file://${file.path}`,
              name: file.name,
              type: 'image/jpeg',
              size: file.size
            }
          : null;
      })
  );

  return filtered.filter(Boolean) as Asset[];
};

/**
 * Deletes all prescription images from DocumentDirectoryPath/images.
 * Used when user logs out to clear all saved prescription images.
 */
export const deleteAllPrescriptionImages = async (): Promise<void> => {
  try {
    const exists = await RNFS.exists(IMAGES_DIR);
    if (!exists) {
      console.log('Images directory does not exist, nothing to delete');
      return;
    }

    const files = await RNFS.readDir(IMAGES_DIR);
    const imageFiles = files.filter(file => file.isFile() && file.name.endsWith('.jpg'));

    await Promise.all(
      imageFiles.map(async file => {
        try {
          await RNFS.unlink(file.path);
          console.log(`Deleted prescription image: ${file.name}`);
        } catch (error) {
          console.warn(`Failed to delete ${file.name}:`, error);
        }
      })
    );

    console.log(`Deleted ${imageFiles.length} prescription image(s)`);
  } catch (error) {
    console.warn('Failed to delete all prescription images:', error);
  }
};
