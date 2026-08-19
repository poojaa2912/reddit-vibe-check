import { useEffect, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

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

type Filter = "all" | "positive" | "negative" | "neutral";

type SortOption =
  | "newest"
  | "oldest"
  | "highestScore"
  | "lowestScore";

function App() {
  const [subreddit, setSubreddit] = useState("technology");
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [filter, setFilter] = useState<Filter>("all");

  const [sortBy, setSortBy] =
    useState<SortOption>("newest");

  const [currentPage, setCurrentPage] = useState(1);

  const postsPerPage = 10;

  // =========================
  // FETCH POSTS
  // =========================

  const fetchPosts = async () => {
    if (!subreddit.trim()) {
      setError("Please enter a subreddit name.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const url = `http://localhost:5000/api/reddit/${encodeURIComponent(
        subreddit.trim()
      )}/hot`;

      console.log("Fetching:", url);

      const response = await fetch(url);

      console.log("Response status:", response.status);

      const result = await response.json();

      console.log("API response:", result);

      if (!response.ok) {
        throw new Error(
          result.message ||
            `Server returned ${response.status}`
        );
      }

      setData(result);

      setFilter("all");
      setSortBy("newest");
      setCurrentPage(1);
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

  // =========================
  // INITIAL LOAD
  // =========================

  useEffect(() => {
    fetchPosts();
  }, []);

  // =========================
  // FILTER
  // =========================

  const filteredPosts =
    data?.posts.filter((post) => {
      if (filter === "all") {
        return true;
      }

      return post.sentiment === filter;
    }) ?? [];

  // =========================
  // SORT
  // =========================

  const sortedPosts = [...filteredPosts].sort(
    (a, b) => {
      switch (sortBy) {
        case "highestScore":
          return b.score - a.score;

        case "lowestScore":
          return a.score - b.score;

        case "oldest":
          return (
            new Date(a.published).getTime() -
            new Date(b.published).getTime()
          );

        case "newest":
        default:
          return (
            new Date(b.published).getTime() -
            new Date(a.published).getTime()
          );
      }
    }
  );

  // =========================
  // PAGINATION
  // =========================

  const totalPages = Math.ceil(
    sortedPosts.length / postsPerPage
  );

  const startIndex =
    (currentPage - 1) * postsPerPage;

  const endIndex = startIndex + postsPerPage;

  const currentPosts = sortedPosts.slice(
    startIndex,
    endIndex
  );

  // =========================
  // PERCENTAGE
  // =========================

  const getPercentage = (value: number) => {
    if (!data || data.count === 0) {
      return 0;
    }

    return Math.round(
      (value / data.count) * 100
    );
  };

  // =========================
  // CHART DATA
  // =========================

  const chartData = data
    ? [
        {
          name: "Positive",
          value: data.sentiment.positive,
        },
        {
          name: "Neutral",
          value: data.sentiment.neutral,
        },
        {
          name: "Negative",
          value: data.sentiment.negative,
        },
      ]
    : [];

  // =========================
  // FILTER CHANGE
  // =========================

  const changeFilter = (newFilter: Filter) => {
    setFilter(newFilter);
    setCurrentPage(1);
  };

  // =========================
  // SORT CHANGE
  // =========================

  const changeSort = (newSort: SortOption) => {
    setSortBy(newSort);
    setCurrentPage(1);
  };

  // =========================
  // PAGINATION
  // =========================

  const previousPage = () => {
    setCurrentPage((page) =>
      Math.max(page - 1, 1)
    );
  };

  const nextPage = () => {
    setCurrentPage((page) =>
      Math.min(page + 1, totalPages)
    );
  };

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-6xl">

        {/* ================= HEADER ================= */}

        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Reddit Vibe Check
          </h1>

          <p className="mt-2 text-slate-600">
            Analyze the sentiment of a subreddit
          </p>
        </div>

        {/* ================= SEARCH ================= */}

        <div className="mb-6 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={subreddit}
            onChange={(e) =>
              setSubreddit(e.target.value)
            }
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                fetchPosts();
              }
            }}
            placeholder="Enter subreddit, e.g. technology"
            className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

          <button
            onClick={fetchPosts}
            disabled={loading}
            className="rounded-xl bg-blue-600 px-7 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Analyzing..." : "Analyze"}
          </button>
        </div>

        {/* ================= ERROR ================= */}

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            <p className="font-semibold">
              Unable to analyze subreddit
            </p>

            <p className="mt-1 text-sm">
              {error}
            </p>
          </div>
        )}

        {/* ================= LOADING ================= */}

        {loading && (
          <div className="mb-6 rounded-xl bg-white p-8 text-center shadow-sm">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />

            <p className="font-medium text-slate-700">
              Analyzing r/{subreddit}...
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Fetching and analyzing Reddit posts
            </p>
          </div>
        )}

        {/* ================= RESULTS ================= */}

        {data && !loading && (
          <>
            {/* SUBREDDIT INFO */}

            <div className="mb-6 rounded-xl bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">

                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    r/{data.subreddit}
                  </h2>

                  <p className="mt-1 text-slate-500">
                    Analyzed {data.count} posts
                  </p>
                </div>

                <div className="rounded-lg bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">
                  {data.count} Posts
                </div>
              </div>
            </div>

            {/* ================= STATISTICS ================= */}

            <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

              {/* Positive */}

              <div className="rounded-xl border border-green-200 bg-green-50 p-6 transition hover:shadow-md">
                <p className="text-sm font-semibold text-green-800">
                  🟢 Positive
                </p>

                <p className="mt-3 text-4xl font-bold text-green-700">
                  {data.sentiment.positive}
                </p>

                <p className="mt-1 text-sm text-green-700">
                  {getPercentage(
                    data.sentiment.positive
                  )}
                  % of posts
                </p>
              </div>

              {/* Negative */}

              <div className="rounded-xl border border-red-200 bg-red-50 p-6 transition hover:shadow-md">
                <p className="text-sm font-semibold text-red-800">
                  🔴 Negative
                </p>

                <p className="mt-3 text-4xl font-bold text-red-700">
                  {data.sentiment.negative}
                </p>

                <p className="mt-1 text-sm text-red-700">
                  {getPercentage(
                    data.sentiment.negative
                  )}
                  % of posts
                </p>
              </div>

              {/* Neutral */}

              <div className="rounded-xl border border-slate-300 bg-slate-50 p-6 transition hover:shadow-md">
                <p className="text-sm font-semibold text-slate-800">
                  ⚪ Neutral
                </p>

                <p className="mt-3 text-4xl font-bold text-slate-700">
                  {data.sentiment.neutral}
                </p>

                <p className="mt-1 text-sm text-slate-600">
                  {getPercentage(
                    data.sentiment.neutral
                  )}
                  % of posts
                </p>
              </div>

              {/* Total */}

              <div className="rounded-xl border border-blue-200 bg-blue-50 p-6 transition hover:shadow-md">
                <p className="text-sm font-semibold text-blue-800">
                  📊 Total Posts
                </p>

                <p className="mt-3 text-4xl font-bold text-blue-700">
                  {data.count}
                </p>

                <p className="mt-1 text-sm text-blue-700">
                  analyzed
                </p>
              </div>

            </div>

            {/* ================= CHART ================= */}

            <div className="mb-8 rounded-xl bg-white p-6 shadow-sm">

              <h2 className="mb-6 text-2xl font-bold text-slate-900">
                Sentiment Distribution
              </h2>

              <div className="h-80 w-full">

                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >
                  <PieChart>

                    <Pie
                      data={chartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={110}
                      label={({
                        name,
                        percent,
                      }) =>
                        `${name} ${(
                          (percent ?? 0) * 100
                        ).toFixed(0)}%`
                      }
                    >

                      <Cell fill="#22c55e" />

                      <Cell fill="#94a3b8" />

                      <Cell fill="#ef4444" />

                    </Pie>

                    <Tooltip />

                    <Legend />

                  </PieChart>
                </ResponsiveContainer>

              </div>

            </div>

            {/* ================= POSTS ================= */}

            <div className="rounded-xl bg-white p-6 shadow-sm">

              {/* HEADER */}

              <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

                <div>

                  <h2 className="text-2xl font-bold text-slate-900">
                    Reddit Posts
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">

                    Showing{" "}

                    {sortedPosts.length === 0
                      ? 0
                      : startIndex + 1}

                    –

                    {Math.min(
                      endIndex,
                      sortedPosts.length
                    )}{" "}

                    of {sortedPosts.length}

                  </p>

                </div>

                {/* SORT */}

                <div className="flex items-center gap-3">

                  <label
                    htmlFor="sort"
                    className="text-sm font-medium text-slate-600"
                  >
                    Sort by:
                  </label>

                  <select
                    id="sort"
                    value={sortBy}
                    onChange={(e) =>
                      changeSort(
                        e.target.value as SortOption
                      )
                    }
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="newest">
                      Newest
                    </option>

                    <option value="oldest">
                      Oldest
                    </option>

                    <option value="highestScore">
                      Highest Score
                    </option>

                    <option value="lowestScore">
                      Lowest Score
                    </option>
                  </select>

                </div>

              </div>

              {/* FILTERS */}

              <div className="mb-6 flex flex-wrap gap-2">

                <button
                  onClick={() =>
                    changeFilter("all")
                  }
                  className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                    filter === "all"
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  All ({data.count})
                </button>

                <button
                  onClick={() =>
                    changeFilter("positive")
                  }
                  className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                    filter === "positive"
                      ? "bg-green-600 text-white"
                      : "bg-green-50 text-green-700 hover:bg-green-100"
                  }`}
                >
                  Positive (
                  {data.sentiment.positive})
                </button>

                <button
                  onClick={() =>
                    changeFilter("negative")
                  }
                  className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                    filter === "negative"
                      ? "bg-red-600 text-white"
                      : "bg-red-50 text-red-700 hover:bg-red-100"
                  }`}
                >
                  Negative (
                  {data.sentiment.negative})
                </button>

                <button
                  onClick={() =>
                    changeFilter("neutral")
                  }
                  className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                    filter === "neutral"
                      ? "bg-slate-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  Neutral (
                  {data.sentiment.neutral})
                </button>

              </div>

              {/* POSTS */}

              {currentPosts.length > 0 ? (

                <div className="space-y-4">

                  {currentPosts.map((post) => (

                    <div
                      key={post.id}
                      className="rounded-xl border border-slate-200 p-5 transition hover:border-blue-200 hover:bg-slate-50 hover:shadow-md"
                    >

                      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">

                        <div className="flex-1">

                          <h3 className="text-lg font-semibold leading-7 text-slate-900">
                            {post.title}
                          </h3>

                          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500">

                            <span>
                              Posted by u/{post.author}
                            </span>

                            {post.published && (
                              <span>
                                {new Date(
                                  post.published
                                ).toLocaleDateString()}
                              </span>
                            )}

                          </div>

                          {post.content && (
                            <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">
                              {post.content}
                            </p>
                          )}

                        </div>

                        {/* SENTIMENT */}

                        <span
                          className={`w-fit shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold ${
                            post.sentiment ===
                            "positive"
                              ? "bg-green-100 text-green-700"
                              : post.sentiment ===
                                "negative"
                              ? "bg-red-100 text-red-700"
                              : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {post.sentiment ===
                          "positive"
                            ? "🟢 Positive"
                            : post.sentiment ===
                              "negative"
                            ? "🔴 Negative"
                            : "⚪ Neutral"}
                        </span>

                      </div>

                      {/* FOOTER */}

                      <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">

                        <span
                          className={`text-sm font-semibold ${
                            post.score > 0
                              ? "text-green-600"
                              : post.score < 0
                              ? "text-red-600"
                              : "text-slate-500"
                          }`}
                        >
                          Score:{" "}

                          {post.score > 0
                            ? `+${post.score}`
                            : post.score}
                        </span>

                        <a
                          href={post.permalink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-fit text-sm font-semibold text-blue-600 hover:text-blue-800 hover:underline"
                        >
                          View on Reddit →
                        </a>

                      </div>

                    </div>

                  ))}

                </div>

              ) : (

                <div className="rounded-xl bg-slate-50 p-10 text-center">

                  <p className="text-lg font-semibold text-slate-700">
                    No posts found
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    There are no posts matching this filter.
                  </p>

                </div>

              )}

              {/* PAGINATION */}

              {totalPages > 1 && (

                <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-6 sm:flex-row">

                  <p className="text-sm text-slate-500">
                    Page {currentPage} of{" "}
                    {totalPages}
                  </p>

                  <div className="flex items-center gap-2">

                    <button
                      onClick={previousPage}
                      disabled={currentPage === 1}
                      className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      ← Previous
                    </button>

                    <div className="hidden items-center gap-1 sm:flex">

                      {Array.from(
                        { length: totalPages },
                        (_, index) => index + 1
                      ).map((page) => (

                        <button
                          key={page}
                          onClick={() =>
                            setCurrentPage(page)
                          }
                          className={`h-9 w-9 rounded-lg text-sm font-semibold ${
                            currentPage === page
                              ? "bg-blue-600 text-white"
                              : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                          }`}
                        >
                          {page}
                        </button>

                      ))}

                    </div>

                    <button
                      onClick={nextPage}
                      disabled={
                        currentPage === totalPages
                      }
                      className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next →
                    </button>

                  </div>

                </div>

              )}

            </div>
          </>
        )}

      </div>
    </div>
  );
}

export default App;