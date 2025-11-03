import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";
import { useMutation } from "@tanstack/react-query";
import * as ImagePicker from "expo-image-picker";
import { Image, Plus, Camera } from "lucide-react-native";
import { useApp } from "@/contexts/AppContext";
import { detectMovieFromImage } from "@/services/movieService";
import { fetchMovieFromOMDB } from "@/services/omdbService";
import type { Movie } from "@/types/movie";

export default function AddMovieScreen() {
  const router = useRouter();
  const { addMovie } = useApp();
  const [movieTitle, setMovieTitle] = useState("");
  const [isDetecting, setIsDetecting] = useState(false);

  const detectMutation = useMutation({
    mutationFn: async (imageBase64: string) => {
      const result = await detectMovieFromImage(imageBase64);
      if (!result.movie || !result.movie.title) {
        throw new Error(result.error || "No movie detected");
      }
      return result.movie;
    },
    onSuccess: async (movieData) => {
      const newMovie: Omit<Movie, "id"> = {
        title: movieData.title || "",
        genre: movieData.genre || [],
        summary: movieData.summary,
        posterUrl: movieData.posterUrl,
        status: "toWatch",
        isFavorite: false,
        source: "Screenshot Upload",
        dateAdded: new Date().toISOString(),
        detectedFromImage: true,
      };
      await addMovie(newMovie);
      Alert.alert("Success", `Added "${newMovie.title}" to your library`, [
        { text: "OK", onPress: () => router.back() },
      ]);
    },
    onError: (error: Error) => {
      Alert.alert("Error", error.message || "Failed to detect movie");
    },
  });

  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Please allow access to your photos");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images" as ImagePicker.MediaTypeOptions,
      quality: 0.8,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      setIsDetecting(true);
      detectMutation.mutate(`data:image/jpeg;base64,${result.assets[0].base64}`);
      setIsDetecting(false);
    }
  };

  const handleTakePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Please allow camera access");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      setIsDetecting(true);
      detectMutation.mutate(`data:image/jpeg;base64,${result.assets[0].base64}`);
      setIsDetecting(false);
    }
  };

  const handleManualAdd = async () => {
    if (!movieTitle.trim()) {
      Alert.alert("Error", "Please enter a movie title");
      return;
    }

    const omdbData = await fetchMovieFromOMDB(movieTitle.trim());

    const newMovie: Omit<Movie, "id"> = {
      title: omdbData?.title || movieTitle.trim(),
      genre: omdbData?.genre || [],
      summary: omdbData?.plot || undefined,
      posterUrl: omdbData?.posterUrl,
      status: "toWatch",
      isFavorite: false,
      source: "Manual Entry",
      dateAdded: new Date().toISOString(),
      detectedFromImage: false,
    };

    await addMovie(newMovie);
    Alert.alert("Success", `Added "${newMovie.title}" to your library`, [
      { text: "OK", onPress: () => router.back() },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Upload Screenshot</Text>
        <Text style={styles.sectionDescription}>
          Upload a screenshot of a movie poster or title
        </Text>

        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={styles.imageButton}
            onPress={handlePickImage}
            disabled={detectMutation.isPending || isDetecting}
          >
            <Image size={24} color="#fff" />
            <Text style={styles.imageButtonText}>From Gallery</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.imageButton}
            onPress={handleTakePhoto}
            disabled={detectMutation.isPending || isDetecting}
          >
            <Camera size={24} color="#fff" />
            <Text style={styles.imageButtonText}>Take Photo</Text>
          </TouchableOpacity>
        </View>

        {(detectMutation.isPending || isDetecting) && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#e50914" />
            <Text style={styles.loadingText}>Detecting movie...</Text>
          </View>
        )}
      </View>

      <View style={styles.divider} />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Manual Entry</Text>
        <Text style={styles.sectionDescription}>Or enter a movie title manually</Text>

        <TextInput
          style={styles.input}
          placeholder="Movie title..."
          placeholderTextColor="#666"
          value={movieTitle}
          onChangeText={setMovieTitle}
          returnKeyType="done"
          onSubmitEditing={handleManualAdd}
        />

        <TouchableOpacity
          style={styles.addButton}
          onPress={handleManualAdd}
          disabled={!movieTitle.trim()}
        >
          <Plus size={20} color="#fff" />
          <Text style={styles.addButtonText}>Add Movie</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0a0a0a",
  },
  content: {
    padding: 20,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold" as const,
    color: "#fff",
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    color: "#666",
    marginBottom: 20,
  },
  buttonRow: {
    flexDirection: "row",
    gap: 12,
  },
  imageButton: {
    flex: 1,
    backgroundColor: "#1a1a1a",
    padding: 20,
    borderRadius: 12,
    alignItems: "center",
    gap: 8,
  },
  imageButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600" as const,
  },
  loadingContainer: {
    alignItems: "center",
    marginTop: 20,
    gap: 12,
  },
  loadingText: {
    color: "#666",
    fontSize: 14,
  },
  divider: {
    height: 1,
    backgroundColor: "#1a1a1a",
    marginVertical: 20,
  },
  input: {
    backgroundColor: "#1a1a1a",
    color: "#fff",
    fontSize: 16,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  addButton: {
    backgroundColor: "#e50914",
    padding: 16,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  addButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600" as const,
  },
});
