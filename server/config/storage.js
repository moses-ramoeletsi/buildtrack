import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Base uploads directory — sits inside server/uploads/
const UPLOADS_BASE = path.join(__dirname, '..', 'uploads');

// Ensure a folder exists before writing to it
const ensureDir = (dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
};

// Build a unique filename: timestamp + random suffix + original extension
const uniqueFilename = (originalname) => {
  const ext = path.extname(originalname).toLowerCase();
  const base = Date.now() + '-' + Math.round(Math.random() * 1e6);
  return base + ext;
};

// ── Documents (PDF, images, Word, Excel) ──────────────────────────────────────
const documentStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(UPLOADS_BASE, 'documents');
    ensureDir(dir);
    cb(null, dir);
  },
  filename: (req, file, cb) => cb(null, uniqueFilename(file.originalname)),
});

export const uploadDocument = multer({
  storage: documentStorage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB
  fileFilter: (req, file, cb) => {
    const allowed = /pdf|jpe?g|png|gif|docx?|xlsx?|csv/i;
    const ext = path.extname(file.originalname).toLowerCase().slice(1);
    allowed.test(ext) ? cb(null, true) : cb(new Error(`File type .${ext} is not allowed`));
  },
});

// ── Profile pictures ──────────────────────────────────────────────────────────
const profileStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(UPLOADS_BASE, 'profiles');
    ensureDir(dir);
    cb(null, dir);
  },
  filename: (req, file, cb) => cb(null, uniqueFilename(file.originalname)),
});

export const uploadProfile = multer({
  storage: profileStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (req, file, cb) => {
    const allowed = /jpe?g|png|webp|gif/i;
    const ext = path.extname(file.originalname).toLowerCase().slice(1);
    allowed.test(ext) ? cb(null, true) : cb(new Error('Only image files are allowed for profile pictures'));
  },
});

// ── Site-progress photos ──────────────────────────────────────────────────────
const sitePhotoStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(UPLOADS_BASE, 'site-photos');
    ensureDir(dir);
    cb(null, dir);
  },
  filename: (req, file, cb) => cb(null, uniqueFilename(file.originalname)),
});

export const uploadSitePhoto = multer({
  storage: sitePhotoStorage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB per photo
  fileFilter: (req, file, cb) => {
    const allowed = /jpe?g|png|webp|gif/i;
    const ext = path.extname(file.originalname).toLowerCase().slice(1);
    allowed.test(ext) ? cb(null, true) : cb(new Error('Only image files are allowed for site photos'));
  },
});

// ── Helper: delete a file safely (no crash if missing) ───────────────────────
export const deleteFile = (filePath) => {
  if (!filePath) return;
  // filePath stored in DB can be a URL like /uploads/documents/xxx.pdf
  // Strip the leading /uploads to get the real path on disk
  const relative = filePath.replace(/^\/uploads\//, '');
  const absolute = path.join(UPLOADS_BASE, relative);
  try {
    if (fs.existsSync(absolute)) fs.unlinkSync(absolute);
  } catch (err) {
    console.warn('Could not delete file:', absolute, err.message);
  }
};

// ── Export uploads base path (used by server.js for static serving) ──────────
export { UPLOADS_BASE };
