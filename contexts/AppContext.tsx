import AsyncStorage from "@react-native-async-storage/async-storage";
import createContextHook from "@nkzw/create-context-hook";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Platform } from "react-native";
import type { Movie, Reminder } from "@/types/movie";
import {
  fetchMoviesFromFirestore,
  fetchRemindersFromFirestore,
  addMovieToFirestore,
  updateMovieInFirestore,
  deleteMovieFromFirestore,
  addReminderToFirestore,
  updateReminderInFirestore,
  deleteReminderFromFirestore,
} from "@/services/firebase";
import {
  getNewScreenshots,
  initializeLastProcessedTime,
  convertImageToBase64,
  requestMediaLibraryPermission,
  getMediaLibraryPermissionStatus,
} from "@/services/screenshotMonitor";
import { detectMovieFromImage } from "@/services/movieService";

const MONITORING_ENABLED_KEY = "screenshot_monitoring_enabled";

export const [AppProvider, useApp] = createContextHook(() => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [hasPermission, setHasPermission] = useState(false);
  const [processingScreenshot, setProcessingScreenshot] = useState(false);
  const monitoringIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const checkPermissionStatus = async () => {
    if (Platform.OS === "web") return;
    const status = await getMediaLibraryPermissionStatus();
    setHasPermission(status);
  };

  const processNewScreenshots = useCallback(async () => {
    if (processingScreenshot) return;

    try {
      setProcessingScreenshot(true);
      const newScreenshots = await getNewScreenshots();

      for (const screenshot of newScreenshots) {
        console.log("Processing screenshot:", screenshot.filename);

        const base64 = await convertImageToBase64(screenshot.uri);
        const result = await detectMovieFromImage(base64);

        if (result.movie) {
          setMovies((currentMovies) => {
            const existingMovie = currentMovies.find(
              (m) => m.title.toLowerCase() === result.movie!.title!.toLowerCase()
            );

            if (!existingMovie) {
              const newMovie: Omit<Movie, "id"> = {
                title: result.movie!.title || "Unknown",
                posterUrl: result.movie!.posterUrl || "",
                genre: result.movie!.genre || [],
                summary: result.movie!.summary || "",
                status: "toWatch",
                source: `Screenshot (${screenshot.filename})`,
                isFavorite: false,
                dateAdded: new Date().toISOString(),
                detectedFromImage: true,
              };

              addMovieToFirestore(newMovie)
                .then((id) => {
                  setMovies((prev) => [{ ...newMovie, id }, ...prev]);
                  console.log("Movie added from screenshot:", newMovie.title);
                })
                .catch((error) => {
                  console.error("Failed to add movie to Firestore:", error);
                });

              return currentMovies;
            } else {
              console.log("Movie already exists:", result.movie!.title);
              return currentMovies;
            }
          });
        }
      }
    } catch (error) {
      console.error("Error processing screenshots:", error);
    } finally {
      setProcessingScreenshot(false);
    }
  }, [processingScreenshot]);

  const startMonitoring = useCallback(async () => {
    if (Platform.OS === "web") return;

    const hasAccess = await getMediaLibraryPermissionStatus();
    if (!hasAccess) {
      console.log("Cannot start monitoring without permission");
      return;
    }

    if (monitoringIntervalRef.current) {
      console.log("Monitoring already running");
      return;
    }

    initializeLastProcessedTime();
    setIsMonitoring(true);
    await AsyncStorage.setItem(MONITORING_ENABLED_KEY, "true");

    monitoringIntervalRef.current = setInterval(() => {
      processNewScreenshots();
    }, 5000) as ReturnType<typeof setInterval>;

    console.log("Screenshot monitoring started");
  }, [processNewScreenshots]);

  useEffect(() => {
    const init = async () => {
      await checkPermissionStatus();
      await loadData();
    };
    init();
  }, []);

  const loadData = async () => {
    try {
      const [moviesData, remindersData, monitoringEnabled] = await Promise.all([
        fetchMoviesFromFirestore(),
        fetchRemindersFromFirestore(),
        AsyncStorage.getItem(MONITORING_ENABLED_KEY),
      ]);

      setMovies(moviesData);
      setReminders(remindersData);

      if (monitoringEnabled === "true" && Platform.OS !== "web") {
        setTimeout(() => startMonitoring(), 1000);
      }
    } catch (error) {
      console.error("Failed to load data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const stopMonitoring = useCallback(async () => {
    if (monitoringIntervalRef.current) {
      clearInterval(monitoringIntervalRef.current);
      monitoringIntervalRef.current = null;
    }

    setIsMonitoring(false);
    await AsyncStorage.setItem(MONITORING_ENABLED_KEY, "false");
    console.log("Screenshot monitoring stopped");
  }, []);

  const requestPermission = useCallback(async () => {
    const granted = await requestMediaLibraryPermission();
    setHasPermission(granted);
    return granted;
  }, []);

  const addMovie = useCallback(async (movie: Omit<Movie, "id">) => {
    try {
      const id = await addMovieToFirestore(movie);
      const newMovie = { ...movie, id };
      setMovies((prev) => [newMovie, ...prev]);
    } catch (error) {
      console.error("Failed to add movie:", error);
    }
  }, []);

  const updateMovie = useCallback(async (id: string, updates: Partial<Movie>) => {
    try {
      await updateMovieInFirestore(id, updates);
      setMovies((prev) =>
        prev.map((m) => (m.id === id ? { ...m, ...updates } : m))
      );
    } catch (error) {
      console.error("Failed to update movie:", error);
    }
  }, []);

  const deleteMovie = useCallback(async (id: string) => {
    try {
      await deleteMovieFromFirestore(id);
      setMovies((prev) => prev.filter((m) => m.id !== id));
    } catch (error) {
      console.error("Failed to delete movie:", error);
    }
  }, []);

  const addReminder = useCallback(async (reminder: Omit<Reminder, "id">) => {
    try {
      const id = await addReminderToFirestore(reminder);
      const newReminder = { ...reminder, id };
      setReminders((prev) => [newReminder, ...prev]);
    } catch (error) {
      console.error("Failed to add reminder:", error);
    }
  }, []);

  const updateReminder = useCallback(async (id: string, updates: Partial<Reminder>) => {
    try {
      await updateReminderInFirestore(id, updates);
      setReminders((prev) =>
        prev.map((r) => (r.id === id ? { ...r, ...updates } : r))
      );
    } catch (error) {
      console.error("Failed to update reminder:", error);
    }
  }, []);

  const deleteReminder = useCallback(async (id: string) => {
    try {
      await deleteReminderFromFirestore(id);
      setReminders((prev) => prev.filter((r) => r.id !== id));
    } catch (error) {
      console.error("Failed to delete reminder:", error);
    }
  }, []);

  const getFavoriteMovies = useCallback(() => movies.filter((m) => m.isFavorite), [movies]);

  const getWatchedMovies = useCallback(() => movies.filter((m) => m.status === "watched"), [movies]);

  const getActiveReminders = useCallback(() =>
    reminders
      .filter((r) => !r.isCompleted)
      .sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime()), [reminders]);

  return useMemo(
    () => ({
      movies,
      reminders,
      isLoading,
      isMonitoring,
      hasPermission,
      processingScreenshot,
      addMovie,
      updateMovie,
      deleteMovie,
      addReminder,
      updateReminder,
      deleteReminder,
      getFavoriteMovies,
      getWatchedMovies,
      getActiveReminders,
      startMonitoring,
      stopMonitoring,
      requestPermission,
    }),
    [
      movies,
      reminders,
      isLoading,
      isMonitoring,
      hasPermission,
      processingScreenshot,
      addMovie,
      updateMovie,
      deleteMovie,
      addReminder,
      updateReminder,
      deleteReminder,
      getFavoriteMovies,
      getWatchedMovies,
      getActiveReminders,
      startMonitoring,
      stopMonitoring,
      requestPermission,
    ]
  );
});
