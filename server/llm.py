import os
import httpx

PROVIDER = os.getenv("LLM_PROVIDER", "groq")

async def generate(prompt: str) -> str:
    if PROVIDER == "groq":
        async with httpx.AsyncClient(timeout=60) as c:
            r = await c.post(
                "https://api.groq.com/openai/v1/chat/completions",
                headers={"Authorization": f"Bearer {os.getenv('GROQ_API_KEY')}"},
                json={
                    "model": "openai/gpt-oss-20b",
                    "messages": [{"role": "user", "content": prompt}],
                    "temperature": 0.4,
                },
            )
            r.raise_for_status()
            return r.json()["choices"][0]["message"]["content"].strip()
    elif PROVIDER == "ollama":
        async with httpx.AsyncClient(timeout=120) as c:
            r = await c.post("http://ollama:11434/api/generate",
                             json={"model": "llama3.1:8b", "prompt": prompt, "stream": False})
            return r.json()["response"].strip()
    raise ValueError(f"unknown LLM_PROVIDER: {PROVIDER}")