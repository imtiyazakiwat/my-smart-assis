import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useMutation } from "@tanstack/react-query";
import { Sparkles, Plus } from "lucide-react-native";
import { useApp } from "@/contexts/AppContext";
import { generateRecommendations } from "@/services/movieService";
import type { MovieRecommendation } from "@/types/movie";

export default function RecommendationsScreen() {
  const { getFavoriteMovies, getWatchedMovies } = useApp();
  const insets = useSafeAreaInsets();

  const recommendationsMutation = useMutation({
    mutationFn: async () => {
      const favorites = getFavoriteMovies();
      const watched = getWatchedMovies();
      return generateRecommendations(favorites, watched);
    },
  });

  const handleGenerateRecommendations = () => {
    recommendationsMutation.mutate();
  };

  const hasMovies = getFavoriteMovies().length > 0 || getWatchedMovies().length > 0;

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <Text style={styles.title}>For You</Text>
        <Text style={styles.subtitle}>Personalized recommendations</Text>
      </View>

      {!hasMovies && (
        <View style={styles.emptyContainer}>
          <Sparkles size={48} color="#333" />
          <Text style={styles.emptyText}>
            Add some favorite movies to get personalized recommendations
          </Text>
        </View>
      )}

      {hasMovies && !recommendationsMutation.data && (
        <View style={styles.centerContainer}>
          <TouchableOpacity
            style={styles.generateButton}
            onPress={handleGenerateRecommendations}
            disabled={recommendationsMutation.isPending}
          >
            {recommendationsMutation.isPending ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Sparkles size={24} color="#fff" />
                <Text style={styles.generateButtonText}>Generate Recommendations</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      )}

      {recommendationsMutation.data && recommendationsMutation.data.length > 0 && (
        <FlatList
          data={recommendationsMutation.data}
          keyExtractor={(item, index) => `${item.title}-${index}`}
          renderItem={({ item }: { item: MovieRecommendation }) => (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <TouchableOpacity style={styles.addButton}>
                  <Plus size={20} color="#fff" />
                </TouchableOpacity>
              </View>
              {item.genre && item.genre.length > 0 && (
                <View style={styles.genreContainer}>
                  {item.genre.map((g, i) => (
                    <View key={i} style={styles.genreBadge}>
                      <Text style={styles.genreText}>{g}</Text>
                    </View>
                  ))}
                </View>
              )}
              <Text style={styles.reasonText}>{item.reason}</Text>
            </View>
          )}
          contentContainerStyle={styles.list}
          ListFooterComponent={
            <TouchableOpacity
              style={styles.regenerateButton}
              onPress={handleGenerateRecommendations}
              disabled={recommendationsMutation.isPending}
            >
              <Sparkles size={20} color="#e50914" />
              <Text style={styles.regenerateButtonText}>Generate New</Text>
            </TouchableOpacity>
          }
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
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold" as const,
    color: "#fff",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
    paddingHorizontal: 40,
  },
  emptyText: {
    color: "#666",
    fontSize: 16,
    textAlign: "center",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  generateButton: {
    backgroundColor: "#e50914",
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  generateButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600" as const,
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  card: {
    backgroundColor: "#1a1a1a",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold" as const,
    color: "#fff",
    flex: 1,
  },
  addButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#e50914",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 12,
  },
  genreContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  genreBadge: {
    backgroundColor: "#2a2a2a",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  genreText: {
    color: "#999",
    fontSize: 12,
  },
  reasonText: {
    color: "#ccc",
    fontSize: 14,
    lineHeight: 20,
  },
  regenerateButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    marginTop: 8,
  },
  regenerateButtonText: {
    color: "#e50914",
    fontSize: 16,
    fontWeight: "600" as const,
  },
});
