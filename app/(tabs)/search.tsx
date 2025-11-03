import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useMutation } from "@tanstack/react-query";
import { Search as SearchIcon } from "lucide-react-native";
import { searchMovies } from "@/services/movieService";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function SearchScreen() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<string[]>([]);
  const insets = useSafeAreaInsets();

  const searchMutation = useMutation({
    mutationFn: searchMovies,
    onSuccess: (data) => {
      setResults(data);
    },
  });

  const handleSearch = () => {
    if (query.trim()) {
      searchMutation.mutate(query);
    }
  };

  return (
    <View style={styles.background}>
      <View style={[styles.container, { paddingTop: insets.top + 20 }]}>
        <Text style={styles.title}>Search Movies</Text>

        <View style={styles.searchContainer}>
          <SearchIcon size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search for movies..."
            placeholderTextColor="#666"
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
        </View>

        {searchMutation.isPending && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#e50914" />
            <Text style={styles.loadingText}>Searching...</Text>
          </View>
        )}

        {results.length > 0 && !searchMutation.isPending && (
          <FlatList
            data={results}
            keyExtractor={(item, index) => `${item}-${index}`}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.resultItem}>
                <Text style={styles.resultText}>{item}</Text>
              </TouchableOpacity>
            )}
            contentContainerStyle={styles.resultsList}
          />
        )}

        {!searchMutation.isPending && query && results.length === 0 && (
          <View style={styles.emptyContainer}>
            <SearchIcon size={48} color="#333" />
            <Text style={styles.emptyText}>
              {searchMutation.isError
                ? "Failed to search. Try again."
                : "No results found"}
            </Text>
          </View>
        )}

        {!query && !searchMutation.isPending && (
          <View style={styles.emptyContainer}>
            <SearchIcon size={48} color="#333" />
            <Text style={styles.emptyText}>
              Search for movies by title, genre, or actor
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: "#0a0a0a",
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold" as const,
    color: "#fff",
    marginBottom: 20,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1a1a1a",
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    color: "#fff",
    fontSize: 16,
    paddingVertical: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  loadingText: {
    color: "#666",
    fontSize: 16,
  },
  resultsList: {
    paddingBottom: 20,
  },
  resultItem: {
    backgroundColor: "#1a1a1a",
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
  },
  resultText: {
    color: "#fff",
    fontSize: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
  },
  emptyText: {
    color: "#666",
    fontSize: 16,
    textAlign: "center",
    paddingHorizontal: 40,
  },
});
