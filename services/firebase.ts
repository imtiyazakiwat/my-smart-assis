import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  query,
  orderBy,
} from "firebase/firestore";
import type { Movie, Reminder } from "@/types/movie";

const firebaseConfig = {
  apiKey: "AIzaSyAABkoDF5xnR649mX6knVwg2vah8nbW6HE",
  authDomain: "my-smart-assis-1347b.firebaseapp.com",
  projectId: "my-smart-assis-1347b",
  storageBucket: "my-smart-assis-1347b.firebasestorage.app",
  messagingSenderId: "583914080157",
  appId: "1:583914080157:web:1478e5146c65e25d8ad174",
  measurementId: "G-TCHLZ8FBWK",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

export const moviesCollection = collection(db, "movies");
export const remindersCollection = collection(db, "reminders");

export async function fetchMoviesFromFirestore(): Promise<Movie[]> {
  try {
    console.log("Fetching movies from Firestore...");
    const q = query(moviesCollection, orderBy("dateAdded", "desc"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Movie[];
  } catch (error) {
    console.error("Error fetching movies:", error);
    return [];
  }
}

export async function addMovieToFirestore(
  movie: Omit<Movie, "id">
): Promise<string> {
  try {
    console.log("Adding movie to Firestore:", movie.title);
    const docRef = await addDoc(moviesCollection, {
      ...movie,
      dateAdded: movie.dateAdded || new Date().toISOString(),
    });
    return docRef.id;
  } catch (error) {
    console.error("Error adding movie:", error);
    throw error;
  }
}

export async function updateMovieInFirestore(
  id: string,
  updates: Partial<Movie>
): Promise<void> {
  try {
    console.log("Updating movie in Firestore:", id);
    const movieRef = doc(db, "movies", id);
    await updateDoc(movieRef, updates);
  } catch (error) {
    console.error("Error updating movie:", error);
    throw error;
  }
}

export async function deleteMovieFromFirestore(id: string): Promise<void> {
  try {
    console.log("Deleting movie from Firestore:", id);
    const movieRef = doc(db, "movies", id);
    await deleteDoc(movieRef);
  } catch (error) {
    console.error("Error deleting movie:", error);
    throw error;
  }
}

export async function fetchRemindersFromFirestore(): Promise<Reminder[]> {
  try {
    console.log("Fetching reminders from Firestore...");
    const q = query(remindersCollection, orderBy("dateTime", "asc"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Reminder[];
  } catch (error) {
    console.error("Error fetching reminders:", error);
    return [];
  }
}

export async function addReminderToFirestore(
  reminder: Omit<Reminder, "id">
): Promise<string> {
  try {
    console.log("Adding reminder to Firestore:", reminder.title);
    const docRef = await addDoc(remindersCollection, {
      ...reminder,
      createdAt: reminder.createdAt || new Date().toISOString(),
    });
    return docRef.id;
  } catch (error) {
    console.error("Error adding reminder:", error);
    throw error;
  }
}

export async function updateReminderInFirestore(
  id: string,
  updates: Partial<Reminder>
): Promise<void> {
  try {
    console.log("Updating reminder in Firestore:", id);
    const reminderRef = doc(db, "reminders", id);
    await updateDoc(reminderRef, updates);
  } catch (error) {
    console.error("Error updating reminder:", error);
    throw error;
  }
}

export async function deleteReminderFromFirestore(id: string): Promise<void> {
  try {
    console.log("Deleting reminder from Firestore:", id);
    const reminderRef = doc(db, "reminders", id);
    await deleteDoc(reminderRef);
  } catch (error) {
    console.error("Error deleting reminder:", error);
    throw error;
  }
}
