import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.join(process.cwd(), ".env") });

const required = (key: string) => {
	const value = process.env[key];
	if (!value) {
		throw new Error(`Missing environment variable: ${key} (see .env.example)`);
	}
	return value;
};

export default {
	node_env: process.env.NODE_ENV,
	port: process.env.PORT || 5000,
	database_url: required("DATABASE_URL"),
	backend_url: process.env.BACKEND_URL,
	frontend_url: process.env.FRONTEND_URL,
	bcrypt_salt_rounds: process.env.BCRYPT_SALT_ROUNDS,
	jwt_access_secret: required("JWT_ACCESS_SECRET"),
	jwt_refresh_secret: required("JWT_REFRESH_SECRET"),
	jwt_access_expires_in: process.env.JWT_ACCESS_EXPIRES_IN || "1d",
	jwt_refresh_expires_in: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
	cloudinary_cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
	cloudinary_api_key: process.env.CLOUDINARY_API_KEY!,
	cloudinary_api_secret: process.env.CLOUDINARY_API_SECRET!,
};
