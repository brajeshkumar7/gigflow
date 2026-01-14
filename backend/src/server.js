require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const createError = require('http-errors');
const { connectDB } = require('./config/db');
const authRoutes = require('./routes/auth.routes');
const gigRoutes = require('./routes/gig.routes');
const bidRoutes = require('./routes/bid.routes');
const { errorHandler } = require('./middlewares/error.middleware');
const { attachIo } = require('./config/socket');

const app = express();

connectDB();

const corsOptions = {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));
app.use(
    helmet({
        crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
);
app.use(morgan('dev'));
app.use(express.json());
app.use(cookieParser());

// Attach socket instance to requests once initialized
app.use((req, _res, next) => {
    req.io = attachIo();
    next();
});

app.get('/', (_req, res) => {
    res.json({ status: 'ok', app: 'GigFlow API' });
});

app.use('/api/auth', authRoutes);
app.use('/api/gigs', gigRoutes);
app.use('/api/bids', bidRoutes);

app.use((req, _res, next) => {
    next(createError.NotFound(`Route ${req.originalUrl} not found`));
});

app.use(errorHandler);

// allow socket instance access in controllers
app.use((req, _res, next) => {
    req.io = attachIo();
    next();
});

module.exports = app;
