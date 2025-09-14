import { apiClient } from "../api";
import { AxiosProgressEvent } from "axios";

export interface UploadResponse {
  success: boolean;
  message: string;
  data: {
    asset_id: string;
    public_id: string;
    version: number;
    signature: string;
    width: number;
    height: number;
    format: string;
    resource_type: string;
    created_at: string;
    bytes: number;
    type: string;
    url: string;
    secure_url: string;
    original_filename: string;
  };
}

export interface UploadError {
  success: boolean;
  error: string;
  message: string;
}

export class UploadService {
  /**
   * Upload a single file (avatar/image) to the server
   * @param file - The file to upload
   * @param onProgress - Optional callback for upload progress
   * @returns Promise with upload response
   */
  static async uploadSingle(
    file: File,
    onProgress?: (progressEvent: AxiosProgressEvent) => void
  ): Promise<UploadResponse> {
    try {
      // Validate file
      if (!file) {
        throw new Error("No file selected");
      }

      // Validate file type (images only)
      const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp"];
      if (!allowedTypes.includes(file.type)) {
        throw new Error("Only image files are allowed (JPEG, PNG, GIF, WebP)");
      }

      // Validate file size (max 5MB)
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        throw new Error("File size must be less than 5MB");
      }

      // Create FormData
      const formData = new FormData();
      formData.append("file", file);

      // Make upload request to the real API endpoint
      console.log("📤 Making request to POST /api/files/upload-single...");
      const response = await apiClient.post<UploadResponse>(
        "/files/upload-single",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          onUploadProgress: onProgress,
        }
      );

      console.log("✅ Upload response received:", response.data);
      return response.data;
    } catch (error: any) {
      console.error("Upload error:", error);
      if (error.response?.data) {
        throw new Error(error.response.data.message || "Upload failed");
      } else if (error.message) {
        throw new Error(error.message);
      } else {
        throw new Error("An unexpected error occurred during upload");
      }
    }
  }

  /**
   * Update avatar URL in database using the new API
   * @param avatarUrl - The URL of the uploaded avatar
   * @returns Promise with update result
   */
  static async updateAvatarInDatabase(avatarUrl: string, accountId: string): Promise<{ success: boolean; message: string }> {
    try {
      console.log("� Making request to PUT /api/files/update-avatar...");
      console.log("📋 Request payload:", { 
        account_id: accountId,
        avatar_url: avatarUrl 
      });
      
      const response = await apiClient.put("/files/update-avatar", {
        account_id: accountId,
        avatar_url: avatarUrl
      });

      console.log("✅ Database update response:", response.data);
      
      return {
        success: true,
        message: "Avatar updated successfully in database!"
      };
    } catch (error: any) {
      console.error("❌ PUT /api/files/update-avatar failed:");
      console.error("❌ Error response data:", error.response?.data);
      console.error("❌ Error status:", error.response?.status);
      console.error("❌ Error message:", error.message);
      
      if (error.response?.data) {
        throw new Error(error.response.data.message || `Database update failed with status ${error.response?.status}`);
      } else {
        throw new Error(`Failed to update avatar in database: ${error.message}`);
      }
    }
  }

  /**
   * Save avatar URL to localStorage (fallback storage)
   * @param avatarUrl - The URL of the uploaded avatar
   * @returns Promise with save result
   */
  static async saveAvatarLocally(avatarUrl: string): Promise<{ success: boolean; message: string }> {
    try {
      // Save to localStorage for persistence across sessions
      localStorage.setItem('userAvatar', avatarUrl);
      
      console.log("Avatar saved locally:", avatarUrl);
      
      return {
        success: true,
        message: "Avatar saved locally as fallback."
      };
    } catch (error: any) {
      console.error("Save avatar locally error:", error);
      throw new Error("Failed to save avatar locally");
    }
  }

  /**
   * Upload and update avatar following the new flow
   * 1. POST /api/files/upload-single to upload image to Cloudinary
   * 2. PUT /api/files/update-avatar to save Cloudinary URL to database with current account_id
   * @param file - The avatar file to upload
   * @param accountId - The account ID of the current user
   * @param onProgress - Optional callback for upload progress
   * @returns Promise with final result including avatar URL and database update status
   */
  static async uploadAndUpdateAvatar(
    file: File,
    accountId: string,
    onProgress?: (progressEvent: AxiosProgressEvent) => void
  ): Promise<{ avatarUrl: string; databaseUpdated: boolean; message: string }> {
    try {
      console.log("🚀 Starting new avatar upload flow...");
      
      // Step 1: Upload image to Cloudinary using POST /api/files/upload-single
      console.log("📤 Step 1: Uploading image to Cloudinary...");
      const uploadResult = await this.uploadSingle(file, onProgress);
      
      if (!uploadResult.success) {
        throw new Error("Failed to upload image to Cloudinary");
      }

      // Extract URL from Cloudinary response (use 'url' field as mentioned by user)
      const avatarUrl = uploadResult.data.url || uploadResult.data.secure_url;
      
      if (!avatarUrl) {
        throw new Error("No URL received from Cloudinary upload");
      }

      console.log("✅ Step 1 completed - Image uploaded to Cloudinary:", avatarUrl);
      console.log("📋 Upload result data:", uploadResult.data);

      // Step 2: Update avatar_url in database using PUT /api/files/update-avatar
      console.log("� Step 2: Updating avatar_url in database...");
      try {
        await this.updateAvatarInDatabase(avatarUrl, accountId);
        console.log("✅ Step 2 completed - Avatar URL saved to database successfully!");
        
        return {
          avatarUrl,
          databaseUpdated: true,
          message: "Avatar uploaded to Cloudinary and saved to database successfully!"
        };
      } catch (dbError: any) {
        console.error("❌ Step 2 failed - Database update error:", dbError.message);
        console.warn("🔄 Saving locally as fallback...");
        
        // Fallback to local storage if database update fails
        await this.saveAvatarLocally(avatarUrl);
        
        return {
          avatarUrl,
          databaseUpdated: false,
          message: `Avatar uploaded to Cloudinary but database update failed: ${dbError.message}. Saved locally as fallback.`
        };
      }
    } catch (error: any) {
      console.error("💥 Avatar upload flow error:", error);
      throw new Error(error.message || "Failed to complete avatar upload flow");
    }
  }
}

export default UploadService;
