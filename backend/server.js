import express from "express";
import fs from "fs";
import cors from "cors";
import fetch from "node-fetch"; // ✅ important for API requests

const app = express();
app.use(cors());
app.use(express.json());

// ✅ Fetch top headlines from NewsAPI
app.get("/api/news", async (req, res) => {
  const apiKey = "0f98d53e8e3747e0b50bb353dae167a1";
  const url = `https://newsapi.org/v2/top-headlines?country=us&apiKey=${apiKey}`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (data.status === "ok" && data.articles?.length > 0) {
      // ✅ Filter and fix all image URLs
      data.articles = data.articles.map((a) => {
        let fixedUrl = a.urlToImage;

        // If image is null or broken, use placeholder
        if (!fixedUrl || !fixedUrl.startsWith("http")) {
          fixedUrl = "https://via.placeholder.com/400x200?text=No+Image+Available";
        }

        // Some newsapi URLs are HTTP (blocked by browser). Convert to HTTPS
        if (fixedUrl.startsWith("http://")) {
          fixedUrl = fixedUrl.replace("http://", "https://");
        }

        // Add a timestamp param to prevent caching broken images
        fixedUrl += `?t=${Date.now()}`;

        return {
          ...a,
          urlToImage: fixedUrl,
        };
      });

      res.json(data);
    } else {
      res.status(404).json({ message: "No news found" });
    }
  } catch (error) {
    console.error("Error fetching news:", error);
    res.status(500).json({ message: "Failed to fetch news" });
  }
});


// ✅ Save feedback into feedback.json
app.post("/api/feedback", (req, res) => {
  try {
    let feedback = [];
    if (fs.existsSync("feedback.json")) {
      const fileData = fs.readFileSync("feedback.json", "utf8");
      feedback = fileData ? JSON.parse(fileData) : [];
    }

    feedback.push(req.body);
    fs.writeFileSync("feedback.json", JSON.stringify(feedback, null, 2));
    res.json({ status: "success", message: "Feedback saved!" });
  } catch (error) {
    console.error("Error saving feedback:", error);
    res.status(500).json({ status: "error", message: "Failed to save feedback" });
  }
});

// ✅ Get all feedbacks
app.get("/api/feedback", (req, res) => {
  try {
    if (fs.existsSync("feedback.json")) {
      const data = fs.readFileSync("feedback.json", "utf8");
      const feedbacks = data ? JSON.parse(data) : [];
      res.json(feedbacks);
    } else {
      res.json([]);
    }
  } catch (error) {
    res.status(500).json({ error: "Error reading feedback" });
  }
});

app.listen(5000, () => console.log("✅ Server running on port 5000"));
