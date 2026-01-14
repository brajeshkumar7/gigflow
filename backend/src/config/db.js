const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const uri = process.env.MONGODB_URI;

        if (!uri) {
            console.error('Mongo connection error: MONGODB_URI is not defined in environment variables');
            console.error('Please create a .env file with MONGODB_URI or set it as an environment variable');
            process.exit(1);
        }

        await mongoose.connect(uri, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('MongoDB connected');
    } catch (err) {
        console.error('Mongo connection error', err);
        process.exit(1);
    }
};

module.exports = { connectDB };
