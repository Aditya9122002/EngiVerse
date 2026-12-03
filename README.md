# EngiVerse AI

### Gemini-Powered Multidisciplinary Engineering Learning Lab

> **From engineering concepts to practical understanding, powered by Gemini.**

Built for **Build with Gemini: Pune Metro Edition** by GDG Pune (5 December 2026), under the **Education** challenge.

**Live demo:** `<add Cloud Run URL here>`
**Demo video:** `<add link here, optional>`

---

## Table of Contents

- [About](#about)
- [The Problem](#the-problem)
- [Our Solution](#our-solution)
- [Learning Tracks](#learning-tracks)
- [How We Use Gemini](#how-we-use-gemini)
- [Demo Journey](#demo-journey)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Deployment](#deployment)
- [Roadmap](#roadmap)
- [Team](#team)
- [Acknowledgements](#acknowledgements)
- [License](#license)

---

## About

EngiVerse AI is a single interactive learning lab where **Gemini acts as an engineering tutor**. Instead of switching between textbooks, datasheets, formula sheets and separate calculators, a student follows one connected flow:

**Learn → Calculate → Experiment → Understand → Practice**

The platform combines AI explanations, verified calculators, interactive visualisations, adaptive quizzes and a personal learning report across Electronics, Computer Science, Mechanical and Civil Engineering, plus a dedicated AI and Machine Learning track.

## The Problem

Engineering students rely on disconnected resources: textbooks, datasheets, formula sheets, online calculators and separate simulation tools.

- Most calculators return a number without explaining the concept behind it.
- Theory and practical application are rarely connected in one place.
- Many students must learn from English-only material, even though they understand concepts faster in their own language.

As a result, students can plug values into formulas but struggle to understand **why** a result is correct or **how** it applies in practice. This gap exists in every engineering branch.

## Our Solution

EngiVerse AI pairs two things that are usually kept apart:

| Role | Handled by |
| --- | --- |
| Explaining, guiding, quizzing, assessing | **Gemini** |
| Computing exact numerical results | **Deterministic calculator code** |

The calculators are plain, tested code, so results are accurate and never hallucinated. Gemini decides when to call them, explains the result in plain language, and adapts to the student's level.

**Who it's for**

- Diploma and B.Tech students in Electronics, Computer Science, Mechanical and Civil Engineering
- Self-learners, hobbyists and early-career engineers
- Teachers who want an interactive companion for labs and tutorials

## Learning Tracks

| Track | Tools and topics |
| --- | --- |
| **Electronics (ECE)** | Resistor colour code, SMD resistor decoder, capacitor codes, Ohm's law, RC/RL circuits, filters, op-amp gain, CRC, UART, SPI, I2C |
| **Computer Science (CSE)** | Binary/decimal/hex conversion, CRC, bitwise operations, data-size and time converters, algorithm visualisation (sorting, searching), networking basics (subnetting, IP addressing) |
| **Mechanical** | Force, torque, power, stress and strain, pressure, gear ratios, mechanical unit conversion |
| **Civil** | Concrete mix and material quantities, area and volume, construction unit conversion, basic structural concepts (beam load, bending moment) |
| **AI and Machine Learning** | ML basics lab, metrics calculator (accuracy, precision, recall, F1, confusion matrix), neural network visualiser, prompt and context lab, embeddings and RAG demo, anomaly detection on engineering data |

## How We Use Gemini

1. **AI tutoring.** Step-by-step explanations from beginner to intermediate level, adapted to the student's level and questions.
2. **Function calling.** Gemini decides when to call a verified calculator (for example CRC-16 or torque), passes the parameters, and explains the result in plain language.
3. **Multimodal understanding.** Students upload a circuit diagram, resistor photo, waveform capture or beam sketch. Gemini interprets it and links it to the relevant concept and calculator.
4. **Adaptive quizzes and assessment.** Gemini generates quizzes from what the student just studied, evaluates answers, identifies mistakes and recommends next topics.
5. **Multilingual learning.** Explanations in English, Hindi, Marathi and other Indian languages.

## Demo Journey

**"Learn Digital Communication with EngiVerse AI"**

1. Select **Electronics → Digital Communication → CRC**.
2. Ask Gemini: *"Teach me CRC-16 from beginner to intermediate level."*
3. Gemini explains the principle, polynomial division and real-world uses such as Modbus, USB and storage.
4. Enter hex data. The calculator computes the actual CRC with the chosen algorithm and parameters.
5. Open a waveform or protocol example to see the concept in practice.
6. Gemini generates a short quiz and evaluates the answers.
7. A learning report shows topics completed, quiz performance, mistakes and recommended next topics.

The same journey applies across branches. In Mechanical, a student learns torque and power, calculates gear ratios, uploads a gearbox sketch and takes a quiz. In Civil, they learn concrete mix ratios, calculate material quantities and get a report.

## Architecture

```text
┌──────────────────────────────────────────────┐
│            React + TypeScript UI             │
│  Track picker · Chat tutor · Calculators     │
│  Plotly visuals · Quiz · Learning report     │
└───────────────────────┬──────────────────────┘
                        │
                ┌───────▼────────┐
                │  Server route  │   Gemini API key stays server-side
                └───────┬────────┘
                        │
                ┌───────▼────────┐
                │  Gemini API    │   tutoring · quizzes · multimodal input
                └───────┬────────┘
                        │ function calling
        ┌───────────────▼───────────────┐
        │   Deterministic calculators   │   ECE · CSE · Mechanical · Civil · ML
        └───────────────────────────────┘
```

## Tech Stack

| Layer | Technology |
| --- | --- |
| AI | Google Gemini API (Google GenAI SDK), built and tested with Google AI Studio |
| Development | Google Antigravity |
| Front end | React, TypeScript |
| Visualisation | Plotly |
| Calculators | TypeScript modules |
| Hosting | Google Cloud Run |

## Getting Started

### Prerequisites

- Node.js 18 or later
- A Gemini API key from [Google AI Studio](https://aistudio.google.com/)

### Run locally

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/engiverse-ai.git
cd engiverse-ai

# 2. Install dependencies
npm install

# 3. Add your API key
cp .env.example .env
# then set GEMINI_API_KEY in .env

# 4. Start the dev server
npm run dev
```

> Commands assume a standard React and Node setup. Adjust them if the final project layout differs.

### Environment variables

| Variable | Description |
| --- | --- |
| `GEMINI_API_KEY` | Your Google AI Studio API key. Never commit this file. |

## Deployment

The app is deployed as a public service on **Google Cloud Run**. Docker is not required.

**Option 1: from source**

```bash
gcloud run deploy engiverse-ai \
  --source . \
  --region asia-south1 \
  --allow-unauthenticated \
  --set-env-vars GEMINI_API_KEY=<your-key>
```

Google Cloud builds the container in the cloud, so nothing needs to run locally.

**Option 2: Google AI Studio Build mode**

Build the app in AI Studio and publish it to Cloud Run directly from there.

## Roadmap

- [ ] Gemini tutor with function calling
- [ ] ECE and CSE calculators (CRC, number bases, Ohm's law, resistor code)
- [ ] Adaptive quiz generator
- [ ] Learning report
- [ ] Mechanical and Civil calculator modules
- [ ] AI and ML track tools
- [ ] Image upload analysis (circuit, waveform, beam sketch)
- [ ] Multilingual toggle (Hindi, Marathi)

## Team

| Name | Role | Focus |
| --- | --- | --- |
| `Aditya Agarwal` | AI Engineer | Gemini integration, function calling, prompt design, quiz generator, learning report, AI and ML track, deployment |
| `Kishan Jha` | Electronics Engineer | ECE calculators, UART/SPI/I2C and waveform examples, technical accuracy review |

## Acknowledgements

- [GDG Pune](https://gdg.community.dev/) for organising Build with Gemini: Pune Metro Edition
- Google AI Studio, Google Antigravity and the Gemini API

## License

Released under the [MIT License](LICENSE). Add a `LICENSE` file to the repository, or change this line to the license you prefer.
