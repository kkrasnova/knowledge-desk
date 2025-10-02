const fs = require('fs');
const path = require('path');

// Function to determine file type from extension
const getFileTypeFromExtension = (ext) => {
  const catalogsFile = path.join(__dirname, 'data/catalogs.json');
  if (!fs.existsSync(catalogsFile)) return 'other';
  
  try {
    const catalogs = JSON.parse(fs.readFileSync(catalogsFile, 'utf-8'));
    for (const fileType of catalogs.fileTypes || []) {
      if (fileType.extensions && fileType.extensions.includes(ext.toLowerCase())) {
        return fileType.id;
      }
    }
  } catch (error) {
    console.error('Error reading catalogs:', error);
  }
  
  return 'other';
};

// Update materials
const metaFile = path.join(__dirname, 'data/meta.json');
if (fs.existsSync(metaFile)) {
  const materials = JSON.parse(fs.readFileSync(metaFile, 'utf-8'));
  
  let updated = false;
  for (const material of materials) {
    if (!material.fileType) {
      material.fileType = getFileTypeFromExtension(material.ext);
      updated = true;
      console.log(`Updated ${material.name}: ${material.ext} -> ${material.fileType}`);
    }
  }
  
  if (updated) {
    fs.writeFileSync(metaFile, JSON.stringify(materials, null, 2));
    console.log('Materials updated successfully!');
  } else {
    console.log('No materials needed updating.');
  }
} else {
  console.log('No materials file found.');
}
