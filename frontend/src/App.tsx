import { useEffect, useState } from "react";

interface Post {
  id: string;
  title: string;
  author: string;
  url: string;
  permalink: string;
  published: string;
  content: string;
  sentiment: "positive" | "negative" | "neutral";
  score: number;
}

interface ApiResponse {
  subreddit: string;
  count: number;
  sentiment: {
    positive: number;
    negative: number;
    neutral: number;
  };
  posts: Post[];
}

function App() {
  const [subreddit, setSubreddit] = useState("technology");
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchPosts = async () => {
    if (!subreddit.trim()) {
      setError("Please enter a subreddit name.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const url = `https://reddit-vibe-check-g00h.onrender.com/api/reddit/${encodeURIComponent(
        subreddit.trim()
      )}/hot`;

      console.log("Fetching:", url);

      const response = await fetch(url);

      console.log("Response status:", response.status);

      const result = await response.json();

      console.log("API response:", result);

      if (!response.ok) {
        throw new Error(result.message || `Server returned ${response.status}`);
      }

      setData(result);
    } catch (err) {
      console.error("Fetch error:", err);

      setData(null);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to fetch data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  return (
    <div className="min-h-screen bg-slate-100 px-6 py-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900">
            Reddit Vibe Check
          </h1>

          <p className="mt-2 text-slate-600">
            Analyze the sentiment of a subreddit
          </p>
        </div>

        {/* Search */}
        <div className="mb-6 flex gap-3">
          <input
            type="text"
            value={subreddit}
            onChange={(e) => setSubreddit(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                fetchPosts();
              }
            }}
            placeholder="Enter subreddit"
            className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
          />

          <button
            onClick={fetchPosts}
            disabled={loading}
            className="rounded-lg bg-blue-600 px-7 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Analyzing..." : "Analyze"}
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="mb-6 rounded-lg bg-white p-6 text-center shadow">
            <p className="text-slate-600">
              Analyzing r/{subreddit}...
            </p>
          </div>
        )}

        {/* Results */}
        {data && !loading && (
          <>
            {/* Subreddit info */}
            <div className="mb-6 rounded-xl bg-white p-6 shadow-sm">
              <h2 className="text-xl font-semibold text-slate-900">
                r/{data.subreddit}
              </h2>

              <p className="mt-1 text-slate-500">
                Analyzed {data.count} posts
              </p>
            </div>

            {/* Statistics */}
            <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-4">
              {/* Positive */}
              <div className="rounded-xl bg-green-100 p-6">
                <p className="text-sm font-medium text-green-800">
                  Positive
                </p>

                <p className="mt-2 text-4xl font-bold text-green-700">
                  {data.sentiment.positive}
                </p>

                <p className="mt-1 text-green-700">
                  posts
                </p>
              </div>

              {/* Negative */}
              <div className="rounded-xl bg-red-100 p-6">
                <p className="text-sm font-medium text-red-800">
                  Negative
                </p>

                <p className="mt-2 text-4xl font-bold text-red-700">
                  {data.sentiment.negative}
                </p>

                <p className="mt-1 text-red-700">
                  posts
                </p>
              </div>

              {/* Neutral */}
              <div className="rounded-xl bg-slate-200 p-6">
                <p className="text-sm font-medium text-slate-800">
                  Neutral
                </p>

                <p className="mt-2 text-4xl font-bold text-slate-700">
                  {data.sentiment.neutral}
                </p>

                <p className="mt-1 text-slate-700">
                  posts
                </p>
              </div>

              {/* Total */}
              <div className="rounded-xl bg-blue-100 p-6">
                <p className="text-sm font-medium text-blue-800">
                  Total Posts
                </p>

                <p className="mt-2 text-4xl font-bold text-blue-700">
                  {data.count}
                </p>

                <p className="mt-1 text-blue-700">
                  analyzed
                </p>
              </div>
            </div>

            {/* Posts */}
            <div className="rounded-xl bg-white p-6 shadow-sm">
              <h2 className="mb-5 text-2xl font-bold text-slate-900">
                Posts
              </h2>

              <div className="space-y-4">
                {data.posts.map((post) => (
                  <div
                    key={post.id}
                    className="rounded-lg border border-slate-200 p-5 hover:bg-slate-50"
                  >
                    <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-slate-900">
                          {post.title}
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                          Posted by u/{post.author}
                        </p>

                        {post.content && (
                          <p className="mt-3 text-slate-600">
                            {post.content}
                          </p>
                        )}
                      </div>

                      <span
                        className={`w-fit rounded-full px-3 py-1 text-sm font-semibold ${
                          post.sentiment === "positive"
                            ? "bg-green-100 text-green-700"
                            : post.sentiment === "negative"
                            ? "bg-red-100 text-red-700"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {post.sentiment}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-sm text-slate-500">
                        Score: {post.score}
                      </span>

                      <a
                        href={post.permalink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-semibold text-blue-600 hover:underline"
                      >
                        View Post →
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default App;