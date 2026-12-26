import { v2 as cloudinary } from 'cloudinary';
import { v4 as uuidv4 } from 'uuid';

let configured = false;

const ensureConfigured = () => {
  if (configured) return;
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  configured = true;
};

const buildPublicId = (fileInfo: any): string => {
  const {
    resourceName,
    resourceId,
    subResourceName,
    subResourceId,
    fileType,
  } = fileInfo;

  const ext = fileType?.split('/')[1];
  const uuid = uuidv4();

  const baseName = subResourceId
    ? `${resourceId}_${subResourceId}_${uuid}`
    : `${resourceId}_${uuid}`;

  const keyPrefix = subResourceName
    ? `${resourceName}/${subResourceName}`
    : `${resourceName}`;

  // Cloudinary appends the extension itself, so strip it from the public_id
  const fileName = ext ? `${baseName}.${ext}` : baseName;
  const publicId = `${keyPrefix}/${fileName.replace(/\.[^.]+$/, '')}`;

  return publicId;
};

export const generateUploadUrl = async (fileInfo) => {
  try {
    ensureConfigured();
    const info = typeof fileInfo === 'string' ? JSON.parse(fileInfo) : fileInfo;
    const publicId = buildPublicId(info);
    const timestamp = Math.round(Date.now() / 1000);

    const signature = cloudinary.utils.api_sign_request(
      { timestamp, public_id: publicId },
      process.env.CLOUDINARY_API_SECRET!,
    );

    return {
      url: `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/auto/upload`,
      key: publicId,
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
      apiKey: process.env.CLOUDINARY_API_KEY,
      timestamp,
      signature,
      publicId,
    };
  } catch (error) {
    console.error('Error generating Cloudinary upload params:', error);
    throw error;
  }
};

export const uploadFileToCloudinary = async (file, fileInfo) => {
  try {
    ensureConfigured();
    const info =
      typeof fileInfo === 'string' ? JSON.parse(fileInfo) : fileInfo;

    const publicId = buildPublicId(info);
    const mimeType = info.fileType || file.mimetype || 'application/octet-stream';

    const result = await cloudinary.uploader.upload(
      `data:${mimeType};base64,${file.buffer.toString('base64')}`,
      {
        public_id: publicId,
        resource_type: 'auto',
        overwrite: false,
        unique_filename: true,
      },
    );

    return { url: result.secure_url };
  } catch (error) {
    console.error('Error uploading file to Cloudinary:', error);
    throw error;
  }
};
