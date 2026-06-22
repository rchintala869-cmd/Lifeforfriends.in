import { useState, useEffect } from "react";
import { Hero } from "./components/Hero";
import { MediaFeed } from "./components/MediaFeed";
import { Uploader } from "./components/Uploader";
import { Lightbox } from "./components/Lightbox";
import { MediaItem } from "./types";
import { LayoutGrid, PlaySquare, Heart } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type TabType = "all" | "photos" | "videos" | "favorites";

export default function App() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [activeTab, setActiveTab] = useState<TabType>("all");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const fetchMedia = async () => {
    try {
      const res = await fetch("/api/media");
      const data = await res.json();
      setItems(data);
    } catch (e) {
      console.error("Failed to fetch media", e);
    }
  };

  useEffect(() => {
    fetchMedia();
  }, []);

  const handleToggleFavorite = async (id: string) => {
    try {
      await fetch(`/api/media/${id}/favorite`, { method: "POST" });
      setItems(items.map(item => item.id === id ? { ...item, isFavorite: !item.isFavorite } : item));
    } catch (e) {
      console.error("Failed to toggle favorite", e);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await fetch(`/api/media/${id}`, { method: "DELETE" });
      setItems(items.filter(item => item.id !== id));
      setLightboxIndex(null);
    } catch (e) {
      console.error("Failed to delete", e);
    }
  };

  const filteredItems = items.filter(item => {
    if (activeTab === "photos") return item.type === "image";
    if (activeTab === "videos") return item.type === "video";
    if (activeTab === "favorites") return item.isFavorite;
    return true;
  });

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-zinc-800">
      <Hero />
      
      <main className="max-w-7xl mx-auto w-full">
        {/* Navigation Tabs */}
        <div className="flex justify-center mt-12 mb-8 px-4">
          <div className="flex p-1 bg-zinc-900 border border-zinc-800 rounded-full">
            <button 
              onClick={() => setActiveTab("all")}
              className={cn("px-6 py-2.5 rounded-full text-sm font-medium transition-all", activeTab === "all" ? "bg-zinc-800 text-white shadow-sm" : "text-zinc-400 hover:text-zinc-200")}
            >
              All
            </button>
            <button 
              onClick={() => setActiveTab("photos")}
              className={cn("px-6 py-2.5 rounded-full text-sm font-medium flex items-center gap-2 transition-all", activeTab === "photos" ? "bg-zinc-800 text-white shadow-sm" : "text-zinc-400 hover:text-zinc-200")}
            >
              <LayoutGrid className="w-4 h-4" />
              Photos
            </button>
            <button 
              onClick={() => setActiveTab("videos")}
              className={cn("px-6 py-2.5 rounded-full text-sm font-medium flex items-center gap-2 transition-all", activeTab === "videos" ? "bg-zinc-800 text-white shadow-sm" : "text-zinc-400 hover:text-zinc-200")}
            >
              <PlaySquare className="w-4 h-4" />
              Videos
            </button>
            <button 
              onClick={() => setActiveTab("favorites")}
              className={cn("px-6 py-2.5 rounded-full text-sm font-medium flex items-center gap-2 transition-all", activeTab === "favorites" ? "bg-zinc-800 text-white shadow-sm" : "text-zinc-400 hover:text-zinc-200")}
            >
              <Heart className="w-4 h-4" />
              Favorites
            </button>
          </div>
        </div>

        <MediaFeed 
          items={filteredItems} 
          onOpenLightbox={setLightboxIndex} 
          onToggleFavorite={handleToggleFavorite}
        />
      </main>

      {/* Floating Upload Button & Modal handling */}
      <Uploader onUploadComplete={fetchMedia} />

      {/* Lightbox */}
      {lightboxIndex !== null && (
        <Lightbox 
          items={filteredItems}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={setLightboxIndex}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}
