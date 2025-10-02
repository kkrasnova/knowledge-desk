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

// New materials data
const newMaterials = [
  {
    id: 'math_hw_001',
    name: 'math_homework.pdf',
    ext: 'pdf',
    subject: 'Math',
    dueDate: '2025-10-15T00:00:00.000Z',
    tags: ['homework', 'math', 'algebra'],
    size: 1024,
    uploadedBy: 'student',
    editedBy: 'student'
  },
  {
    id: 'prog_ass_002',
    name: 'programming_assignment.py',
    ext: 'py',
    subject: 'Programming',
    dueDate: '2025-10-20T00:00:00.000Z',
    tags: ['programming', 'python', 'algorithms'],
    size: 2048,
    uploadedBy: 'student',
    editedBy: 'student'
  },
  {
    id: 'physics_lab_003',
    name: 'physics_lab_report.docx',
    ext: 'docx',
    subject: 'Physics',
    dueDate: '2025-10-18T00:00:00.000Z',
    tags: ['lab', 'physics', 'experiment'],
    size: 3072,
    uploadedBy: 'student',
    editedBy: 'student'
  },
  {
    id: 'chem_notes_004',
    name: 'chemistry_notes.txt',
    ext: 'txt',
    subject: 'Chemistry',
    dueDate: '2025-10-22T00:00:00.000Z',
    tags: ['notes', 'chemistry', 'organic'],
    size: 1536,
    uploadedBy: 'student',
    editedBy: 'student'
  },
  {
    id: 'hist_essay_005',
    name: 'history_essay.pdf',
    ext: 'pdf',
    subject: 'History',
    dueDate: '2025-10-25T00:00:00.000Z',
    tags: ['essay', 'history', 'world-war-2'],
    size: 2560,
    uploadedBy: 'student',
    editedBy: 'student'
  },
  {
    id: 'bio_diagram_006',
    name: 'biology_diagram.png',
    ext: 'png',
    subject: 'Biology',
    dueDate: '2025-10-28T00:00:00.000Z',
    tags: ['diagram', 'biology', 'cell-structure'],
    size: 4096,
    uploadedBy: 'student',
    editedBy: 'student'
  },
  {
    id: 'econ_pres_007',
    name: 'economics_presentation.pptx',
    ext: 'pptx',
    subject: 'Economics',
    dueDate: '2025-10-30T00:00:00.000Z',
    tags: ['presentation', 'economics', 'market-structures'],
    size: 5120,
    uploadedBy: 'student',
    editedBy: 'student'
  },
  {
    id: 'lit_analysis_008',
    name: 'literature_analysis.docx',
    ext: 'docx',
    subject: 'Literature',
    dueDate: '2025-11-02T00:00:00.000Z',
    tags: ['analysis', 'literature', 'shakespeare', 'hamlet'],
    size: 3584,
    uploadedBy: 'student',
    editedBy: 'student'
  },
  {
    id: 'geo_map_009',
    name: 'geography_map.jpg',
    ext: 'jpg',
    subject: 'Geography',
    dueDate: '2025-11-05T00:00:00.000Z',
    tags: ['map', 'geography', 'world-map'],
    size: 6144,
    uploadedBy: 'student',
    editedBy: 'student'
  },
  {
    id: 'art_port_010',
    name: 'art_portfolio.pdf',
    ext: 'pdf',
    subject: 'Art',
    dueDate: '2025-11-08T00:00:00.000Z',
    tags: ['portfolio', 'art', 'digital-art'],
    size: 8192,
    uploadedBy: 'student',
    editedBy: 'student'
  },
  {
    id: 'music_comp_011',
    name: 'music_composition.mp3',
    ext: 'mp3',
    subject: 'Music',
    dueDate: '2025-11-10T00:00:00.000Z',
    tags: ['composition', 'music', 'electronic'],
    size: 12288,
    uploadedBy: 'student',
    editedBy: 'student'
  },
  {
    id: 'psych_res_012',
    name: 'psychology_research.xlsx',
    ext: 'xlsx',
    subject: 'Psychology',
    dueDate: '2025-11-12T00:00:00.000Z',
    tags: ['research', 'psychology', 'data-analysis'],
    size: 2048,
    uploadedBy: 'student',
    editedBy: 'student'
  },
  {
    id: 'cs_proj_013',
    name: 'computer_science_project.zip',
    ext: 'zip',
    subject: 'Computer Science',
    dueDate: '2025-11-15T00:00:00.000Z',
    tags: ['project', 'web-development', 'portfolio'],
    size: 16384,
    uploadedBy: 'student',
    editedBy: 'student'
  },
  {
    id: 'phil_essay_014',
    name: 'philosophy_essay.pdf',
    ext: 'pdf',
    subject: 'Philosophy',
    dueDate: '2025-11-18T00:00:00.000Z',
    tags: ['essay', 'philosophy', 'ethics'],
    size: 3072,
    uploadedBy: 'student',
    editedBy: 'student'
  }
];

// Load existing materials
const metaFile = path.join(__dirname, 'data/meta.json');
let materials = [];

if (fs.existsSync(metaFile)) {
  materials = JSON.parse(fs.readFileSync(metaFile, 'utf-8'));
}

// Add fileType to new materials
newMaterials.forEach(material => {
  material.fileType = getFileTypeFromExtension(material.ext);
  material.createdAt = new Date().toISOString();
  material.modifiedAt = new Date().toISOString();
  material.checksum = Math.random().toString(36).substring(2, 15);
});

// Add new materials to existing ones
materials = [...materials, ...newMaterials];

// Save updated materials
fs.writeFileSync(metaFile, JSON.stringify(materials, null, 2));
console.log(`Added ${newMaterials.length} new materials to meta.json`);
console.log('Total materials:', materials.length);
