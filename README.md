# Pwn2Patch AI Agent 🛡️🤖

A Red-to-Blue AI Automation Agent designed to bridge the gap between offensive security and infrastructure operations.

This project takes raw, unstructured pentest logs (like Nmap scans or SQL injection payloads) and transforms them into actionable, blameless tickets for DevOps teams. It serves as a comprehensive demonstration of automated operational intelligence, bridging a sleek cybersecurity dashboard with a lightning-fast asynchronous Python backend and open-source AI models.

## 🚀 Key Features

* **Automated Threat Triage:** Leverages the open-source Llama 3.1 model to instantly analyze raw vulnerability data, categorizing severity and extracting step-by-step remediation plans.
* **Strategic Growth Intelligence:** Generates long-term, strategic "Growth Habits" alongside immediate fixes, helping DevOps teams understand the root cause and prevent future occurrences.
* **Real-Time Webhook Automation:** Integrates asynchronously with Slack or Discord, instantly firing formatted alert tickets to designated channels the moment a threat is triaged.
* **Pre-Processing Data Sanitization:** Features an active regex filtering system that redacts sensitive information (IPs, MAC addresses, etc.) before any payload leaves the local environment.
* **Cyberpunk Command Center UI:** A sleek, responsive, dark-mode interface built for speed, featuring live mock data injection, URL input validation, and resilient JSON rendering.

## 🛠 Tech Stack

**Frontend**
* **Framework:** Vanilla HTML5 / JavaScript (ES6)
* **Styling:** Custom CSS (Dark-mode Cyberpunk aesthetic)

**Backend**
* **Framework:** Python / FastAPI
* **Concurrency:** Asynchronous ASGI (Uvicorn) & HTTPX
* **AI/LLM Integration:** Groq API (`llama-3.1-8b-instant`)

## 🧠 Engineering Highlights

* **CORS & Environment Security:** Configured dynamic Cross-Origin Resource Sharing middleware to strictly control frontend-to-backend communication, ready for production deployment.
* **Asynchronous Execution:** Utilizes `async/await` patterns across FastAPI routes, Groq client calls, and HTTPX webhook deliveries to guarantee zero thread-blocking and maximum throughput.
* **Robust JSON Type-Safety:** Implemented recursive JavaScript parsing to handle unpredictable LLM JSON schemas, ensuring the UI remains crash-proof even if the AI returns nested objects instead of strings.

---

## 💻 Local Development Setup

### 1. Clone the Repository

```bash
git clone [https://github.com/isaacmateosv/pwn2patch.git](https://github.com/isaacmateosv/pwn2patch.git)
cd pwn2patch
```

### 2. Backend Setup (FastAPI)

```bash
cd pwn2patch-api
python -m venv venv
source venv/bin/activate # On Windows: venv\Scripts\activate
pip install fastapi uvicorn groq python-dotenv pydantic httpx
```
*Create a `.env` file in the `pwn2patch-api` folder with your credentials:*
```text
GROQ_API_KEY=your_groq_api_key
WEBHOOK_URL=your_slack_or_discord_webhook_url
FRONTEND_URL=*
```
*Start the server:*
```bash
uvicorn main:app --reload
```

### 3. Frontend Setup

Open a new terminal window or file explorer:
* Navigate to the `pwn2patch-ui` folder.
* Open `index.html` directly in your web browser.

---

## ⚖️ License

**Non-Commercial Open Source License (NC-OSL) Version 1.0**
*pwn2patch © 2026 by Isaac Mateo Sarzosa Valencia is licensed under NC-OSL 1.0*

You are free to **Share** (copy and redistribute the material in any medium or format) and **Adapt** (remix, transform, and build upon the material) under the following terms:

* **Attribution:** You must give appropriate credit, provide a link to the license, and indicate if changes were made.
* **NonCommercial:** You may not use the material for commercial purposes (including selling the software or using it in a commercial product/service).
* **ShareAlike:** If you remix, transform, or build upon the material, you must distribute your contributions under the same license as the original.

**No Warranties:** The Software is provided "AS IS", without warranty of any kind.

*For the complete legal code and footnotes, please consult the `LICENSE.md` file included in this repository.*

---

## 🤝 Contributing

Contributions are welcome. Please ensure any pull requests maintain the existing code style and include appropriate documentation.