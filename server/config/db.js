const mongoose = require('mongoose');
require('dotenv').config();

const connectToDB = () => mongoose.connect(process.env.DB_CONNECTION_STRING);

module.exports = connectToDB;
