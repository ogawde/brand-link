# BrandLink 🔗

**BrandLink is a smart discovery engine that connects your unique cultural tastes—like favorite movies and artists—to brands that match your vibe.**

This project was built for the Qloo Global Hackathon.

---

### Demo Video

*(Link to your YouTube demo video here)*

---

### ✨ Features

* **Taste-Based Discovery:** Go beyond simple keywords. Search for any cultural entity (movie, artist, book) to find related brands.
* **AI-Powered Narrative:** Each recommendation is enriched with a creative explanation from Google's Gemini API, detailing *why* the brand is a perfect match for your vibe.
* **Visual Confirmation:** The app displays an image of the entity you searched for, confirming it understood your query before showing recommendations.
* **Rich Brand Cards:** Results are displayed with brand logos, descriptions, and relevant tags, all sourced from the Qloo API.
* **Direct Exploration:** Clickable brand cards take you directly to the brand's website.

---

### 🛠️ Tech Stack

* **Framework:** Next.js (App Router)
* **Language:** TypeScript
* **Styling:** Tailwind CSS
* **Cultural Data API:** Qloo Taste AI™ API
* **Generative AI:** Google Gemini API
* **Deployment:** Vercel

---

### ⚙️ How It Works

The application follows a simple but powerful data flow:

1.  **User Input:** A user enters a query (e.g., "Blade Runner 2049").
2.  **Qloo Search:** The backend hits the Qloo `/search` endpoint to find the official entity ID for the query.
3.  **Qloo Insights:** This entity ID is used to call the Qloo `/v2/insights` endpoint to get a list of culturally correlated brands.
4.  **Gemini Enrichment:** The list of brands is sent to the Gemini API in a single batch request, which generates a creative "vibe match" sentence for each one.
5.  **UI Render:** The final, enriched data is sent to the frontend and displayed in a series of interactive brand cards.

---

### 🚀 Getting Started

To run this project locally, follow these steps:

#### **1. Clone the repository**
```bash
git clone [https://github.com/your-username/brandlink.git](https://github.com/your-username/brandlink.git)
cd brandlink