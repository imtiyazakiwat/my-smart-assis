import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, Platform, ActivityIndicator } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Plus, Star, Play, Camera, CheckCircle, XCircle } from "lucide-react-native";
import { useApp } from "@/contexts/AppContext";
import type { Movie } from "@/types/movie";

export default function MoviesScreen() {
  const {
    movies,
    isMonitoring,
    hasPermission,
    processingScreenshot,
    startMonitoring,
    stopMonitoring,
    requestPermission,
  } = useApp();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const handleToggleMonitoring = async () => {
    if (!hasPermission) {
      const granted = await requestPermission();
      if (!granted) return;
    }

    if (isMonitoring) {
      await stopMonitoring();
    } else {
      await startMonitoring();
    }
  };

  const toWatch = movies.filter((m) => m.status === "toWatch");
  const watching = movies.filter((m) => m.status === "watching");
  const watched = movies.filter((m) => m.status === "watched");

  const renderMovieCard = ({ item }: { item: Movie }) => (
    <TouchableOpacity
      style={styles.movieCard}
      onPress={() => router.push(`/movie/${item.id}` as any)}
    >
      {item.posterUrl ? (
        <Image source={{ uri: item.posterUrl }} style={styles.poster} />
      ) : (
        <View style={styles.placeholderPoster}>
          <Play size={32} color="#666" />
        </View>
      )}
      <View style={styles.movieInfo}>
        <Text style={styles.movieTitle} numberOfLines={2}>
          {item.title}
        </Text>
        {item.genre && item.genre.length > 0 && (
          <Text style={styles.movieGenre} numberOfLines={1}>
            {item.genre.join(", ")}
          </Text>
        )}
        {item.isFavorite && (
          <View style={styles.favoriteContainer}>
            <Star size={14} color="#e50914" fill="#e50914" />
            <Text style={styles.favoriteText}>Favorite</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  const renderSection = (title: string, data: Movie[]) => {
    if (data.length === 0) return null;

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <FlatList
          data={data}
          keyExtractor={(item) => item.id}
          renderItem={renderMovieCard}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.sectionList}
        />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <Text style={styles.title}>My Movies</Text>
        <View style={styles.headerActions}>
          {Platform.OS !== "web" && (
            <TouchableOpacity
              style={[
                styles.monitorButton,
                isMonitoring && styles.monitorButtonActive,
              ]}
              onPress={handleToggleMonitoring}
            >
              {processingScreenshot ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <Camera size={18} color="#fff" />
                  {isMonitoring && (
                    <View style={styles.activeIndicator} />
                  )}
                </>
              )}
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => router.push("/add-movie")}
          >
            <Plus size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {Platform.OS !== "web" && !hasPermission && (
        <View style={styles.permissionBanner}>
          <XCircle size={20} color="#f59e0b" />
          <Text style={styles.permissionText}>
            Grant media library access to enable screenshot monitoring
          </Text>
          <TouchableOpacity
            style={styles.permissionButton}
            onPress={requestPermission}
          >
            <Text style={styles.permissionButtonText}>Grant</Text>
          </TouchableOpacity>
        </View>
      )}

      {Platform.OS !== "web" && isMonitoring && (
        <View style={styles.statusBanner}>
          <CheckCircle size={20} color="#10b981" />
          <Text style={styles.statusText}>
            Screenshot monitoring active
          </Text>
        </View>
      )}

      {movies.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Play size={64} color="#333" />
          <Text style={styles.emptyTitle}>No movies yet</Text>
          <Text style={styles.emptyText}>
            Add movies by uploading screenshots or searching
          </Text>
          <TouchableOpacity
            style={styles.emptyButton}
            onPress={() => router.push("/add-movie")}
          >
            <Plus size={20} color="#fff" />
            <Text style={styles.emptyButtonText}>Add Your First Movie</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={[1]}
          renderItem={() => (
            <>
              {renderSection("Continue Watching", watching)}
              {renderSection("To Watch", toWatch)}
              {renderSection("Watched", watched)}
            </>
          )}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0a0a0a",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold" as const,
    color: "#fff",
  },
  headerActions: {
    flexDirection: "row",
    gap: 12,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#e50914",
    justifyContent: "center",
    alignItems: "center",
  },
  monitorButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#333",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  monitorButtonActive: {
    backgroundColor: "#10b981",
  },
  activeIndicator: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#fff",
  },
  permissionBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#fef3c7",
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginHorizontal: 20,
    borderRadius: 12,
    marginBottom: 16,
  },
  permissionText: {
    flex: 1,
    fontSize: 14,
    color: "#92400e",
  },
  permissionButton: {
    backgroundColor: "#f59e0b",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  permissionButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600" as const,
  },
  statusBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#d1fae5",
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginHorizontal: 20,
    borderRadius: 12,
    marginBottom: 16,
  },
  statusText: {
    flex: 1,
    fontSize: 14,
    color: "#065f46",
    fontWeight: "500" as const,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
    gap: 16,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: "bold" as const,
    color: "#fff",
  },
  emptyText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },
  emptyButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#e50914",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 8,
  },
  emptyButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600" as const,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold" as const,
    color: "#fff",
    marginLeft: 20,
    marginBottom: 16,
  },
  sectionList: {
    paddingLeft: 20,
    gap: 12,
  },
  movieCard: {
    width: 140,
  },
  poster: {
    width: 140,
    height: 200,
    borderRadius: 12,
    backgroundColor: "#1a1a1a",
  },
  placeholderPoster: {
    width: 140,
    height: 200,
    borderRadius: 12,
    backgroundColor: "#1a1a1a",
    justifyContent: "center",
    alignItems: "center",
  },
  movieInfo: {
    marginTop: 8,
    gap: 4,
  },
  movieTitle: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#fff",
  },
  movieGenre: {
    fontSize: 12,
    color: "#666",
  },
  favoriteContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  favoriteText: {
    fontSize: 11,
    color: "#e50914",
    fontWeight: "600" as const,
  },
});
