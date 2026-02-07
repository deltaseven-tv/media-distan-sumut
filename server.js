const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data.json'); // Data disimpan di sini

// ===== STORAGE =====
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, 'public/uploads');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname.replace(/\s+/g, '_'));
  }
});
const upload = multer({ storage });

// ===== MIDDLEWARE =====
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// ===== API (KEMBALI KE SISTEM FILE) =====

app.get('/api/data', (req, res) => {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      throw new Error();
    }
    const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    res.json(data);
  } catch {
    res.json({
      runningText: "Selamat Datang di Dinas Ketahanan Pangan",
      videoList: [],
      slideshow: [],
      berita: []
    });
  }
});

app.post('/api/update', (req, res) => {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(req.body, null, 2));
    console.log("✅ Data Berhasil Disimpan ke data.json");
    res.json({ status: "ok" });
  } catch (err) {
    res.status(500).json({ status: "error", message: "Gagal menulis file" });
  }
});

app.post('/api/upload', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: "Gagal upload" });
  res.json({ file: req.file.filename });
});

app.listen(PORT, () =>
  console.log(`✅ SERVER LOKAL AKTIF: http://localhost:${PORT}\n✅ Data disimpan di: ${DATA_FILE}`)
);