const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const glob = require('glob');

const QUALITY = 80;
const SUPPORTED_FORMATS = ['.jpg', '.jpeg', '.png', '.gif'];
const SIZES = {
  thumbnail: 150,
  small: 300,
  medium: 600,
  large: 1200
};

// Create optimized directory if it doesn't exist
const OPTIMIZED_DIR = 'app/assets/images/optimized';
if (!fs.existsSync(OPTIMIZED_DIR)) {
  fs.mkdirSync(OPTIMIZED_DIR, { recursive: true });
}

async function optimizeImage(inputPath) {
  const ext = path.extname(inputPath).toLowerCase();
  if (!SUPPORTED_FORMATS.includes(ext)) return;

  const filename = path.basename(inputPath, ext);
  const relativePath = path.relative('app/assets/images', path.dirname(inputPath));
  const outputDir = path.join(OPTIMIZED_DIR, relativePath);

  // Create output directory if it doesn't exist
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Create WebP version
  await sharp(inputPath)
    .webp({ quality: QUALITY })
    .toFile(path.join(outputDir, `${filename}.webp`));

  // Create responsive sizes
  for (const [size, width] of Object.entries(SIZES)) {
    const outputFilename = `${filename}-${size}${ext}`;
    const webpOutputFilename = `${filename}-${size}.webp`;

    await sharp(inputPath)
      .resize(width, null, { withoutEnlargement: true })
      .toFile(path.join(outputDir, outputFilename));

    await sharp(inputPath)
      .resize(width, null, { withoutEnlargement: true })
      .webp({ quality: QUALITY })
      .toFile(path.join(outputDir, webpOutputFilename));
  }
}

async function processImages() {
  const images = glob.sync('app/assets/images/**/*.*');
  
  console.log('🖼️  Optimizing images...');
  
  for (const image of images) {
    try {
      await optimizeImage(image);
      console.log(`✅ Optimized: ${image}`);
    } catch (error) {
      console.error(`❌ Error processing ${image}:`, error);
    }
  }
  
  console.log('🎉 Image optimization complete!');
  console.log(`Optimized images saved to: ${OPTIMIZED_DIR}`);
}

processImages().catch(console.error); 