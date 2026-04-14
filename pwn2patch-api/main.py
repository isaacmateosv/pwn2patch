import os
import re
import json
import random
import asyncio
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
# from groq import Groq #SYNC
from groq import AsyncGroq #ASYNC
from dotenv import load_dotenv
import httpx

load_dotenv()

app = FastAPI(title="Pwn2Patch w/ Groq AI Agent")

# 1. Fetch the allowed frontend URL from environment variables
# In production, this will be your actual portfolio domain (e.g., https://url.vercel.app)
env_origin = os.environ.get("FRONTEND_URL", "*")

# 2. Parse it into a list (in case you want to allow multiple domains later)
origins = [origin.strip() for origin in env_origin.split(",")]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins, 
    allow_credentials=True,
    allow_methods=["*"],  
    allow_headers=["*"],  
)

client = AsyncGroq(api_key=os.environ.get("GROQ_API_KEY"))

class LogPayload(BaseModel):
    raw_log: str

class TargetPayload(BaseModel):
    target_url: str

def sanitize_log(text: str) -> str:
    """Strips out IPs and MAC addresses."""
    text = re.sub(r'\b(?:\d{1,3}\.){3}\d{1,3}\b', '[REDACTED_IP]', text)
    text = re.sub(r'\b(?:[0-9A-Fa-f]{2}[:-]){5}(?:[0-9A-Fa-f]{2})\b', '[REDACTED_MAC]', text)
    return text

async def process_with_llm(log_data: str):
    """Helper function to hit the Groq API asynchronously."""
    system_prompt = (
        "You are an expert SecOps Automation Agent. Analyze this raw pentest log. "
        "Return a JSON object with: 'title', 'severity', 'dev_action_plan' (step-by-step fix), "
        "and 'growth_habit' (one paragraph on how the team can strategically avoid this long-term)."
    )
    
    try:
        # We added 'await' here because we are using AsyncGroq now
        chat_completion = await client.chat.completions.create(
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": sanitize_log(log_data)}
            ],
            model="llama-3.1-8b-instant",
            response_format={"type": "json_object"},
            temperature=0.2
        )
        return json.loads(chat_completion.choices[0].message.content)
    
    except Exception as e:
        # This will force the exact error to print in your terminal!
        print(f"🔥 LLM CRASH: {str(e)}") 
        raise e

# Route 1: Standard Manual Triage (For your text area)
@app.post("/api/triage")
async def triage_vulnerability(payload: LogPayload):
    try:
        response_data = await process_with_llm(payload.raw_log)
        # Fire the Webhook automatically
        webhook_url = os.environ.get("WEBHOOK_URL")
        if webhook_url:
            async with httpx.AsyncClient() as client:
                await client.post(
                    webhook_url, 
                    json={
                        "content": f"🚨 **New Threat Triaged: {response_data.get('title')}**\nSeverity: `{response_data.get('severity')}`\n*Check the Pwn2Patch dashboard for the full action plan.*"
                    }
                )
        return {"status": "success", "data": response_data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Route 2: The Instant Mock Demo (Pulls a random critical vulnerability)
@app.post("/api/demo-mock")
async def demo_mock_triage():
    # In reality, load these from .txt files. Hardcoded here for speed.
    mock_logs = [
        "PORT 3306/tcp open mysql\n| mysql-info:\n| Protocol: 10\n| Version: 5.5.62-0ubuntu0.14.04.1\n| Thread ID: 11\n| Capabilities flags: 63487\n| Some Capabilities: Support41Auth, LongColumnFlag, ConnectWithDatabase, Speaks41ProtocolNew\n| Status: Autocommit\n| Salt: u^0:2[r(s`T>\\9\\~\"$K\n|_ Auth Plugin Name: mysql_native_password\nWARNING: Found default credentials root:root",
        "PORT 21/tcp open ftp\n| ftp-anon: Anonymous FTP login allowed (FTP code 230)\n| -rw-r--r-- 1 1000 1000 33021 Mar 14 2023 backup.zip\n| -rw-r--r-- 1 1000 1000 1024 Mar 14 2023 id_rsa"
    ]
    selected_log = random.choice(mock_logs)
    
    try:
        response_data = await process_with_llm(selected_log)
        return {"status": "success", "source_log": selected_log, "data": response_data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Route 3: The "Safe" URL Scanner (Validates and mocks external targets)
@app.post("/api/scan-url")
async def scan_target_url(payload: TargetPayload):
    target = payload.target_url
    
    # 1. Input Validation: Check if it's a local container IP
    if target.startswith("172.") or target.startswith("10.") or target.startswith("192.168."):
        # HERE you would write the actual subprocess.run() logic for your local Docker container
        return {"status": "info", "message": "Local subnet detected. Executing containerized scan... (Not implemented in demo)"}
    
    # 2. Safe Mocking for External URLs
    # Simulate a 2-second delay to make the UI feel like a real scan is happening
    await asyncio.sleep(2) 
    
    simulated_log = f"Nmap scan report for {target}\nHost is up (0.042s latency).\nNot shown: 998 filtered tcp ports (no-response)\nPORT STATE SERVICE\n80/tcp open http\n443/tcp open https\n8080/tcp open http-proxy\n| http-open-proxy: Potentially OPEN proxy.\n|_Methods supported:GET HEAD"
    
    try:
        response_data = await process_with_llm(simulated_log)
        return {"status": "success", "target": target, "source_log": simulated_log, "data": response_data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
        
@app.get("/")
async def root():
    return {"message": "Pwn2Patch API is live! Navigate to /docs to use the agent."}