require('dotenv').config();
const express = require('express');
const path = require('path');
const connectToDB = require('./config/db');
const Users = require('./models/Users');

const app = express();
const clientBuild = path.join(__dirname, '../client/dist');
const port = process.env.PORT || 3001;

app.use(express.json());
app.use((req, res, next) => {
    req.body ??= {};
    next();
});

app.use('/api/venues', require('./routes/venueRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/users', require('./routes/userRoutes'));

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// Everything else is the React app, which does its own routing.
app.use(express.static(clientBuild));
app.get('/{*path}', (req, res) => res.sendFile('index.html', { root: clientBuild }));

// Every controller error ends up here, so one bad request cannot stop the server.
app.use((err, req, res, next) => {
    if (err.name === 'ValidationError') {
        const [first] = Object.values(err.errors);
        return res.status(400).json({ error: first.name === 'CastError' ? 'Invalid request' : first.message });
    }
    if (err.name === 'CastError') return res.status(400).json({ error: 'Invalid request' });
    // Two people signed up with the same username at the same moment.
    if (err.code === 11000) return res.status(409).json({ error: 'That username is taken' });
    // Errors with a status were written for people to read.
    if (err.status) return res.status(err.status).json({ error: err.message });

    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
});

const start = async () => {
    if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not set');
    await connectToDB();
    await Users.init(); // Fails here if two existing accounts share a username.
    app.listen(port, (err) => {
        if (err) throw err;
        console.log(`listening on port: ${port}`);
    });
};

start().catch((err) => {
    console.error('Could not start:', err.message);
    process.exit(1);
});
