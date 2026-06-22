import { Play, Heart } from "lucide-react";
import { MediaItem } from "../types";
import { motion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface MediaFeedProps {
  items: MediaItem[];
  onOpenLightbox: (index: number) => void;
  onToggleFavorite: (id: string) => void;
}

export function MediaFeed({ items, onOpenLightbox, onToggleFavorite }: MediaFeedProps) {
  if (items.length === 0) {
    return (
      <div className="w-full py-24 flex flex-col items-center justify-center text-zinc-500">
        <div className="w-24 h-24 border border-zinc-800 rounded-full flex items-center justify-center mb-6">
          <Heart className="w-8 h-8 opacity-20" />
        </div>
        <p className="text-lg font-light">No memories saved yet.</p>
        <p className="text-sm">Tap the + to add your first photo or video.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 p-4 md:p-8">
      {items.map((item, index) => (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
          key={item.id}
          className="relative aspect-square group cursor-pointer overflow-hidden rounded-xl bg-zinc-900 border border-zinc-800/50"
          onClick={() => onOpenLightbox(index)}
        >
          {item.type === "image" ? (
            <img src={item.url} alt="Memory" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
          ) : (
            <div className="w-full h-full relative">
              <video src={item.url} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                <Play className="w-12 h-12 text-white/80" fill="currentColor" />
              </div>
            </div>
          )}

          {/* Hover Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(item.id);
            }}
            className="absolute bottom-4 right-4 p-2 bg-zinc-950/50 hover:bg-zinc-950/80 backdrop-blur-md rounded-full text-zinc-300 transition-all opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0"
          >
            <Heart className={cn("w-5 h-5", item.isFavorite ? "fill-red-500 text-red-500" : "hover:text-white")} />
          </button>
        </motion.div>
      ))}
    </div>
  );
}
