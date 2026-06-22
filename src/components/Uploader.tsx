import React, { useState, useRef } from "react";
import { Plus, X, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface UploaderProps {
  onUploadComplete: () => void;
}

export function Uploader({ onUploadComplete }: UploaderProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewType, setPreviewType] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Set preview
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setPreviewType(file.type);
      
      // Start upload immediately
      setIsUploading(true);
      setIsSuccess(false);
      setProgress(0);

      // Simulate a 5-10 second upload process as requested
      const duration = 5000 + Math.random() * 5000;
      const intervalTime = 100;
      const steps = duration / intervalTime;
      let currentStep = 0;

      const interval = setInterval(() => {
        currentStep++;
        setProgress((currentStep / steps) * 100);
      }, intervalTime);

      // Actual upload
      const formData = new FormData();
      formData.append("file", file);

      try {
        await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        // Wait for the simulated progress to finish
        setTimeout(() => {
          clearInterval(interval);
          setProgress(100);
          setIsUploading(false);
          setIsSuccess(true);
          onUploadComplete();
          
          // Auto close after success
          setTimeout(() => {
            setIsSuccess(false);
            setPreviewUrl(null);
            setPreviewType(null);
          }, 1500);
        }, duration);
      } catch (error) {
        console.error("Upload failed", error);
        clearInterval(interval);
        setIsUploading(false);
      }
      
      // Reset input
      e.target.value = "";
    }
  };

  const handleClose = () => {
    if (!isUploading) {
      setPreviewUrl(null);
      setPreviewType(null);
    }
  };

  return (
    <>
      {/* Floating Action Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => fileInputRef.current?.click()}
        className="fixed bottom-8 right-8 w-16 h-16 bg-zinc-100 text-zinc-950 rounded-full shadow-2xl flex items-center justify-center z-40 hover:bg-white transition-colors"
      >
        <Plus className="w-8 h-8" />
      </motion.button>

      <input 
        type="file" 
        accept="image/*,video/*"
        className="hidden"
        ref={fileInputRef}
        onChange={handleFileSelect}
      />

      {/* Upload Modal (Auto-Saving) */}
      <AnimatePresence>
        {previewUrl && previewType && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-zinc-950/90 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden relative"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-medium text-zinc-100">
                  {isSuccess ? "Saved successfully" : "Auto-saving memory..."}
                </h3>
              </div>

              <div className="aspect-square w-full bg-zinc-950 rounded-lg overflow-hidden mb-6 border border-zinc-800">
                {previewType.startsWith("image/") ? (
                  <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <video src={previewUrl} className="w-full h-full object-cover" autoPlay muted loop />
                )}
              </div>

              <div className="space-y-4">
                <div className="flex justify-between text-sm text-zinc-400">
                  <span>{isSuccess ? "Completed" : "Saving to secure vault..."}</span>
                  <span>{isSuccess ? "100" : Math.round(progress)}%</span>
                </div>
                <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
                  <motion.div 
                    className={`h-full ${isSuccess ? "bg-green-500" : "bg-zinc-100"}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${isSuccess ? 100 : progress}%` }}
                    transition={{ ease: "linear" }}
                  />
                </div>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
