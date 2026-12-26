import {
  generateUploadUrl as generateS3UploadUrl,
  uploadFileToS3,
} from './aws';
import {
  generateUploadUrl as generateCloudinaryUploadUrl,
  uploadFileToCloudinary,
} from './cloudinary';

// STORAGE_PROVIDER=s3 (default) keeps the existing AWS S3 flow.
// STORAGE_PROVIDER=cloudinary routes uploads to Cloudinary.
const provider = (process.env.STORAGE_PROVIDER || 's3').toLowerCase();

export const generateUploadUrl = (fileInfo: any) =>
  provider === 'cloudinary'
    ? generateCloudinaryUploadUrl(fileInfo)
    : generateS3UploadUrl(fileInfo);

export const uploadFile = (file: any, fileInfo: any) =>
  provider === 'cloudinary'
    ? uploadFileToCloudinary(file, fileInfo)
    : uploadFileToS3(file, fileInfo);
