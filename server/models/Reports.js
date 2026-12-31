const mongoose = require('mongoose');

// A visitor's note that something about a venue is out of date.
const reportSchema = new mongoose.Schema(
    {
        venue: { type: mongoose.Schema.Types.ObjectId, ref: 'Venue', required: true },
        message: { type: String, required: true, trim: true, maxlength: 500 },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Report', reportSchema);
