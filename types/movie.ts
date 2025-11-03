export type MovieStatus = "toWatch" | "watching" | "watched";

export interface Movie {
  id: string;
  title: string;
  posterUrl?: string;
  genre?: string[];
  summary?: string;
  status: MovieStatus;
  rating?: number;
  notes?: string;
  source: string;
  isFavorite: boolean;
  dateAdded: string;
  dateWatched?: string;
  detectedFromImage?: boolean;
}

export interface Reminder {
  id: string;
  title: string;
  description?: string;
  dateTime: string;
  isUrgent: boolean;
  isCompleted: boolean;
  movieId?: string;
  notificationId?: string;
  createdAt: string;
}

export interface MovieRecommendation {
  title: string;
  reason: string;
  genre?: string[];
}
