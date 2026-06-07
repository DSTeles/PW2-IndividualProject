import mongoose from 'mongoose';

try {
    const { DB_USER, DB_PASSWORD, DB_HOST, DB_NAME } = process.env;
    const uri = `mongodb+srv://40230081_db_user:SBKZ36DWZAcYzwQO@pw2.voe9z25.mongodb.net/PW2`;
    await mongoose.connect(uri);
    console.log("Connected to MongoDB");
} catch (error) {
    console.error("Error connecting to MongoDB:", error);
    process.exit(1);
}

