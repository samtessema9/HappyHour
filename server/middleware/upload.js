const multer = require('multer');

const upload = multer({ storage: multer.memoryStorage() }).single('menu');

const handleFileUpload = (req, res, next) => {
    upload(req, res, (err) => {
        if (err) return res.status(400).json({ error: 'The menu could not be uploaded' });
        if (!req.file) return res.status(400).json({ error: 'Please attach a menu' });
        next();
    });
};

module.exports = handleFileUpload;
