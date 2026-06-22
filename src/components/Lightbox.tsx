import { useEffect } from "react";
import { X, ChevronLeft, ChevronRight, Trash2, Download } from "lucide-react";
import { MediaItem } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface LightboxProps {
  items: MediaItem[];
  currentIndex: number;
  onClose: () => void;
  onNavigate: (index: number) => void;
  onDelete: (id: string) => void;
}

export function Lightbox({ items, currentIndex, onClose, onNavigate, onDelete }: LightboxProps) {
  const currentItem = items[currentIndex];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onNavigate((currentIndex - 1 + items.length) % items.length);
      if (e.key === 'ArrowRight') onNavigate((currentIndex + 1) % items.length);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, items.length, onClose, onNavigate]);

  if (!currentItem) return null;

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = currentItem.url;
    link.download = currentItem.url.split("/").pop() || "download";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDelete = () => {
    onDelete(currentItem.id);
  };

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-zinc-950/95 backdrop-blur-sm flex items-center justify-center"
      >
        {/* Top Bar */}
        <div className="absolute top-0 w-full p-4 flex justify-between items-center z-10 bg-gradient-to-b from-zinc-950 to-transparent">
          <button 
            onClick={onClose}
            className="p-3 bg-zinc-900/50 hover:bg-zinc-800 text-zinc-300 hover:text-white rounded-full transition-colors"
          >
            <X className="w-6 h-6" />
          </button>

          <div className="flex gap-4">
            <button 
              onClick={handleDelete}
              className="p-3 bg-zinc-900/50 hover:bg-red-500/20 text-zinc-300 hover:text-red-500 rounded-full transition-colors group"
              title="Delete"
            >
              <Trash2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
            </button>
            <button 
              onClick={handleDownload}
              className="p-3 bg-zinc-900/50 hover:bg-zinc-800 text-zinc-300 hover:text-white rounded-full transition-colors group"
              title="Download"
            >
              <Download className="w-5 h-5 group-hover:scale-110 transition-transform" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="relative w-full h-full flex items-center justify-center p-4 md:p-12">
          {currentItem.type === "image" ? (
            <motion.img 
              key={currentItem.id}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              src={currentItem.url} 
              alt="Media" 
              className="max-w-full max-h-full object-contain rounded-md shadow-2xl"
            />
          ) : (
            <motion.video 
              key={currentItem.id}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              src={currentItem.url} 
              controls 
              autoPlay 
              className="max-w-full max-h-full rounded-md shadow-2xl"
            />
          )}
        </div>

        {/* Navigation */}
        {items.length > 1 && (
          <>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onNavigate((currentIndex - 1 + items.length) % items.length);
              }}
              className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 p-4 bg-zinc-900/50 hover:bg-zinc-800 text-zinc-300 hover:text-white rounded-full transition-colors"
            >
              <ChevronLeft className="w-8 h-8" />
            </button>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onNavigate((currentIndex + 1) % items.length);
              }}
              className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 p-4 bg-zinc-900/50 hover:bg-zinc-800 text-zinc-300 hover:text-white rounded-full transition-colors"
            >
              <ChevronRight className="w-8 h-8" />
            </button>
          </>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
