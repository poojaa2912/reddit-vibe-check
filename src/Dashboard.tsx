import { useEffect, useState } from "react";
import { getSubredditData } from "./services/api";

function Dashboard() {
  const [subreddit, setSubreddit] = useState("technology");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getSubredditData(subreddit);

      setData(result);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch subreddit data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div>
      <h1>Subreddit Vibe Check</h1>

      <input
        type="text"
        value={subreddit}
        onChange={(e) => setSubreddit(e.target.value)}
        placeholder="Enter subreddit"
      />

      <button onClick={fetchData}>
        Analyze
      </button>

      {loading && <p>Loading...</p>}

      {error && <p>{error}</p>}

      {data && (
        <div>
          <h2>r/{data.subreddit}</h2>

          <p>Total Posts: {data.count}</p>

          <p>
            😊 Positive: {data.sentiment.positive}
          </p>

          <p>
            😡 Negative: {data.sentiment.negative}
          </p>

          <p>
            😐 Neutral: {data.sentiment.neutral}
          </p>
        </div>
      )}
    </div>
  );
}

export default Dashboard;