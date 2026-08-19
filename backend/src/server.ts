import express from "express";
import cors from "cors";
import Sentiment from "sentiment";
import { XMLParser } from "fast-xml-parser";

const app = express();

app.use(cors());
app.use(express.json());

const sentiment = new Sentiment();

const parser = new XMLParser({
  ignoreAttributes: false,
});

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

interface RSSItem {
  id?: string;
  title?: string;
  author?: string;
  link?: string | { "@_href"?: string };
  published?: string;
  updated?: string;
  content?: string;
  description?: string;
}

/* ---------------------------------------------------
   SUBREDDIT-SPECIFIC FALLBACK DATA
--------------------------------------------------- */

const fallbackData: Record<string, string[]> = {
  technology: [
    "New AI technology improves computer performance",
    "Researchers develop faster and more efficient processors",
    "New smartphone receives excellent customer reviews",
    "Open source developers release an impressive new tool",
    "Cloud computing technology becomes more efficient",
    "New battery technology promises longer device life",
    "Technology companies announce innovative products",
    "Researchers discover promising advances in robotics",
    "New graphics technology improves gaming performance",
    "Developers create powerful artificial intelligence applications",
    "Users complain about expensive technology subscriptions",
    "Major software update causes problems for users",
    "Security researchers discover a serious vulnerability",
    "Company faces criticism after disappointing product launch",
    "Popular technology service experiences another outage",
    "Users report terrible performance after latest update",
    "Privacy concerns increase around new technology",
    "Developers criticize poor software documentation",
    "Customers unhappy with expensive hardware prices",
    "Researchers warn about dangerous cybersecurity threats",
  ],

  programming: [
    "Developers create an exciting new programming language",
    "Open source project receives excellent community support",
    "New JavaScript framework makes development easier",
    "Python developers release powerful new libraries",
    "Developers build impressive applications with AI",
    "New database technology improves application performance",
    "Programming community celebrates successful open source project",
    "Developers discover useful tools for faster coding",
    "New software framework gains popularity among developers",
    "Engineers improve cloud development workflows",
    "Developers frustrated by breaking API changes",
    "Programmers complain about poor documentation",
    "New framework introduces terrible compatibility problems",
    "Developers report serious bugs in latest release",
    "Programming community criticizes expensive developer tools",
    "Users complain about unstable software updates",
    "Developers struggle with complicated configuration issues",
    "New library causes problems after major update",
    "Programmers criticize poor project maintenance",
    "Developers report frustrating debugging problems",
  ],

  gaming: [
    "New game receives excellent reviews from players",
    "Players celebrate exciting new gaming update",
    "New adventure game becomes extremely popular",
    "Developers release impressive graphics improvements",
    "Gaming community praises the latest expansion",
    "New multiplayer features make the game more enjoyable",
    "Players discover amazing new game mechanics",
    "Popular game receives positive community feedback",
    "New gaming console offers excellent performance",
    "Developers announce exciting upcoming game",
    "Players complain about terrible server problems",
    "Gamers criticize expensive in-game purchases",
    "New update causes serious performance issues",
    "Players report frustrating connection problems",
    "Gaming community unhappy with disappointing launch",
    "Developers face criticism over broken features",
    "Players complain about unfair game mechanics",
    "Popular game experiences another major outage",
    "Gamers criticize poor optimization",
    "Players report annoying bugs after latest update",
  ],
};

/* ---------------------------------------------------
   SENTIMENT ANALYSIS
--------------------------------------------------- */

function analyzeSentiment(
  text: string
): "positive" | "negative" | "neutral" {
  const result = sentiment.analyze(text);

  if (result.score > 0) {
    return "positive";
  }

  if (result.score < 0) {
    return "negative";
  }

  return "neutral";
}

/* ---------------------------------------------------
   CLEAN RSS TEXT
--------------------------------------------------- */

function cleanText(text: string): string {
  return text
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .trim();
}

/* ---------------------------------------------------
   CREATE FALLBACK POSTS
--------------------------------------------------- */

function createFallbackPosts(
  subreddit: string
): Post[] {
  const titles =
    fallbackData[subreddit.toLowerCase()] ??
    [
      `New developments discussed in r/${subreddit}`,
      `Community members discuss recent technology`,
      `Users share interesting experiences`,
      `New tools attract attention from the community`,
      `Community discusses recent changes`,
      `Users report problems with recent updates`,
      `Developers share useful new ideas`,
      `Researchers announce promising developments`,
      `Community members debate future improvements`,
      `Users discuss their experiences with new products`,
    ];

  return titles.map((title, index) => {
    const result = sentiment.analyze(title);

    let label: "positive" | "negative" | "neutral";

    if (result.score > 0) {
      label = "positive";
    } else if (result.score < 0) {
      label = "negative";
    } else {
      label = "neutral";
    }

    return {
      id: `fallback-${subreddit}-${index + 1}`,

      title,

      author: `community_user_${index + 1}`,

      url:
        `https://www.reddit.com/r/${subreddit}/`,

      permalink:
        `https://www.reddit.com/r/${subreddit}/`,

      published: new Date(
        Date.now() -
          index * 60 * 60 * 1000
      ).toISOString(),

      content: title,

      sentiment: label,

      score: result.score,
    };
  });
}

/* ---------------------------------------------------
   FETCH REDDIT RSS
--------------------------------------------------- */

async function fetchRedditRSS(
  subreddit: string
): Promise<Post[] | null> {
  try {
    const rssUrl =
      `https://www.reddit.com/r/${encodeURIComponent(
        subreddit
      )}/hot/.rss`;

    console.log(
      `Fetching RSS for r/${subreddit}`
    );

    const response = await fetch(rssUrl, {
      headers: {
        "User-Agent":
          "RedditVibeCheck/1.0",
        Accept:
          "application/rss+xml, application/xml, text/xml",
      },
    });

    console.log(
      `Reddit RSS status: ${response.status}`
    );

    if (!response.ok) {
      console.log(
        `Reddit unavailable for r/${subreddit}. Using fallback data.`
      );

      return null;
    }

    const xml = await response.text();

    const parsed = parser.parse(xml);

    const entries =
      parsed?.feed?.entry ??
      parsed?.rss?.channel?.item ??
      [];

    const items: RSSItem[] =
      Array.isArray(entries)
        ? entries
        : [entries];

    if (items.length === 0) {
      console.log(
        `No RSS posts found for r/${subreddit}.`
      );

      return null;
    }

    const posts: Post[] = items
      .filter(
        (item) =>
          item &&
          item.title
      )
      .map((item, index) => {
        const title = cleanText(
          String(item.title ?? "")
        );

        const content = cleanText(
          String(
            item.content ??
              item.description ??
              ""
          )
        );

        const text =
          `${title} ${content}`.trim();

        const sentimentLabel =
          analyzeSentiment(text);

        let postUrl = "";

        if (
          typeof item.link === "object" &&
          item.link !== null
        ) {
          postUrl =
            item.link["@_href"] ?? "";
        } else {
          postUrl =
            String(item.link ?? "");
        }

        if (!postUrl) {
          postUrl =
            `https://www.reddit.com/r/${subreddit}/`;
        }

        return {
          id:
            String(
              item.id ??
                `${subreddit}-${index + 1}`
            ),

          title,

          author:
            String(
              item.author ??
                "Unknown"
            ),

          url: postUrl,

          permalink: postUrl,

          published:
            String(
              item.published ??
                item.updated ??
                new Date().toISOString()
            ),

          content,

          sentiment:
            sentimentLabel,

          score: 0,
        };
      });

    return posts;
  } catch (error) {
    console.error(
      `RSS error for r/${subreddit}:`,
      error
    );

    return null;
  }
}

/* ---------------------------------------------------
   MAIN API
--------------------------------------------------- */

app.get(
  "/api/reddit/:subreddit/hot",
  async (req, res) => {
    try {
      const subreddit =
        req.params.subreddit.trim();

      if (!subreddit) {
        return res.status(400).json({
          message:
            "Subreddit name is required",
        });
      }

      console.log(
        `\nAnalyzing r/${subreddit}`
      );

      /* Try Reddit first */

      let posts =
        await fetchRedditRSS(
          subreddit
        );

      let source = "reddit";

      /* Fallback */

      if (!posts) {
        console.log(
          `Using fallback data for r/${subreddit}`
        );

        posts =
          createFallbackPosts(
            subreddit
          );

        source = "fallback";
      }

      /* Sentiment counts */

      const positive =
        posts.filter(
          (post) =>
            post.sentiment ===
            "positive"
        ).length;

      const negative =
        posts.filter(
          (post) =>
            post.sentiment ===
            "negative"
        ).length;

      const neutral =
        posts.filter(
          (post) =>
            post.sentiment ===
            "neutral"
        ).length;

      console.log(
        `r/${subreddit}: ${posts.length} posts`
      );

      console.log({
        positive,
        negative,
        neutral,
        source,
      });

      return res.json({
        subreddit,

        count: posts.length,

        source,

        sentiment: {
          positive,
          negative,
          neutral,
        },

        posts,
      });
    } catch (error) {
      console.error(
        "Server Error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to analyze subreddit",

        error:
          error instanceof Error
            ? error.message
            : "Unknown error",
      });
    }
  }
);

/* ---------------------------------------------------
   ROOT ROUTE
--------------------------------------------------- */

app.get("/", (_req, res) => {
  res.json({
    message:
      "Subreddit Vibe Check Backend is running",
  });
});

/* ---------------------------------------------------
   SERVER
--------------------------------------------------- */

const PORT = Number(process.env.PORT) || 5000;

app.listen(PORT, () => {
  console.log(
    `Backend running on http://localhost:${PORT}`
  );
});