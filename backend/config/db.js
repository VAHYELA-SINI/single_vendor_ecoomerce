import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    const localFallback = 'mongodb://127.0.0.1:27017/candythrift';
    if (process.env.MONGODB_URI !== localFallback) {
      console.log(`Attempting fallback to local MongoDB: ${localFallback}...`);
      try {
        const conn = await mongoose.connect(localFallback);
        console.log(`MongoDB Connected (Local Fallback): ${conn.connection.host}`);
      } catch (fallbackError) {
        console.error(`Local fallback connection failed: ${fallbackError.message}`);
        process.exit(1);
      }
    } else {
      process.exit(1);
    }
  }
};

export default connectDB;
