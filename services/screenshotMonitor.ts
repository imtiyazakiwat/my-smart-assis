import * as MediaLibrary from "expo-media-library";
import { Platform } from "react-native";

export interface ScreenshotAsset {
  id: string;
  uri: string;
  filename: string;
  creationTime: number;
}

let lastProcessedScreenshotTime = 0;

export async function requestMediaLibraryPermission(): Promise<boolean> {
  if (Platform.OS === "web") {
    console.log("Media library not available on web");
    return false;
  }

  try {
    console.log("Requesting media library permission...");
    const { status } = await MediaLibrary.requestPermissionsAsync();
    
    if (status === "granted") {
      console.log("Media library permission granted");
      return true;
    } else {
      console.log("Media library permission denied");
      return false;
    }
  } catch (error) {
    console.error("Error requesting media library permission:", error);
    return false;
  }
}

export async function getMediaLibraryPermissionStatus(): Promise<boolean> {
  if (Platform.OS === "web") {
    return false;
  }

  try {
    const { status } = await MediaLibrary.getPermissionsAsync();
    return status === "granted";
  } catch (error) {
    console.error("Error checking permission status:", error);
    return false;
  }
}

export async function getRecentScreenshots(
  limit: number = 20
): Promise<ScreenshotAsset[]> {
  if (Platform.OS === "web") {
    console.log("Screenshot monitoring not available on web");
    return [];
  }

  try {
    const hasPermission = await getMediaLibraryPermissionStatus();
    if (!hasPermission) {
      console.log("No media library permission");
      return [];
    }

    console.log("Fetching recent screenshots...");

    const albums = await MediaLibrary.getAlbumsAsync();
    const screenshotAlbum = albums.find(
      (album) =>
        album.title.toLowerCase().includes("screenshot") ||
        album.title === "Screenshots"
    );

    if (!screenshotAlbum) {
      console.log("No screenshot album found");
      return [];
    }

    const assets = await MediaLibrary.getAssetsAsync({
      album: screenshotAlbum,
      first: limit,
      sortBy: [MediaLibrary.SortBy.creationTime],
      mediaType: [MediaLibrary.MediaType.photo],
    });

    console.log(`Found ${assets.assets.length} screenshots`);

    return assets.assets.map((asset) => ({
      id: asset.id,
      uri: asset.uri,
      filename: asset.filename,
      creationTime: asset.creationTime,
    }));
  } catch (error) {
    console.error("Error fetching screenshots:", error);
    return [];
  }
}

export async function getNewScreenshots(): Promise<ScreenshotAsset[]> {
  if (Platform.OS === "web") {
    return [];
  }

  try {
    const screenshots = await getRecentScreenshots(50);
    
    const newScreenshots = screenshots.filter(
      (screenshot) => screenshot.creationTime > lastProcessedScreenshotTime
    );

    if (newScreenshots.length > 0) {
      console.log(`Found ${newScreenshots.length} new screenshots`);
      lastProcessedScreenshotTime = Math.max(
        ...newScreenshots.map((s) => s.creationTime)
      );
    }

    return newScreenshots;
  } catch (error) {
    console.error("Error getting new screenshots:", error);
    return [];
  }
}

export function initializeLastProcessedTime(): void {
  lastProcessedScreenshotTime = Date.now();
  console.log("Initialized screenshot monitoring timestamp");
}

export async function convertImageToBase64(uri: string): Promise<string> {
  try {
    const response = await fetch(uri);
    const blob = await response.blob();
    
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        resolve(base64.split(",")[1]);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.error("Error converting image to base64:", error);
    throw error;
  }
}
