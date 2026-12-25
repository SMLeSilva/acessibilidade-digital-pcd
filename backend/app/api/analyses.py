from fastapi import APIRouter, Depends, status
from fastapi.responses import JSONResponse
from pydantic import BaseModel, HttpUrl
from sqlmodel import Session, select
import json

from app.utils.scraper import fetch_and_parse
from app.core.analyzer import analyze_accessibility
from app.core.fetch_errors import PageFetchError
from app.core.scoring import calculate_scores
from app.db.database import get_session
from app.db.models import SiteAnalysis, utc_now


router = APIRouter()


class AnalyzeRequest(BaseModel):
    url: HttpUrl = "https://www.google.com"
    force: bool = False  # ignora o cache e reanalisa a URL

def normalize_url(url: str) -> str:
    return url.rstrip("/")


@router.post("/")
async def analyze_url(request: AnalyzeRequest, session: Session = Depends(get_session)):
    target_url = normalize_url(str(request.url))

    existing_analysis = session.exec(select(SiteAnalysis).where(SiteAnalysis.url == target_url)).first()
    if existing_analysis and not request.force:
        return {
            "id": existing_analysis.id,
            "url": existing_analysis.url,
            "scores": {
                "overall_score": existing_analysis.overall_score,
                "visual_score": existing_analysis.visual_score,
                "motor_score": existing_analysis.motor_score,
                "cognitive_score": existing_analysis.cognitive_score,
                "auditory_score": existing_analysis.auditory_score,
            },
            "total_issues": len(json.loads(existing_analysis.issues_json)),
            "issues": json.loads(existing_analysis.issues_json),
            "analyzed_at": existing_analysis.created_at.isoformat()
        }

    try:
        soup = await fetch_and_parse(target_url)
    except PageFetchError as error:
        return JSONResponse(
            status_code=status.HTTP_400_BAD_REQUEST,
            content={
                "detail": "Não foi possível acessar a URL informada. Verifique se o site está no ar ou se a URL é válida.",
                "code": error.code,
                "site_status": error.site_status
            }
        )
    
    issues = analyze_accessibility(soup)
    scores = calculate_scores(issues)
    
    result = {
        "overall_score": scores["overall_score"],
        "visual_score": scores["visual_score"],
        "motor_score": scores["motor_score"],
        "cognitive_score": scores["cognitive_score"],
        "auditory_score": scores["auditory_score"],
        "issues_json": json.dumps(issues)
    }

    # Outra requisição pode ter salvo a mesma URL enquanto a página era aberta
    existing_analysis = session.exec(select(SiteAnalysis).where(SiteAnalysis.url == target_url)).first()
    if existing_analysis:
        # Reanálise: atualiza o mesmo registro, mantendo o id
        analysis_record = existing_analysis
        for field, value in result.items():
            setattr(analysis_record, field, value)
        analysis_record.created_at = utc_now()
    else:
        analysis_record = SiteAnalysis(url=target_url, **result)
    
    session.add(analysis_record)
    session.commit()
    session.refresh(analysis_record)
    
    return {
        "id": analysis_record.id,
        "url": analysis_record.url,
        "scores": scores,
        "total_issues": len(issues),
        "issues": issues,
        "analyzed_at": analysis_record.created_at.isoformat()
    }