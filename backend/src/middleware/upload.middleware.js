import multer from 'multer';

const allowedImageTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
  fileFilter(request, file, callback) {
    if (!allowedImageTypes.has(file.mimetype)) {
      const error = new Error('אפשר להעלות תמונת JPG, PNG או WebP בלבד.');
      error.status = 400;
      callback(error);
      return;
    }

    callback(null, true);
  },
});

export function uploadBookCover(request, response, next) {
  upload.single('cover')(request, response, (error) => {
    if (!error) {
      next();
      return;
    }

    if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
      response.status(413).json({ message: 'גודל התמונה חייב להיות עד 5MB.' });
      return;
    }

    response.status(error.status || 400).json({
      message: error.message || 'העלאת תמונת הספר נכשלה.',
    });
  });
}