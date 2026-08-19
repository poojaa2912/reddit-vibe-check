import Sentiment from "sentiment";
import type { RedditPost } from "./redditApi";

const sentiment = new Sentiment();

export interface AnalyzedPost extends RedditPost {
  sentimentScore: number;
  sentiment: "Positive" | "Negative" | "Neutral";
}

export function analyzePosts(posts: RedditPost[]): AnalyzedPost[] {
  return posts.map((post) => {
    const result = sentiment.analyze(post.title);

    let sentimentType: "Positive" | "Negative" | "Neutral";

    if (result.score > 0) {
      sentimentType = "Positive";
    } else if (result.score < 0) {
      sentimentType = "Negative";
    } else {
      sentimentType = "Neutral";
    }

    return {
      ...post,
      sentimentScore: result.score,
      sentiment: sentimentType,
    };
  });
}