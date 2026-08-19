const API_URL = "http://localhost:5000/api";

export const getSubredditData = async (subreddit: string) => {
  const response = await fetch(
    `${API_URL}/reddit/${subreddit}/hot`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch subreddit data");
  }

  return response.json();
};