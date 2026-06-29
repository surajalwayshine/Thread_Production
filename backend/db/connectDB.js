import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: "backend/.env" });


const connectDB = async () => {
	try {
		if (!process.env.MONGO_URI) {
			throw new Error("Missing MONGO_URI environment variable");
		}

		const conn = await mongoose.connect(process.env.MONGO_URI);

		console.log(`MongoDB Connected: ${conn.connection && conn.connection.host ? conn.connection.host : conn.host || 'unknown'}`);

	} catch (error) {
		console.error(`Error: ${error.message}`);
		process.exit(1);
	}
};

export default connectDB;

