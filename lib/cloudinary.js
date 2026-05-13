import { v2 as cloudinary } from 'cloudinary'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

/**
 * @param {Buffer} buffer
 * @param {string} folder  e.g. 'vibe-racer/products'
 * @returns {Promise<string>} secure_url
 */
export async function uploadImage(buffer, folder = 'vibe-racer/products') {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder,
          resource_type: 'image',
          transformation: [{ quality: 'auto', fetch_format: 'auto' }],
        },
        (error, result) => {
          if (error) return reject(error)
          resolve(result.secure_url)
        }
      )
      .end(buffer)
  })
}

export default cloudinary
