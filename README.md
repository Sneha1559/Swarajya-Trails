# 🏰 Swarajya Trails – Agentic AI Heritage Travel Assistant

<p align="center">
  <strong>Discover Maharashtra's Heritage. Explore Its History. Plan Your Journey.</strong>
</p>

<p align="center">
  <a href="https://swarajya-trails-tau.vercel.app/">
    🌐 Live Website
  </a>
  &nbsp; | &nbsp;
  <a href="https://github.com/Sneha1559/Swarajya-Trails">
    💻 GitHub Repository
  </a>
</p>

---

## 📖 About the Project

**Swarajya Trails** is an Agentic AI-powered heritage travel assistant designed to help users explore the historical forts and cultural heritage of Maharashtra.

The platform combines Artificial Intelligence, Large Language Models (LLMs), Retrieval-Augmented Generation (RAG), and travel planning capabilities to provide an interactive heritage exploration experience.

From discovering historical forts to planning personalized journeys and exploring historical information, Swarajya Trails aims to make Maharashtra's rich heritage more accessible through technology.

## ✨ Key Features

- 🏰 **Discover Forts:** Explore historical forts across Maharashtra.
- 🗺️ **Plan Your Journey:** Get assistance in planning heritage travel itineraries.
- ⚖️ **Compare Forts:** Compare different forts based on their historical and geographical information.
- 📚 **Explore History:** Access historical knowledge about Maharashtra's forts.
- 🤖 **AI-Powered Storytelling:** Interact with ShivDoot AI for engaging historical explanations.
- 🔍 **Intelligent Retrieval:** Retrieve relevant information using vector search and RAG.
- 💡 **Personalized Assistance:** Get AI-generated recommendations for heritage exploration.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, CSS |
| Backend | Python, FastAPI |
| AI / LLM | LangChain, LangGraph, Groq |
| RAG | Retrieval-Augmented Generation |
| Vector Database | FAISS |
| Database | PostgreSQL |
| Deployment | Vercel |

## 🏗️ System Architecture

The project follows a frontend-backend architecture:

1. **Frontend:** React provides the user interface and interactive experience.
2. **Backend:** FastAPI handles API requests and application logic.
3. **AI Layer:** LangChain and LangGraph support AI-powered workflows.
4. **LLM Integration:** Groq provides access to large language models.
5. **Knowledge Retrieval:** FAISS supports similarity-based retrieval from the heritage knowledge base.
6. **Database:** PostgreSQL stores application data.

## 📂 Project Structure

```text
Swarajya-Trails/
│
├── app/
│   └── AI agents and application logic
│
├── data/
│   ├── forts/
│   └── faiss_index/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   ├── App.jsx
│   │   └── App.css
│   ├── package.json
│   └── vite.config.js
│
├── main.py
├── requirements.txt
├── .env
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

- Python 3.11+
- Node.js and npm
- Git
- PostgreSQL

### 1. Clone the Repository

```bash
git clone https://github.com/Sneha1559/Swarajya-Trails.git

cd Swarajya-Trails
```

### 2. Backend Setup

Create and activate a virtual environment:

```bash
python -m venv venv
```

Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

Install the Python dependencies:

```bash
pip install -r requirements.txt
```

Configure the required environment variables in the root `.env` file. Add your own API credentials and database configuration. Never commit secrets to GitHub.

Start the backend:

```bash
python -m uvicorn main:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## 🚀 Deployment

The frontend is deployed using **Vercel**.

🌐 **Live Application:**  
https://swarajya-trails-tau.vercel.app/

The FastAPI backend requires a separately hosted deployment and appropriate frontend API configuration for the complete AI-powered experience to work publicly.

## 🔮 Future Scope

- Integration of additional historical forts and heritage destinations.
- More advanced personalized itinerary generation.
- Interactive maps and location-based recommendations.
- Enhanced multi-agent AI workflows.
- Multilingual historical storytelling.
- Improved travel recommendations and user personalization.

## 🎯 Project Objective

The primary objective of Swarajya Trails is to combine modern AI technologies with Maharashtra's historical heritage, creating an intelligent and interactive platform for discovering, understanding, and exploring historical destinations.

## 👩‍💻 Developed By

**Team Swarajya**

B.Tech – Computer Engineering

[GitHub](https://github.com/Sneha1559) 

---

<p align="center">
  <strong>🚩 Swarajya Trails – Experience the Legacy of Swarajya!</strong>
</p>
