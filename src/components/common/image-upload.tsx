import { useState, useCallback } from "react";
import axios from "axios";
import { UploadCloud, X, ImageIcon, FileText } from "lucide-react";
import { Button } from "#/components/ui/button";
import { toast } from "sonner";
import { Spinner } from "#/components/ui/spinner";

interface ImageUploadProps {
  value?: string;
  onChange: (url: string) => void;
  onRemove: () => void;
  folder?: string;
  accept?: string;
  label?: string;
}

export function ImageUpload({
  value,
  onChange,
  onRemove,
  folder = "linking-dreams",
  accept = "image/*",
  label = "Upload Image",
}: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

  const onUpload = useCallback(
    async (file: File) => {
      if (!cloudName || !uploadPreset || cloudName === "your_cloud_name") {
        toast.error(
          "Cloudinary is not configured. Please check your .env file.",
        );
        return;
      }

      try {
        setIsUploading(true);
        setProgress(0);

        const formData = new FormData();
        formData.append("file", file);
        formData.append("upload_preset", uploadPreset);
        formData.append("folder", folder);

        const response = await axios.post(
          `https://api.cloudinary.com/v1_1/${cloudName}/upload`,
          formData,
          {
            onUploadProgress: (progressEvent) => {
              const percentCompleted = Math.round(
                (progressEvent.loaded * 100) / (progressEvent.total || 1),
              );
              setProgress(percentCompleted);
            },
          },
        );

        onChange(response.data.secure_url);
        toast.success("Upload successful");
      } catch (error: any) {
        console.error("Upload error:", error);
        toast.error(
          error.response?.data?.error?.message || "Failed to upload image",
        );
      } finally {
        setIsUploading(false);
        setProgress(0);
      }
    },
    [cloudName, uploadPreset, folder, onChange],
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUpload(file);
    }
  };

  const isImage =
    value?.match(/\.(jpeg|jpg|gif|png|webp)$/i) ||
    value?.includes("image/upload");

  return (
    <div className="space-y-4 w-full">
      <div className="flex flex-col gap-4">
        {value ? (
          <div className="relative w-full max-w-[300px] aspect-video rounded-lg overflow-hidden border border-border group">
            <div className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button
                type="button"
                variant="destructive"
                size="icon"
                className="h-8 w-8"
                onClick={onRemove}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            {isImage ? (
              <img
                src={value}
                alt="Upload preview"
                className="object-cover w-full h-full"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-muted">
                <FileText className="h-10 w-10 text-muted-foreground" />
              </div>
            )}
          </div>
        ) : (
          <div className="relative">
            <label
              className={`
                flex flex-col items-center justify-center w-full max-w-[300px] h-32 
                border-2 border-dashed rounded-lg cursor-pointer
                transition-colors hover:bg-muted/50
                ${isUploading ? "pointer-events-none opacity-50" : "border-border"}
              `}
            >
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                {isUploading ? (
                  <div className="flex flex-col items-center gap-2">
                    <Spinner />
                    <p className="text-sm text-muted-foreground">{progress}%</p>
                  </div>
                ) : (
                  <>
                    <UploadCloud className="w-8 h-8 mb-3 text-muted-foreground" />
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">
                      Max 10MB
                    </p>
                  </>
                )}
              </div>
              <input
                type="file"
                className="hidden"
                accept={accept}
                onChange={handleFileChange}
                disabled={isUploading}
              />
            </label>
            {isUploading && progress > 0 && (
              <div
                className="absolute bottom-0 left-0 h-1 bg-primary transition-all duration-300 rounded-full"
                style={{ width: `${progress}%` }}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
