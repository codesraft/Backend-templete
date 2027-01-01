import type { UploadApiErrorResponse, UploadApiResponse } from "cloudinary";
import { cloudinary } from "../lib/cloudinary.js";
import { AppError } from "./AppError.js";

interface UploadOptions {
	folder?: string;
	resourceType?: "image" | "raw" | "video" | "auto";
	fileName?: string; // keeps the name and extension in the url
}

export interface IUploadedFile {
	url: string;
	publicId: string;
	resourceType: string;
}

export const uploadToCloudinary = (
	file: Express.Multer.File,
	{ folder, resourceType = "auto", fileName }: UploadOptions = {},
) =>
	new Promise<IUploadedFile>((resolve, reject) => {
		cloudinary.uploader
			.upload_stream(
				{
					folder,
					resource_type: resourceType,
					...(fileName && { use_filename: true, filename_override: fileName }),
				},
				(
					error: UploadApiErrorResponse | undefined,
					result: UploadApiResponse | undefined,
				) => {
					if (error || !result) {
						return reject(new AppError(500, "File upload failed!"));
					}

					resolve({
						url: result.secure_url,
						publicId: result.public_id,
						resourceType: result.resource_type,
					});
				},
			)
			.end(file.buffer);
	});

// never throws, a failed cleanup must not fail the main action
export const deleteFromCloudinary = async (
	publicId: string,
	resourceType = "image",
) => {
	try {
		await cloudinary.uploader.destroy(publicId, {
			resource_type: resourceType,
		});
	} catch (error) {
		console.error(`cloudinary delete failed (${publicId}):`, error);
	}
};
