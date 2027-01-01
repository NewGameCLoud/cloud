import os, re, secrets
import httpx
from fastapi import Depends, FastAPI, Header, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="findhub-ai")


def check_token(x_internal_token: str = Header(default="")):
    expected = os.getenv("INTERNAL_TOKEN", "")
    if not expected or not secrets.compare_digest(x_internal_token.encode(), expected.encode()):
        raise HTTPException(401, "unauthorized")


class SummarizeIn(BaseModel):
    text: str = Field(min_length=1, max_length=20000)
    lang: str = Field(default="vi", pattern="^(vi|en|zh|ja|ko)$")


class Item(BaseModel):
    id: str
    title: str
    description: str = ""


class RankIn(BaseModel):
    query: str = Field(min_length=1, max_length=500)
    items: list[Item] = Field(max_length=100)


@app.get("/health")
def health():
    return {"ok": True}


@app.post("/summarize", dependencies=[Depends(check_token)])
async def summarize(data: SummarizeIn):
    base, key, model = (os.getenv(k, "") for k in ("MODEL_BASE_URL", "MODEL_API_KEY", "MODEL_NAME"))
    if not (base and key and model):
        raise HTTPException(503, "model_not_configured")
    payload = {"model": model, "messages": [
        {"role": "system", "content": f"Summarize the user's text in 3-5 sentences. Language code: {data.lang}."},
        {"role": "user", "content": data.text}]}
    try:
        async with httpx.AsyncClient(timeout=60) as client:
            res = await client.post(base.rstrip("/") + "/chat/completions", json=payload,
                                    headers={"Authorization": f"Bearer {key}"})
            res.raise_for_status()
            return {"summary": res.json()["choices"][0]["message"]["content"]}
    except (httpx.HTTPError, KeyError, IndexError, ValueError):
        raise HTTPException(502, "model_error")


@app.post("/rank", dependencies=[Depends(check_token)])
def rank(data: RankIn):
    # Bản khởi đầu: xếp theo số từ khóa trùng, chưa dùng model
    words = set(re.findall(r"\w+", data.query.lower()))

    def score(item: Item) -> int:
        title = set(re.findall(r"\w+", item.title.lower()))
        desc = set(re.findall(r"\w+", item.description.lower()))
        return 2 * len(words & title) + len(words & desc)

    ranked = sorted(data.items, key=score, reverse=True)
    return {"items": [{"id": i.id, "score": score(i)} for i in ranked]}
