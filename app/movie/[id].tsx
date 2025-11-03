import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  TextInput,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Star, Trash2, Play, Edit3, Save } from "lucide-react-native";
import { useApp } from "@/contexts/AppContext";
import type { MovieStatus } from "@/types/movie";

export default function MovieDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { movies, updateMovie, deleteMovie } = useApp();
  const movie = movies.find((m) => m.id === id);
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [notes, setNotes] = useState(movie?.notes || "");

  if (!movie) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Movie not found</Text>
      </View>
    );
  }

  const handleStatusChange = (status: MovieStatus) => {
    updateMovie(movie.id, {
      status,
      dateWatched: status === "watched" ? new Date().toISOString() : undefined,
    });
  };

  const handleToggleFavorite = () => {
    updateMovie(movie.id, { isFavorite: !movie.isFavorite });
  };

  const handleRating = (rating: number) => {
    updateMovie(movie.id, { rating });
  };

  const handleSaveNotes = () => {
    updateMovie(movie.id, { notes });
    setIsEditingNotes(false);
  };

  const handleDelete = () => {
    Alert.alert("Delete Movie", `Remove "${movie.title}" from your library?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteMovie(movie.id);
          router.back();
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {movie.posterUrl ? (
        <Image source={{ uri: movie.posterUrl }} style={styles.poster} />
      ) : (
        <View style={styles.placeholderPoster}>
          <Play size={48} color="#666" />
        </View>
      )}

      <View style={styles.header}>
        <Text style={styles.title}>{movie.title}</Text>
        <TouchableOpacity onPress={handleToggleFavorite}>
          <Star
            size={28}
            color="#e50914"
            fill={movie.isFavorite ? "#e50914" : "transparent"}
          />
        </TouchableOpacity>
      </View>

      {movie.genre && movie.genre.length > 0 && (
        <View style={styles.genreContainer}>
          {movie.genre.map((g, i) => (
            <View key={i} style={styles.genreBadge}>
              <Text style={styles.genreText}>{g}</Text>
            </View>
          ))}
        </View>
      )}

      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>Source:</Text>
        <Text style={styles.infoValue}>{movie.source}</Text>
      </View>

      {movie.summary && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Summary</Text>
          <Text style={styles.summaryText}>{movie.summary}</Text>
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Status</Text>
        <View style={styles.statusButtons}>
          <TouchableOpacity
            style={[
              styles.statusButton,
              movie.status === "toWatch" && styles.statusButtonActive,
            ]}
            onPress={() => handleStatusChange("toWatch")}
          >
            <Text
              style={[
                styles.statusButtonText,
                movie.status === "toWatch" && styles.statusButtonTextActive,
              ]}
            >
              To Watch
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.statusButton,
              movie.status === "watching" && styles.statusButtonActive,
            ]}
            onPress={() => handleStatusChange("watching")}
          >
            <Text
              style={[
                styles.statusButtonText,
                movie.status === "watching" && styles.statusButtonTextActive,
              ]}
            >
              Watching
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.statusButton,
              movie.status === "watched" && styles.statusButtonActive,
            ]}
            onPress={() => handleStatusChange("watched")}
          >
            <Text
              style={[
                styles.statusButtonText,
                movie.status === "watched" && styles.statusButtonTextActive,
              ]}
            >
              Watched
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Rating</Text>
        <View style={styles.ratingContainer}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity key={star} onPress={() => handleRating(star)}>
              <Star
                size={32}
                color="#e50914"
                fill={movie.rating && movie.rating >= star ? "#e50914" : "transparent"}
              />
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.notesTitleRow}>
          <Text style={styles.sectionTitle}>Notes</Text>
          <TouchableOpacity
            onPress={() =>
              isEditingNotes ? handleSaveNotes() : setIsEditingNotes(true)
            }
          >
            {isEditingNotes ? (
              <Save size={20} color="#e50914" />
            ) : (
              <Edit3 size={20} color="#666" />
            )}
          </TouchableOpacity>
        </View>
        {isEditingNotes ? (
          <TextInput
            style={styles.notesInput}
            placeholder="Add your thoughts..."
            placeholderTextColor="#666"
            value={notes}
            onChangeText={setNotes}
            multiline
            autoFocus
          />
        ) : (
          <Text style={styles.notesText}>
            {movie.notes || "No notes yet. Tap the edit icon to add some."}
          </Text>
        )}
      </View>

      <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
        <Trash2 size={20} color="#fff" />
        <Text style={styles.deleteButtonText}>Delete Movie</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0a0a0a",
  },
  content: {
    paddingBottom: 40,
  },
  poster: {
    width: "100%",
    height: 400,
    backgroundColor: "#1a1a1a",
  },
  placeholderPoster: {
    width: "100%",
    height: 400,
    backgroundColor: "#1a1a1a",
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold" as const,
    color: "#fff",
    flex: 1,
    marginRight: 12,
  },
  genreContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  genreBadge: {
    backgroundColor: "#1a1a1a",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  genreText: {
    color: "#999",
    fontSize: 13,
  },
  infoRow: {
    flexDirection: "row",
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  infoLabel: {
    color: "#666",
    fontSize: 14,
    marginRight: 8,
  },
  infoValue: {
    color: "#fff",
    fontSize: 14,
  },
  section: {
    paddingHorizontal: 20,
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold" as const,
    color: "#fff",
    marginBottom: 12,
  },
  summaryText: {
    color: "#ccc",
    fontSize: 15,
    lineHeight: 22,
  },
  statusButtons: {
    flexDirection: "row",
    gap: 8,
  },
  statusButton: {
    flex: 1,
    backgroundColor: "#1a1a1a",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  statusButtonActive: {
    backgroundColor: "#e50914",
  },
  statusButtonText: {
    color: "#666",
    fontSize: 14,
    fontWeight: "600" as const,
  },
  statusButtonTextActive: {
    color: "#fff",
  },
  ratingContainer: {
    flexDirection: "row",
    gap: 12,
  },
  notesTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  notesInput: {
    backgroundColor: "#1a1a1a",
    color: "#fff",
    fontSize: 15,
    padding: 16,
    borderRadius: 12,
    minHeight: 100,
  },
  notesText: {
    color: "#ccc",
    fontSize: 15,
    lineHeight: 22,
  },
  errorText: {
    color: "#666",
    fontSize: 16,
    textAlign: "center",
    marginTop: 100,
  },
  deleteButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#1a1a1a",
    marginHorizontal: 20,
    marginTop: 32,
    padding: 16,
    borderRadius: 12,
  },
  deleteButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600" as const,
  },
});
