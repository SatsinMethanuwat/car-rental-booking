const express = require('express');
const mongoSanitize = require('express-mongo-sanitize');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const hpp = require('hpp');
const cors = require('cors');

const app = express();

// The API runs behind one proxy in production, so rate limits need the real client IP
app.set('trust proxy', 1);

app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000' }));
app.use(rateLimit({
    windowMs: 60 * 1000,
    max: Number(process.env.RATE_LIMIT_MAX) || 100
}));
app.use(express.json());
app.use(mongoSanitize());
app.use(hpp());

app.use('/api/v1/carproviders', require('./routes/carproviders'));
app.use('/api/v1/bookings', require('./routes/bookings'));
app.use('/api/v1/auth', require('./routes/auth'));
app.use('/api/v1/warranties', require('./routes/warranties'));

module.exports = app;
