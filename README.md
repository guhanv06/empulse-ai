# EmpulseAI — Employee Sentiment Intelligence Platform

EmpulseAI is a full-stack HR sentiment analytics platform designed to convert raw employee survey feedback into structured organizational insights. It combines multi-source feedback ingestion, contextual NLP sentiment scoring, thematic keyword extraction, and interactive executive visualizations in a unified web workspace.

---

## Table of Contents

- [Problem Statement](#problem-statement)
- [Overview](#overview)
- [Core Capabilities](#core-capabilities)
- [Architecture & Tech Stack](#architecture--tech-stack)
- [Dataset Schema](#dataset-schema)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [API Reference](#api-reference)

---

## Problem Statement

Organizations regularly gather large volumes of employee feedback through engagement surveys, pulse checks, and external form tools containing both quantitative ratings and open-ended comments (`likes` and `dislikes`). Manually reading, categorizing, and cross-referencing these responses across departments, office locations, and employment types is slow, inconsistent, and difficult to scale. Without automated text analytics, HR and leadership teams struggle to surface recurring friction points, measure sentiment trends objectively, and translate unstructured feedback into timely, data-driven retention and engagement actions.

---

## Overview

EmpulseAI addresses this challenge by automating the employee feedback analytics workflow end to end:
1. **Ingests** survey exports via CSV upload, Google Forms, or Microsoft Forms with automatic and manual column mapping.
2. **Analyzes** open-ended `likes` and `dislikes` feedback alongside multi-dimensional ratings using Google Gemini (`@google/genai`) with a deterministic local NLP fallback.
3. **Visualizes** sentiment distributions, leadership benchmarks, cluster-level satisfaction profiles, TF-IDF keyword drivers, and BERTopic themes through an interactive dashboard.

---

## Core Capabilities

### 1. Multi-Source Data Ingestion & Schema Mapping
- **CSV Onboarding**: Drag-and-drop or file-picker upload supporting RFC-4180 CSVs and UTF-8 BOM files.
- **Interactive Column Mapping** (`src/components/ColumnMapperModal.tsx`): Automatically detects required, metadata, and sub-metric headers, and provides a validation modal to map custom column names without modifying source files.
- **Form Integrations** (`src/utils/googleFormsUtils.ts`, `src/utils/microsoftFormsUtils.ts`): Connects to Google Forms and Microsoft Forms via OAuth access tokens to pull survey metadata and responses directly into the analysis pipeline.

### 2. NLP & Sentiment Analysis Pipeline
- **AI-Powered Analysis** (`server.ts`): When `GEMINI_API_KEY` is configured, processes review batches with `gemini-3.5-flash` using structured JSON schemas to output RoBERTa-style sentiment classifications (`Positive`, `Neutral`, `Negative`), confidence scores (`0.0`–`1.0`), cluster-level TF-IDF terms, and BERTopic themes.
- **Deterministic Local NLP Engine**: When `GEMINI_API_KEY` is unavailable (or during API fallback), runs negation-aware lexicon sentiment scoring, stopword-filtered keyword extraction, and thematic topic modeling.
- **Deterministic Caching**: Caches `/api/analyze` responses in memory by normalized CSV content hash for consistent repeat analyses.

### 3. Interactive Analytics Workspace
- **Overview Dashboard** (`src/components/TabOverview.tsx`, `src/components/KPISection.tsx`):
  - KPI summary cards for Total Reviews, Average Rating, Positive Likes Ratio, and Negative Frustration Ratio.
  - Stacked Department Sentiment distribution chart and Overall Sentiment donut breakdown.
  - Leadership Benchmark Ranking list and Cumulative Feedback Trend area chart.
- **Cluster Intelligence** (`src/components/TabClusters.tsx`):
  - Cluster selector displaying a 6-axis Satisfaction Dimensions radar chart (`1–5` scale) and Top Locations breakdown.
  - TF-IDF weighted keyword clouds for Positive Key Drivers and Recurring Friction Terms.
  - Discovered BERTopic positive strengths and pain-point themes.
- **Feedback Registry** (`src/components/TabReviews.tsx`):
  - Searchable, sortable, and paginated table (20 records per page) with a slide-over detail drawer displaying full commentary, metadata, and sentiment confidence scores.
- **Dynamic Filtering** (`src/components/SidebarFilters.tsx`):
  - Slide-out filter panel supporting multi-select filtering by Department and Cluster Theme alongside Sentiment segmentation.

### 4. Authentication, Persistence & Exports
- **Account & Dataset Management** (`src/context/AuthContext.tsx`, `src/firebase.ts`, `firestore.rules`):
  - Supports Firebase Authentication (Email/Password and Google OAuth) and Firestore persistence under `users/{userId}/datasets/{datasetId}`, with an automatic `localStorage` workspace fallback when Firebase is unavailable.
- **Enriched Exports** (`src/utils/exportUtils.ts`):
  - Exports analyzed records—including sentiment labels, confidence scores, cluster tags, TF-IDF keywords, and BERTopic themes—in CSV or JSON format.

---

## Architecture & Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, TypeScript, Vite 6, Tailwind CSS v4, Recharts 3, Lucide React, Axios |
| **Backend** | Node.js, Express 4, Multer (in-memory multipart uploads up to 10 MB) |
| **AI / NLP** | Google Gemini API (`@google/genai`, `gemini-3.5-flash`), deterministic TypeScript NLP fallback |
| **Auth & Storage** | Firebase Auth, Cloud Firestore (`firestore.rules`), `localStorage` fallback |
| **Build & Tooling** | `tsx`, `esbuild`, TypeScript (`~5.8.2`) |

---

## Dataset Schema

Uploaded datasets normalize into the `EmployeeReview` structure defined in `src/types.ts`:

| Category | Fields | Notes |
|---|---|---|
| **Required** | `name`, `overall_rating`, `likes`, `dislikes` | `overall_rating` accepts numeric values on a `1–5` scale |
| **Metadata (Optional)** | `department`, `place`, `job_type`, `date`, `cluster` | Defaults are applied when omitted |
| **Sub-Metrics (Optional)** | `work_life_balance`, `compensation`, `management`, `growth_opportunities`, `workforce_diversity`, `work_satisfaction` | Scored on a `1–5` scale (defaults to `3.0` if omitted) |
| **Generated NLP Fields** | `roberta_likes_label`, `roberta_likes_score`, `roberta_dislikes_label`, `roberta_dislikes_score` | Labels: `Positive`, `Neutral`, `Negative`; scores: `0.000–1.000` |

---

## Project Structure

```text
empulse-ai/
├── server.ts                        # Express API (/health, /analyze) and Vite/static hosting
├── index.html                       # Application HTML entry point
├── package.json                     # Dependencies and npm scripts
├── tsconfig.json                    # TypeScript compiler configuration
├── vite.config.ts                   # Vite and Tailwind CSS v4 configuration
├── firestore.rules                  # Cloud Firestore security rules
├── firebase-blueprint.json          # Firestore document schema definition
├── .env.example                     # Example environment variables
└── src/
    ├── App.tsx                      # Root dashboard, ingestion workflows, filtering, fallback NLP
    ├── main.tsx                     # React mount entry point
    ├── index.css                    # Design tokens, typography, and custom styles
    ├── types.ts                     # Shared TypeScript interfaces
    ├── firebase.ts                  # Firebase initialization and error utilities
    ├── context/
    │   └── AuthContext.tsx          # Authentication and per-user dataset persistence
    ├── components/
    │   ├── AuthScreen.tsx           # Sign-in and account registration screen
    │   ├── ColumnMapperModal.tsx    # Interactive CSV header mapping modal
    │   ├── ExportDropdown.tsx       # CSV / JSON export selector
    │   ├── KPISection.tsx           # Executive KPI summary cards
    │   ├── SidebarFilters.tsx       # Slide-out filter drawer
    │   ├── TabOverview.tsx          # Overview charts and leadership benchmark ranking
    │   ├── TabClusters.tsx          # Cluster radar, TF-IDF clouds, and BERTopic themes
    │   └── TabReviews.tsx           # Searchable review table and detail slide-over
    └── utils/
        ├── exportUtils.ts           # Enriched CSV and JSON export utilities
        ├── googleFormsUtils.ts      # Google Forms response parser and CSV converter
        └── microsoftFormsUtils.ts   # Microsoft Forms response parser and CSV converter
```

---

## Getting Started

### Prerequisites
- **Node.js** (v20 or later recommended) and **npm**

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables (Optional)

Create a `.env` file based on `.env.example` if enabling Gemini-powered server analysis. Without `GEMINI_API_KEY`, the server automatically runs the local NLP engine.

```env
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
APP_URL="http://localhost:3000"
```

### 3. Run in Development

```bash
npm run dev
```

Starts the Express backend and Vite development middleware on `http://localhost:3000`.

### 4. Typecheck, Build, and Run in Production

```bash
npm run lint
npm run build
NODE_ENV=production npm start
```

On Windows PowerShell:

```powershell
npm run lint
npm run build
$env:NODE_ENV = "production"; npm start
```

---

## API Reference

| Method | Endpoint | Request | Response |
|---|---|---|---|
| `GET` | `/health`, `/api/health` | — | `{ "status": "ok", "models_loaded": true }` |
| `POST` | `/analyze`, `/api/analyze` | `multipart/form-data` (`file`) or JSON (`{ "csvText": "..." }`) | `{ rows, tfidf, bertopic, meta }` |
