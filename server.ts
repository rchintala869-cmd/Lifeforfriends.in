import express from "express";
import path from "path";
import multer from "multer";
import { v4 as uuidv4 } from "uuid";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { put, del } from "@vercel/blob";
import { kv } from "@vercel/kv";

const UPLOADS_DIR = path.join(process.cwd(), "uploads");
const DATA_FILE = path.join(process.cwd(), "data.json");

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

interface MediaItem {
  id: string;
  type: "image" | "video";
  url: string;
  isFavorite: boolean;
  createdAt: string;
}

let mediaItems: MediaItem[] = [];

// Setup local persistence
if (fs.existsSync(DATA_FILE)) {
  try {
    const rawData = fs.readFileSync(DATA_FILE, "utf-8");
    mediaItems = JSON.parse(rawData);
  } catch (e) {
    console.error("Failed to load data", e);
  }
}

const isVercelEnvironment = !!process.env.KV_REST_API_URL && !!process.env.BLOB_READ_WRITE_TOKEN;

// Sync Data Function
const saveData = async (items: MediaItem[]) => {
  if (isVercelEnvironment) {
    try {
      await kv.set("media_items", items);
    } catch (e) {
      console.error("Failed to save to Vercel KV", e);
    }
  } else {
    try {
      fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2));
    } catch (e) {
      console.error("Failed to save local data", e);
    }
  }
};

const loadData = async (): Promise<MediaItem[]> => {
  if (isVercelEnvironment) {
    try {
      const items = await kv.get<MediaItem[]>("media_items");
      return items || [];
    } catch (e) {
      console.error("Failed to load from Vercel KV", e);
      return [];
    }
  }
  return mediaItems;
};

// Storage setup for multer
const diskStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, UPLOADS_DIR);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, uuidv4() + ext);
  },
});

// Use memory storage if Vercel is configured, else disk storage
const upload = multer({
  storage: multer.memoryStorage(),
});

const app = express();
export default app;

app.use(express.json());

// Serve the uploads directory statically for local development
app.use("/uploads", express.static(UPLOADS_DIR));

// --- API Routes ---

app.get("/api/media", async (req, res) => {
  const items = await loadData();
  res.json(items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
});

app.post("/api/upload", upload.single("file"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  const ext = path.extname(req.file.originalname);
  const filename = uuidv4() + ext;
  const isVideo = req.file.mimetype.startsWith("video/");
  
  let fileUrl = "";

  try {
    if (isVercelEnvironment) {
      // Upload to Vercel Blob
      const blob = await put(filename, req.file.buffer, {
        access: 'public',
      });
      fileUrl = blob.url;
    } else {
      // Local upload fallback
      const filePath = path.join(UPLOADS_DIR, filename);
      fs.writeFileSync(filePath, req.file.buffer);
      fileUrl = `/uploads/${filename}`;
      mediaItems = await loadData(); // Ensure local state is loaded
    }

    const newItem: MediaItem = {
      id: uuidv4(),
      type: isVideo ? "video" : "image",
      url: fileUrl,
      isFavorite: false,
      createdAt: new Date().toISOString(),
    };

    const items = await loadData();
    items.push(newItem);
    await saveData(items);
    
    if (!isVercelEnvironment) {
       mediaItems = items;
    }

    res.status(201).json(newItem);
  } catch (e) {
    console.error("Upload failed", e);
    res.status(500).json({ error: "Failed to upload file" });
  }
});

app.delete("/api/media/:id", async (req, res) => {
  const { id } = req.params;
  const items = await loadData();
  const index = items.findIndex((item) => item.id === id);

  if (index !== -1) {
    const item = items[index];
    
    try {
      if (isVercelEnvironment && item.url.includes("public.blob.vercel-storage.com")) {
          await del(item.url);
      } else if (!isVercelEnvironment) {
          const filePath = path.join(process.cwd(), item.url);
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
      }
    } catch (e) {
       console.error("Failed to delete file", e);
    }
    
    items.splice(index, 1);
    await saveData(items);
    
    if (!isVercelEnvironment) {
       mediaItems = items;
    }

    res.json({ success: true });
  } else {
    res.status(404).json({ error: "Media not found" });
  }
});

app.post("/api/media/:id/favorite", async (req, res) => {
  const { id } = req.params;
  const items = await loadData();
  const item = items.find((item) => item.id === id);

  if (item) {
    item.isFavorite = !item.isFavorite;
    await saveData(items);
    
    if (!isVercelEnvironment) {
       mediaItems = items;
    }
    
    res.json(item);
  } else {
    res.status(404).json({ error: "Media not found" });
  }
});

async function startServer() {
  const PORT = process.env.PORT || 3000;

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
  startServer();
}

