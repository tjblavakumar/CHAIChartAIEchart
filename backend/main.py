from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api import datasets, charts, llm, data_chat, chartcloner
from db.database import init_db

app = FastAPI(title="Chart AI Assistant API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(datasets.router)
app.include_router(charts.router)
app.include_router(llm.router)
app.include_router(data_chat.router)
app.include_router(chartcloner.router)

@app.on_event("startup")
async def startup():
    init_db()

@app.get("/")
async def root():
    return {"message": "Chart AI Assistant API"}
