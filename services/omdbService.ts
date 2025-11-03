const OMDB_API_KEY = "8f72bc1a";
const OMDB_BASE_URL = "https://www.omdbapi.com/";

export interface OMDBMovie {
  Title: string;
  Year: string;
  Rated: string;
  Released: string;
  Runtime: string;
  Genre: string;
  Director: string;
  Writer: string;
  Actors: string;
  Plot: string;
  Language: string;
  Country: string;
  Awards: string;
  Poster: string;
  Ratings: {
    Source: string;
    Value: string;
  }[];
  Metascore: string;
  imdbRating: string;
  imdbVotes: string;
  imdbID: string;
  Type: string;
  DVD: string;
  BoxOffice: string;
  Production: string;
  Website: string;
  Response: string;
  Error?: string;
}

export interface MovieData {
  title: string;
  year: string;
  genre: string[];
  director: string;
  actors: string;
  plot: string;
  posterUrl: string;
  imdbRating: string;
  imdbId: string;
  runtime: string;
  language: string;
  country: string;
  awards: string;
  ratings: {
    source: string;
    value: string;
  }[];
}

export async function fetchMovieFromOMDB(
  title: string
): Promise<MovieData | null> {
  try {
    console.log(`Fetching movie details from OMDB for: ${title}`);

    const url = `${OMDB_BASE_URL}?t=${encodeURIComponent(title)}&apikey=${OMDB_API_KEY}`;
    const response = await fetch(url);

    if (!response.ok) {
      console.error("OMDB API request failed:", response.status);
      return null;
    }

    const data: OMDBMovie = await response.json();

    if (data.Response === "False") {
      console.error("Movie not found in OMDB:", data.Error);
      return null;
    }

    console.log("Movie found in OMDB:", data.Title);

    return {
      title: data.Title,
      year: data.Year,
      genre: data.Genre.split(", "),
      director: data.Director,
      actors: data.Actors,
      plot: data.Plot,
      posterUrl: data.Poster !== "N/A" ? data.Poster : "",
      imdbRating: data.imdbRating,
      imdbId: data.imdbID,
      runtime: data.Runtime,
      language: data.Language,
      country: data.Country,
      awards: data.Awards,
      ratings: data.Ratings.map((r) => ({
        source: r.Source,
        value: r.Value,
      })),
    };
  } catch (error) {
    console.error("Error fetching movie from OMDB:", error);
    return null;
  }
}

export async function searchMoviesOMDB(
  query: string
): Promise<{ title: string; year: string; imdbId: string; poster: string }[] | null> {
  try {
    console.log(`Searching movies in OMDB for: ${query}`);

    const url = `${OMDB_BASE_URL}?s=${encodeURIComponent(query)}&apikey=${OMDB_API_KEY}`;
    const response = await fetch(url);

    if (!response.ok) {
      console.error("OMDB search request failed:", response.status);
      return null;
    }

    const data = await response.json();

    if (data.Response === "False") {
      console.error("No search results in OMDB:", data.Error);
      return null;
    }

    console.log(`Found ${data.Search.length} results in OMDB`);

    return data.Search.map((movie: any) => ({
      title: movie.Title,
      year: movie.Year,
      imdbId: movie.imdbID,
      poster: movie.Poster !== "N/A" ? movie.Poster : "",
    }));
  } catch (error) {
    console.error("Error searching movies in OMDB:", error);
    return null;
  }
}
