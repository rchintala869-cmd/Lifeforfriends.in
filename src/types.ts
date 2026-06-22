export interface MediaItem {
  id: string;
  type: "image" | "video";
  url: string;
  isFavorite: boolean;
  createdAt: string;
}
