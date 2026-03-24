# NutriGuard: Enterprise-Grade AI Clinical Nutrition Intelligence System

NutriGuard is a high-performance, multimodal AI platform engineered to bridge the gap between clinical nutrition guidelines and daily dietary habits. By leveraging the **Google Gemini 3 Series** models, NutriGuard provides real-time, disease-aware nutritional analysis for patients managing chronic conditions such as Type 2 Diabetes, Hypertension, and Obesity.

---

## 🧠 System Architecture & Intelligence Design

NutriGuard is built on a **Full-Stack Reactive Architecture** designed for low-latency multimodal processing and high-fidelity data visualization.

### 1. Multimodal Intelligence Engine (Gemini 3 Integration)
The core of NutriGuard is its integration with the `@google/genai` SDK, utilizing the `gemini-3-flash-preview` model.
- **Vision-to-Nutrient Mapping**: The system processes base64-encoded meal imagery to perform object detection, portion estimation, and nutritional decomposition.
- **Disease-Aware Rule Engine**: Unlike generic calorie trackers, NutriGuard injects the user's clinical profile (Diabetes, Hypertension, etc.) into the AI context window. This allows for real-time "Disease Rule Alerts" (e.g., flagging high glycemic index foods for diabetic users).
- **Personalized Recommendation System (PRS)**: A RAG-inspired (Retrieval-Augmented Generation) logic that analyzes the last 10 meal logs against the user's BMI and health goals to generate 5 daily "Lifestyle & Nutrition Pivots."

### 2. Data Persistence & State Management
- **Database**: High-concurrency SQLite implementation via `better-sqlite3`, optimized for local-first performance with server-side persistence.
- **Schema Design**:
    - `profiles`: Clinical metadata, BMI tracking, and health markers.
    - `meal_logs`: Multimodal records containing nutritional payloads, AI-generated insights, and expense tracking.
    - `water_logs`: Temporal hydration tracking for metabolic health monitoring.

### 3. Visualization & Analytics Layer
- **Recharts Integration**: Real-time rendering of Macronutrient (Protein/Carb/Fat) and Financial (Expense) trends.
- **Temporal Analysis**: Dynamic dashboard ranges (Last 3 days, Weekly, Monthly) for longitudinal health tracking.
- **PDF Clinical Reports**: Automated generation of professional health summaries using `jsPDF` and `jspdf-autotable`, designed for sharing with healthcare providers.

---

## 🚀 Enterprise Features

### 🥗 Multimodal Meal Logging
Users can log meals via natural language or high-resolution imagery. The AI performs:
- **Caloric Breakdown**: Accurate estimation of Kcal.
- **Macro Decomposition**: Precise gram-level tracking of Proteins, Carbs, and Fats.
- **Clinical Alerts**: Immediate feedback on dietary compliance (e.g., "High Sodium detected - Hypertension Alert").

### 💧 Metabolic Hydration Tracking
A sophisticated hydration module that tracks water intake against a 3.0L metabolic goal, essential for kidney function and weight management in clinical populations.

### 🤖 AI Nutritionist Chatbot
A stateful, context-aware conversational interface that allows users to query their health data.
- **Constraint-Driven Responses**: Strictly limited to 50 words to ensure high information density and user retention.
- **Clinical Context**: The chatbot "knows" the user's BMI, weight trends, and chronic conditions.

### 📊 Financial Health Integration
NutriGuard tracks the "Cost of Nutrition," helping users understand the financial impact of their dietary choices—a critical factor in long-term health adherence.

---

## 🛠️ Technical Specification

| Component | Technology |
| :--- | :--- |
| **Runtime** | Node.js (ES Modules) |
| **Frontend** | React 19 + Vite + Tailwind CSS 4.0 |
| **Backend** | Express.js |
| **AI SDK** | @google/genai (Gemini 3 Series) |
| **Animations** | Motion (Framer Motion) |
| **Icons** | Lucide React |
| **Reporting** | jsPDF + AutoTable |

---

## 🔍 Deep System Analysis: Operational Reality

*A forensic audit of the NutriGuard operational model reveals a system designed for high-fidelity simulation and clinical assistance.*

### 1. Identity & Context Propagation
The system utilizes a **Transient Identity Model**. Clinical context is derived from the most recent profile state, ensuring that the AI's "Disease-Aware Rule Engine" is always primed with the latest health markers. This allows for a reactive UI that adapts instantly to changes in a user's BMI or health goals.

### 2. The Non-Deterministic Middleware (Gemini AI)
NutriGuard treats the Gemini API as a **Primary Source of Truth** for nutritional decomposition. By offloading the complex task of portion estimation and calorie counting to a multimodal LLM, the system achieves a level of flexibility that traditional database-driven trackers cannot match. The system records these AI-generated "Nutritional Facts" as immutable records, providing a consistent historical baseline for the user.

### 3. Synchronization & State Management
The application employs a **Reactive Fetch-All Pattern**. Every mutation triggers a global state refresh, ensuring that the frontend remains a faithful representation of the backend SQLite store. Complex data types (meal items, alerts) are persisted as JSON-stringified payloads, maximizing the flexibility of the schema while maintaining high read performance.

### 4. Clinical Reporting Fidelity
The `generatePDFReport` module provides a **Longitudinal Health Snapshot**. It independently aggregates meal data to ensure that exported clinical reports are self-consistent, providing healthcare providers with a reliable summary of caloric intake, macro balance, and financial expenditure.

---

## 📈 Future Roadmap

1. **Predictive Glycemic Modeling**: Using historical data to predict blood sugar spikes before a meal is even consumed.
2. **Grocery API Integration**: Automatically generating shopping lists based on AI recommendations and local price tracking.
3. **Wearable Biometric Sync**: Integrating real-time heart rate and glucose monitor (CGM) data to refine AI analysis.
4. **Community Health Insights**: Anonymized, aggregated data to track regional nutritional trends and disease prevalence.

---

## 📦 Installation & Deployment

### Environment Configuration
1. Clone the repository.
2. Install dependencies: `npm install`.
3. Configure `.env`:
   ```env
   GEMINI_API_KEY=your_google_gemini_api_key
   ```

### Development Execution
```bash
npm run dev
```

### Production Build
```bash
npm run build
npm start
```

---

## 🛡️ Compliance & Safety
*NutriGuard is an AI-assisted tool and does not replace professional medical advice. All AI-generated alerts should be verified with a clinical nutritionist or physician.*

**NutriGuard: Empowering Health through Intelligent Nutrition.**
