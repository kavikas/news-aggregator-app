import React, { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [news, setNews] = useState([]);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState({
    name: "",
    rating: "",
    comment: "",
  });

  // ✅ Fetch news from backend
  useEffect(() => {
    fetch("http://localhost:5000/api/news")
      .then((res) => res.json())
      .then((data) => {
        if (data && data.articles) {
          setNews(data.articles);
        } else {
          setError("No news articles found.");
        }
      })
      .catch(() => setError("Failed to load news"));
  }, []);

  const handleLike = (title) => {
    alert(`🔥 You liked: ${title}`);
  };

  const handleChange = (e) => {
    setFeedback({ ...feedback, [e.target.name]: e.target.value });
  };

  // ✅ Submit feedback to backend
  const handleSubmit = (e) => {
    e.preventDefault();

    fetch("http://localhost:5000/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(feedback),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.status === "success") {
          alert("✅ Thank you! Your feedback was saved.");
          setFeedback({ name: "", rating: "", comment: "" });
        } else {
          alert("❌ Failed to save feedback.");
        }
      })
      .catch(() => alert("❌ Error connecting to server."));
  };

  return (
    <div className="App">
      <header>
        <h1>📰 Daily News Aggregator</h1>
        <p>Stay updated with the latest headlines from around the world</p>
      </header>

      <section className="news-section">
        <h2>Top Headlines</h2>
        {error ? (
          <p style={{ textAlign: "center", color: "red" }}>{error}</p>
        ) : news.length > 0 ? (
          <div className="news-grid">
            {news.map((article, i) => (
              <div key={i} className="news-card">
                <img
                  src={article.urlToImage || "https://via.placeholder.com/400x200?text=No+Image"}
                  alt={article.title}
                />
                <h3>{article.title}</h3>
                <p>{article.description}</p>
                <a href={article.url} target="_blank" rel="noopener noreferrer">
                  Read More →
                </a>
                <button onClick={() => handleLike(article.title)}>🔥 Like</button>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ textAlign: "center" }}>Loading news...</p>
        )}
      </section>

      <section className="feedback-section">
        <h2>Share Your Feedback 💬</h2>
        <form onSubmit={handleSubmit}>
          <input
            name="name"
            placeholder="Your Name"
            value={feedback.name}
            onChange={handleChange}
            required
          />
          <input
            name="rating"
            type="number"
            placeholder="Rating (1–5)"
            min="1"
            max="5"
            value={feedback.rating}
            onChange={handleChange}
            required
          />
          <textarea
            name="comment"
            placeholder="Write your feedback..."
            value={feedback.comment}
            onChange={handleChange}
            required
          />
          <button type="submit">Submit</button>
        </form>
      </section>

      <footer>
        <p>© 2025 Daily News Aggregator | Built for DevOps Project</p>
      </footer>
    </div>
  );
}

export default App;
