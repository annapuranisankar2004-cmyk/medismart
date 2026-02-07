
# Smart Medication Reminder Alerts for Elderly & Disabled
**A University Final Year Project Submission**

## 🎓 Academic Context
This project addresses the global challenge of medication non-adherence among the elderly. By integrating Computer Vision (Gemini 2.5), Voice Interaction, and Machine Learning (Kaggle Dataset Inference), this system provides a holistic health intervention.

## 🏗️ System Architecture

### 1. Frontend (Client-Side)
- **Framework:** React 19 (TypeScript)
- **Styling:** Tailwind CSS (Mobile-First Design)
- **AI Core:** Google Gemini SDK (@google/genai)
- **UX Strategy:** High-accessibility patterns (WCAG 2.1 Compliance)

### 2. Backend (Server-Side)
- **Engine:** Python 3.10+ (Flask Framework)
- **ORM:** SQLAlchemy (Database Management)
- **Security:** JWT-based Auth (Simulated with OTP logic)
- **CORS:** Secure cross-origin resource sharing

### 3. ML Component (Inference)
- **Dataset:** Kaggle Medication History & Drug Interaction Dataset.
- **Algorithm:** Random Forest Classifier / Logistic Regression (trained offline).
- **Purpose:** Predictive risk assessment and interaction warnings.

## 📂 Enhanced Directory Structure
```text
/
├── backend/
│   ├── app.py              # Main Flask Entry
│   ├── ml_engine.py        # ML Inference Logic
│   └── database.db         # SQLite instance
├── components/
│   ├── AIAssistant.tsx     # Computer Vision & Chat
│   ├── LiveAssistant.tsx   # Real-time Voice Chat
│   ├── HealthInsights.tsx  # ML Visualization
│   └── ... (UI views)
├── services/
│   └── geminiService.ts    # AI Model Configurations
├── docs/                   # Thesis Materials
│   ├── SRS.pdf             # Requirement Spec
│   ├── ER_Diagram.png      # Database Schema
│   └── ML_Report.pdf       # Kaggle Training Analysis
└── requirements.txt        # Backend dependencies
```

## 🚀 Installation & Setup
1. **Backend:** `cd backend && pip install -r requirements.txt && python app.py`
2. **Frontend:** Configure `API_KEY` in environment and run development server.
