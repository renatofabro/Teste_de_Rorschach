from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import timedelta
from typing import List

from database import engine, get_db, Base
from models import (
    User, UserProfile, TestSession, TestResponse, TestResult,
    UserCreate, UserProfileCreate, UserResponse, UserProfileResponse,
    Token, TestResponseCreate, TestSessionResponse, TestResultSchema
)
from auth import (
    get_password_hash, authenticate_user, create_access_token,
    get_current_user, ACCESS_TOKEN_EXPIRE_MINUTES
)
from rorschach import analyze_test_results, get_card_prompt

# Criar tabelas
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Rorschach Test API")

# Configurar CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def read_root():
    return {"message": "Rorschach Test API - Welcome"}


@app.post("/register", response_model=UserResponse)
def register_user(user: UserCreate, db: Session = Depends(get_db)):
    """Registra um novo usuário"""
    # Verifica se email já existe
    db_user = db.query(User).filter(User.email == user.email).first()
    if db_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    # Cria novo usuário
    hashed_password = get_password_hash(user.password)
    db_user = User(email=user.email, hashed_password=hashed_password)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)

    return db_user


@app.post("/token", response_model=Token)
async def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    """Login e geração de token JWT"""
    user = authenticate_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
    )

    return {"access_token": access_token, "token_type": "bearer"}


@app.get("/users/me", response_model=UserResponse)
async def read_users_me(current_user: User = Depends(get_current_user)):
    """Retorna informações do usuário atual"""
    return current_user


@app.post("/profile", response_model=UserProfileResponse)
async def create_profile(
    profile_data: UserProfileCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Cria ou atualiza o perfil do usuário"""
    # Verifica se já existe perfil
    existing_profile = db.query(UserProfile).filter(
        UserProfile.user_id == current_user.id
    ).first()

    if existing_profile:
        # Atualiza perfil existente
        for key, value in profile_data.dict().items():
            setattr(existing_profile, key, value)
        db.commit()
        db.refresh(existing_profile)
        return existing_profile
    else:
        # Cria novo perfil
        db_profile = UserProfile(**profile_data.dict(), user_id=current_user.id)
        db.add(db_profile)
        db.commit()
        db.refresh(db_profile)
        return db_profile


@app.get("/profile", response_model=UserProfileResponse)
async def get_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Retorna o perfil do usuário"""
    profile = db.query(UserProfile).filter(
        UserProfile.user_id == current_user.id
    ).first()

    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    return profile


@app.post("/test/start", response_model=TestSessionResponse)
async def start_test(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Inicia uma nova sessão de teste"""
    # Verifica se usuário tem perfil
    profile = db.query(UserProfile).filter(
        UserProfile.user_id == current_user.id
    ).first()

    if not profile:
        raise HTTPException(
            status_code=400,
            detail="User must complete profile before starting test"
        )

    # Cria nova sessão
    test_session = TestSession(user_id=current_user.id)
    db.add(test_session)
    db.commit()
    db.refresh(test_session)

    return test_session


@app.post("/test/{session_id}/response")
async def submit_response(
    session_id: int,
    response_data: TestResponseCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Submete uma resposta para uma prancha do teste"""
    # Verifica se a sessão pertence ao usuário
    session = db.query(TestSession).filter(
        TestSession.id == session_id,
        TestSession.user_id == current_user.id
    ).first()

    if not session:
        raise HTTPException(status_code=404, detail="Test session not found")

    if session.completed:
        raise HTTPException(status_code=400, detail="Test already completed")

    # Cria resposta
    test_response = TestResponse(
        session_id=session_id,
        **response_data.dict()
    )
    db.add(test_response)
    db.commit()
    db.refresh(test_response)

    return {"message": "Response submitted successfully", "response_id": test_response.id}


@app.post("/test/{session_id}/complete")
async def complete_test(
    session_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Finaliza o teste e gera análise usando Ollama/Granite"""
    # Verifica sessão
    session = db.query(TestSession).filter(
        TestSession.id == session_id,
        TestSession.user_id == current_user.id
    ).first()

    if not session:
        raise HTTPException(status_code=404, detail="Test session not found")

    if session.completed:
        raise HTTPException(status_code=400, detail="Test already completed")

    # Obtém todas as respostas
    responses = db.query(TestResponse).filter(
        TestResponse.session_id == session_id
    ).all()

    if len(responses) < 10:
        raise HTTPException(
            status_code=400,
            detail=f"Test incomplete. {len(responses)}/10 cards answered"
        )

    # Obtém perfil do usuário
    profile = db.query(UserProfile).filter(
        UserProfile.user_id == current_user.id
    ).first()

    # Gera análise usando Ollama
    analysis_result = await analyze_test_results(responses, profile)

    # Salva resultado
    test_result = TestResult(
        session_id=session_id,
        analysis=analysis_result["analysis"],
        insights=analysis_result["insights"],
        recommendations=analysis_result["recommendations"]
    )
    db.add(test_result)

    # Marca sessão como completa
    session.completed = True
    db.commit()
    db.refresh(test_result)

    return {
        "message": "Test completed successfully",
        "result_id": test_result.id
    }


@app.get("/test/{session_id}/result", response_model=TestResultSchema)
async def get_test_result(
    session_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Retorna o resultado do teste"""
    # Verifica sessão
    session = db.query(TestSession).filter(
        TestSession.id == session_id,
        TestSession.user_id == current_user.id
    ).first()

    if not session:
        raise HTTPException(status_code=404, detail="Test session not found")

    if not session.completed:
        raise HTTPException(status_code=400, detail="Test not completed yet")

    # Obtém resultado
    result = db.query(TestResult).filter(
        TestResult.session_id == session_id
    ).first()

    if not result:
        raise HTTPException(status_code=404, detail="Test result not found")

    return result


@app.get("/test/sessions", response_model=List[TestSessionResponse])
async def get_user_test_sessions(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Retorna todas as sessões de teste do usuário"""
    sessions = db.query(TestSession).filter(
        TestSession.user_id == current_user.id
    ).all()

    return sessions


@app.get("/card/{card_number}/hint")
async def get_card_hint(
    card_number: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Retorna uma dica personalizada para a prancha (opcional)"""
    if card_number < 1 or card_number > 10:
        raise HTTPException(status_code=400, detail="Card number must be between 1 and 10")

    profile = db.query(UserProfile).filter(
        UserProfile.user_id == current_user.id
    ).first()

    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    prompt = get_card_prompt(card_number, profile)
    # Aqui poderia chamar Ollama para gerar dica, mas vamos manter simples
    from rorschach import RORSCHACH_CARDS

    return {
        "card_number": card_number,
        "description": RORSCHACH_CARDS.get(card_number, ""),
        "hint": "Observe a imagem e descreva o que você vê. Não há respostas certas ou erradas."
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
