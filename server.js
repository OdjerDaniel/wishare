const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Create uploads folder if not exists
if (!fs.existsSync('uploads')) {
    fs.mkdirSync('uploads');
}

// Configure storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
        cb(null, file.originalname);
    }
});

const upload = multer({ storage: storage });

app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));

// Upload route
app.post('/upload', upload.single('file'), (req, res) => {
    res.redirect('/');
});

// Get file list
app.get('/files', (req, res) => {
    fs.readdir('uploads', (err, files) => {
        res.json(files);
    });
});

//delete file route
app.delete('/delete/:filename', (req, res) => {
    const filename = decodeURIComponent(req.params.filename);
    console.log("Trying to delete:", filename);

    const filePath = path.join(__dirname, 'uploads', filename);
    console.log("Full path:", filePath);

    if (!fs.existsSync(filePath)) {
        console.log("File not found");
        return res.status(404).json({ message: "File not found" });
    }

    fs.unlink(filePath, (err) => {
        if (err) {
            console.log("Delete error:", err);
            return res.status(500).json({ message: "Error deleting file" });
        }

        console.log("Deleted successfully:", filename);
        res.json({ message: "Deleted" });
    });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

