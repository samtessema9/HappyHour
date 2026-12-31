require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectToDB = require('./config/db');
const Users = require('./models/Users');

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/venues', require('./routes/venueRoutes'));
app.use('/users', require('./routes/userRoutes'));

app.use((req, res) => res.status(404).json({ error: 'Not found' }));

// Every controller error ends up here, so one bad request cannot stop the server.
app.use((err, req, res, next) => {
    if (err.name === 'ValidationError' || err.name === 'CastError') {
        return res.status(400).json({ error: 'Invalid request' });
    }
    // Two people signed up with the same username at the same moment.
    if (err.code === 11000) return res.status(409).json({ error: 'That username is taken' });
    if (err.status && err.status < 500) return res.status(err.status).json({ error: err.message });

    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
});

const start = async () => {
    if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not set');
    await connectToDB();
    await Users.init(); // Fails here if two existing accounts share a username.
    app.listen(port, () => console.log(`listening on port: ${port}`));
};

start().catch((err) => {
    console.error('Could not start:', err.message);
    process.exit(1);
});
