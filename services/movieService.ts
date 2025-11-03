import { generateObject, generateText } from "@rork/toolkit-sdk";
import { z } from "zod";
import type { Movie, MovieRecommendation } from "@/types/movie";
import { fetchMovieFromOMDB } from "@/services/omdbService";

const movieDetectionSchema = z.object({
  movieName: z.string(),
  isMovieDetected: z.boolean(),
});

export async function detectMovieFromImage(
  imageBase64: string
): Promise<{ movie: Partial<Movie> | null; error?: string }> {
  try {
    console.log("Analyzing image for movie detection...");

    const detection = await generateObject({
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Analyze this screenshot and determine if it contains a movie title, poster, or reference to a movie. If it does, extract ONLY the movie name/title. If no movie is detected, set isMovieDetected to false. Be precise with the movie name.",
            },
            {
              type: "image",
              image: imageBase64,
            },
          ],
        },
      ],
      schema: movieDetectionSchema,
    });

    if (!detection.isMovieDetected) {
      console.log("No movie detected in image");
      return { movie: null, error: "No movie detected in this image" };
    }

    console.log("Movie detected:", detection.movieName);

    const omdbData = await fetchMovieFromOMDB(detection.movieName);

    if (!omdbData) {
      console.log("Movie not found in OMDB, returning basic info");
      return {
        movie: {
          title: detection.movieName,
          genre: [],
          summary: "",
          posterUrl: "",
        },
      };
    }

    return {
      movie: {
        title: omdbData.title,
        genre: omdbData.genre,
        summary: omdbData.plot,
        posterUrl: omdbData.posterUrl,
      },
    };
  } catch (error) {
    console.error("Error detecting movie:", error);
    return { movie: null, error: "Failed to analyze image" };
  }
}

export async function generateMovieSummary(
  title: string
): Promise<string | null> {
  try {
    console.log("Generating summary for:", title);

    const summary = await generateText({
      messages: [
        {
          role: "user",
          content: `Provide a concise 2-3 sentence summary of the movie "${title}". Include the genre and main plot points.`,
        },
      ],
    });

    return summary;
  } catch (error) {
    console.error("Error generating summary:", error);
    return null;
  }
}

const recommendationsSchema = z.object({
  recommendations: z.array(
    z.object({
      title: z.string(),
      reason: z.string(),
      genre: z.array(z.string()).optional(),
    })
  ),
});

export async function generateRecommendations(
  favoriteMovies: Movie[],
  watchedMovies: Movie[]
): Promise<MovieRecommendation[]> {
  try {
    console.log("Generating recommendations based on viewing history...");

    const favoritesList = favoriteMovies.map((m) => m.title).join(", ");
    const watchedList = watchedMovies.map((m) => m.title).join(", ");

    const result = await generateObject({
      messages: [
        {
          role: "user",
          content: `Based on these favorite movies: ${favoritesList}\n\nAnd watched movies: ${watchedList}\n\nRecommend 5 similar movies the user would enjoy. For each recommendation, provide the title, a brief reason why they'd like it, and the genre.`,
        },
      ],
      schema: recommendationsSchema,
    });

    return result.recommendations;
  } catch (error) {
    console.error("Error generating recommendations:", error);
    return [];
  }
}

const reminderSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  dateTime: z.string(),
  isUrgent: z.boolean(),
});

export async function parseReminderFromText(
  text: string
): Promise<{
  title: string;
  description?: string;
  dateTime: string;
  isUrgent: boolean;
} | null> {
  try {
    console.log("Parsing reminder from text:", text);

    const result = await generateObject({
      messages: [
        {
          role: "user",
          content: `Parse this reminder request into structured data: "${text}"\n\nExtract:\n- title: short task description\n- description: additional details (optional)\n- dateTime: ISO 8601 format date and time\n- isUrgent: true if marked as urgent, important, or critical\n\nIf the date/time is relative (like "tomorrow", "next week"), calculate it based on today being ${new Date().toISOString()}.`,
        },
      ],
      schema: reminderSchema,
    });

    return result;
  } catch (error) {
    console.error("Error parsing reminder:", error);
    return null;
  }
}

export async function searchMovies(query: string): Promise<string[]> {
  try {
    console.log("Searching for movies:", query);

    const resultSchema = z.object({
      movies: z.array(z.string()),
    });

    const result = await generateObject({
      messages: [
        {
          role: "user",
          content: `Search for movies related to: "${query}"\n\nReturn a list of 10 relevant movie titles.`,
        },
      ],
      schema: resultSchema,
    });

    return result.movies;
  } catch (error) {
    console.error("Error searching movies:", error);
    return [];
  }
}
