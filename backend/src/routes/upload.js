const router = require('express').Router();
const multer = require('multer');
const { auth } = require('../middleware/auth');
const Report = require('../models/Report');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['application/pdf', 'image/jpeg', 'image/png'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Only PDF, JPG, PNG allowed'));
  },
});

// POST /api/upload/report
router.post('/report', auth, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const report = await Report.create({
      patientId: req.user.id,
      name: req.file.originalname,
      type: req.file.mimetype,
      size: req.file.size,
      data: req.file.buffer.toString('base64'),
    });

    res.status(201).json({ id: report._id, name: report.name, type: report.type, size: report.size });
  } catch (err) {
    console.error('Upload error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/upload/reports
router.get('/reports', auth, async (req, res) => {
  try {
    const reports = await Report.find({ patientId: req.user.id }).select('-data').sort({ createdAt: -1 });
    res.json(reports);
  } catch (err) {
    console.error('Fetch reports error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/upload/report/:id/download
router.get('/report/:id/download', auth, async (req, res) => {
  try {
    const report = await Report.findOne({ _id: req.params.id, patientId: req.user.id });
    if (!report) return res.status(404).json({ error: 'Report not found' });

    const buffer = Buffer.from(report.data, 'base64');
    res.set('Content-Type', report.type);
    res.set('Content-Disposition', `attachment; filename="${report.name}"`);
    res.send(buffer);
  } catch (err) {
    console.error('Download error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;