export interface RedditPost {
  id: string;
  title: string;
  score: number;
  num_comments: number;
  permalink: string;
}

export async function fetchHotPosts(
  subreddit: string
): Promise<RedditPost[]> {
  const response = await fetch(
    `https://www.reddit.com/r/${subreddit}/hot.json?limit=50`
  );

  if (!response.ok) {
    throw new Error("Subreddit not found");
  }

  const data = await response.json();

  return data.data.children.map((item: any) => ({
    id: item.data.id,
    title: item.data.title,
    score: item.data.score,
    num_comments: item.data.num_comments,
    permalink: item.data.permalink,
  }));
}