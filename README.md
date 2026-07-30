# 🚀 NexusAI - Containerized AI Chat Interface (React + Vite + Docker + GitHub Actions)

NexusAI is a **production-ready, ultra-modern AI Chatbot UI** built with **React, Vite.js, Lucide Icons, and Vanilla CSS**. It features a glassmorphism dark theme, real-time typing animation streaming, local storage chat persistence, model switching, and mobile responsiveness.

This project is specially designed as a **Teaching Blueprint** for students to learn **Docker Containerization** and **GitHub Actions CI/CD Pipelines**.

---

## 🌟 Key Features

- 🎨 **Ultra-Professional Dark/Light Theme**: Obsidian dark mode with glassmorphic cards and vibrant gradients.
- 💬 **Interactive Chat Screen**: Rich messaging interface supporting code blocks with 1-click copy buttons.
- ⚡ **Real-Time Typing Animation**: Simulated character-by-character streaming typing effect.
- 📜 **Message History Persistence**: Auto-saves past conversations in `localStorage`.
- 🤖 **Model Selector**: Switch between *Nexus Pro 1.5*, *Nexus Coder*, and *Nexus-4o*.
- 📱 **Fully Responsive**: Mobile drawer overlay & sidebar navigation.
- 🐳 **Multi-Stage Docker Setup**: High-performance multi-stage Docker build using Node.js & Nginx Alpine (~25MB final container image size!).
- 🔄 **Automated GitHub Actions CI/CD**: Automatic build verification & Docker Hub deployment pipeline.

---

## 🏗️ Architecture

```
                                  [ User Browser ]
                                         │
                                   Port 80 / 8080
                                         │
                         ┌───────────────▼───────────────┐
                         │   Nginx Alpine Container      │
                         │    (Serves React Static)      │
                         └───────────────▲───────────────┘
                                         │
                      [ GitHub Push to main / Pull Request ]
                                         │
                         ┌───────────────┴───────────────┐
                         │     GitHub Actions Runner     │
                         │  1. Validate & Build Vite App  │
                         │  2. Multi-Stage Docker Build   │
                         │  3. Push to Docker Hub        │
                         └───────────────────────────────┘
```

---

## 🛠️ Quick Start (Local Development)

### 1. Run without Docker (Node.js)
```bash
# Install dependencies
npm install

# Start local dev server
npm run dev
```
Open your browser at `http://localhost:3000`.

---

## 🐳 Docker Deployment Guide (For Students)

### Option A: Using Docker CLI
```bash
# Step 1: Build the Docker Image
docker build -t nexus-ai-chat:v1 .

# Step 2: Run the Docker Container
docker run -d -p 8080:80 --name nexus_ai_app nexus-ai-chat:v1

# Step 3: Access App in Browser
# http://localhost:8080
```

### Option B: Using Docker Compose
```bash
# Start container in detached mode
docker compose up -d

# Stop container
docker compose down
```

---

## 🔄 GitHub Actions CI/CD Setup

1. **Push Code to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit of NexusAI Chat UI"
   git remote add origin https://github.com/YOUR_USERNAME/nexus-ai-chat.git
   git push -u origin main
   ```

2. **Configure Docker Hub Secrets in GitHub**:
   - Go to **GitHub Repository** ➔ **Settings** ➔ **Secrets and variables** ➔ **Actions**.
   - Add the following repository secrets:
     - `DOCKERHUB_USERNAME`: Your Docker Hub username.
     - `DOCKERHUB_TOKEN`: Your Docker Hub Personal Access Token (PAT).

3. **Observe Automated Workflow**:
   - Whenever code is pushed to `main`, GitHub Actions will automatically validate the code, build the Docker image, and push it to Docker Hub!

---

## 📁 Project Structure

```
d:/Infotech/Proj/
├── .github/
│   └── workflows/
│       └── docker-ci-cd.yml    # GitHub Actions Workflow
├── src/
│   ├── components/
│   │   ├── Sidebar.jsx          # History & Navigation Drawer
│   │   ├── ChatHeader.jsx       # Model Selector & Actions
│   │   ├── ChatMessage.jsx      # Message Bubble & Code Formatting
│   │   ├── TypingIndicator.jsx  # Animated Typing Dots
│   │   ├── WelcomeScreen.jsx    # Suggested Starter Prompt Cards
│   │   └── ChatInput.jsx        # Glass Input & Auto-Resizing Textarea
│   ├── data/
│   │   └── aiResponses.js       # Simulated AI Streaming Engine
│   ├── App.jsx                  # Main Application Component
│   ├── App.css                  # UI Component Styles
│   ├── index.css                # Global Theme Variables & Typography
│   └── main.jsx                 # Vite Entrypoint
├── Dockerfile                   # Multi-stage Dockerfile
├── nginx.conf                   # Nginx SPA Production Server Config
├── docker-compose.yml           # Docker Orchestration Manifest
├── package.json                 # Node Dependencies & Scripts
├── vite.config.js               # Vite Configuration
└── README.md                    # Project Documentation
```

---

## 🎓 Teaching Pointers for Classes

1. **Multi-Stage Build**: Show students how `Stage 1 (Node)` builds the `dist/` folder and `Stage 2 (Nginx)` serves it, reducing image size from **~1GB to ~25MB**.
2. **Caching**: Explain how `COPY package*.json ./` before `RUN npm ci` optimizes Docker layer caching during rebuilds.
3. **CI/CD Triggers**: Demonstrate pushing a small code edit to Git and watching GitHub Actions automatically trigger the build and push steps in real time!
