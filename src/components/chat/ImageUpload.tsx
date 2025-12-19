import { useState, useRef, useCallback, memo } from "react";
import { Button } from "@/components/ui/button";
import { ImagePlus, Loader2, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { validateImageFile } from "@/lib/validation";
import {
  MAX_FILE_SIZE_MB,
  ALLOWED_IMAGE_TYPES,
  ERROR_MESSAGES
} from "@/lib/constants";

interface ImageUploadProps {
  onImageUploaded: (url: string) => void;
  disabled?: boolean;
}

const ImageUpload = memo(({ onImageUploaded, disabled }: ImageUploadProps) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const resetInput = useCallback(() => {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setUploadProgress(0);
  }, []);

  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file using Zod schema
    const validation = validateImageFile(file);
    if (!validation.valid) {
      toast({
        title: "Invalid File",
        description: validation.error || ERROR_MESSAGES.INVALID_FILE_TYPE,
        variant: "destructive",
      });
      resetInput();
      return;
    }

    setIsUploading(true);
    setUploadProgress(10);

    try {
      // Check authentication
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        throw new Error(ERROR_MESSAGES.AUTH_REQUIRED);
      }

      setUploadProgress(30);

      // Generate safe filename
      const fileExt = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const safeExt = ["jpg", "jpeg", "png", "gif", "webp"].includes(fileExt) ? fileExt : "jpg";
      const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${safeExt}`;

      setUploadProgress(50);

      // Upload to Supabase Storage
      const { data, error: uploadError } = await supabase.storage
        .from("chat-uploads")
        .upload(fileName, file, {
          cacheControl: "3600",
          upsert: false,
        });

      if (uploadError) {
        console.error("Upload error:", uploadError);
        throw new Error("Failed to upload image. Please try again.");
      }

      setUploadProgress(80);

      // Get public URL
      const { data: urlData } = supabase.storage
        .from("chat-uploads")
        .getPublicUrl(data.path);

      if (!urlData?.publicUrl) {
        throw new Error("Failed to get image URL");
      }

      setUploadProgress(100);

      // Notify parent component
      onImageUploaded(urlData.publicUrl);

      toast({
        title: "Image Uploaded",
        description: "Your image has been uploaded and is ready to send.",
      });
    } catch (error) {
      console.error("Upload error:", error);

      let errorMessage = "Failed to upload image. Please try again.";
      if (error instanceof Error) {
        errorMessage = error.message;
      }

      toast({
        title: "Upload Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      resetInput();
    }
  }, [onImageUploaded, toast, resetInput]);

  const handleButtonClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const acceptTypes = ALLOWED_IMAGE_TYPES.join(",");
  const buttonLabel = isUploading
    ? `Uploading image... ${uploadProgress}%`
    : "Upload an image";

  return (
    <>
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept={acceptTypes}
        onChange={handleFileSelect}
        className="hidden"
        aria-hidden="true"
        tabIndex={-1}
      />

      {/* Upload button */}
      <Button
        onClick={handleButtonClick}
        disabled={disabled || isUploading}
        variant="ghost"
        size="icon"
        className="shrink-0 relative"
        aria-label={buttonLabel}
        title={`Upload image (max ${MAX_FILE_SIZE_MB}MB)`}
      >
        {isUploading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
            {/* Progress indicator */}
            <span
              className="absolute bottom-0 left-0 h-0.5 bg-primary transition-all"
              style={{ width: `${uploadProgress}%` }}
              aria-hidden="true"
            />
          </>
        ) : (
          <ImagePlus className="w-5 h-5" aria-hidden="true" />
        )}
        <span className="sr-only">{buttonLabel}</span>
      </Button>
    </>
  );
});

ImageUpload.displayName = "ImageUpload";

export default ImageUpload;
