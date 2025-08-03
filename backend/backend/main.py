from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import timedelta
from database import SessionLocal, engine, get_db
from models import User, LeilaoSite, Leilao, Base
from schemas import UserCreate, UserResponse, UserLogin, Token, LeilaoSiteCreate, LeilaoSiteResponse, LeilaoSiteUpdate, LeilaoResponse
from auth import (
    verify_password, 
    get_password_hash, 
    create_access_token, 
    get_current_active_user, 
    get_admin_user,
    ACCESS_TOKEN_EXPIRE_MINUTES
)
from tasks import sync_leiloes_from_sites, populate_sample_data

# Criar as tabelas
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Leilão Web App API", version="1.0.0")

# Configurar CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Em produção, especificar domínios específicos
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_event():
    """Executar tarefas de inicialização"""
    populate_sample_data()

@app.get("/")
async def read_root():
    return {"message": "Leilão Web App API - Backend funcionando!"}

# Endpoints de autenticação
@app.post("/register", response_model=UserResponse)
def register_user(user: UserCreate, db: Session = Depends(get_db)):
    # Verificar se o usuário já existe
    db_user = db.query(User).filter(User.email == user.email).first()
    if db_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )
    
    db_user = db.query(User).filter(User.username == user.username).first()
    if db_user:
        raise HTTPException(
            status_code=400,
            detail="Username already taken"
        )
    
    # Criar novo usuário
    hashed_password = get_password_hash(user.password)
    db_user = User(
        email=user.email,
        username=user.username,
        hashed_password=hashed_password
    )
    
    # Primeiro usuário será admin
    user_count = db.query(User).count()
    if user_count == 0:
        db_user.is_admin = True
    
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

@app.post("/login", response_model=Token)
def login_user(user_credentials: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == user_credentials.email).first()
    
    if not user or not verify_password(user_credentials.password, user.hashed_password):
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

@app.get("/me", response_model=UserResponse)
def read_users_me(current_user: User = Depends(get_current_active_user)):
    return current_user

# Endpoints para sites de leilão (apenas admin)
@app.post("/admin/sites", response_model=LeilaoSiteResponse)
def create_leilao_site(
    site: LeilaoSiteCreate, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_user)
):
    db_site = LeilaoSite(**site.dict())
    db.add(db_site)
    db.commit()
    db.refresh(db_site)
    return db_site

@app.get("/admin/sites", response_model=list[LeilaoSiteResponse])
def list_leilao_sites(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_user)
):
    sites = db.query(LeilaoSite).all()
    return sites

@app.get("/admin/sites/{site_id}", response_model=LeilaoSiteResponse)
def get_leilao_site(
    site_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_user)
):
    site = db.query(LeilaoSite).filter(LeilaoSite.id == site_id).first()
    if not site:
        raise HTTPException(status_code=404, detail="Site not found")
    return site

@app.put("/admin/sites/{site_id}", response_model=LeilaoSiteResponse)
def update_leilao_site(
    site_id: int,
    site_update: LeilaoSiteUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_user)
):
    site = db.query(LeilaoSite).filter(LeilaoSite.id == site_id).first()
    if not site:
        raise HTTPException(status_code=404, detail="Site not found")
    
    update_data = site_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(site, field, value)
    
    db.commit()
    db.refresh(site)
    return site

@app.delete("/admin/sites/{site_id}")
def delete_leilao_site(
    site_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_user)
):
    site = db.query(LeilaoSite).filter(LeilaoSite.id == site_id).first()
    if not site:
        raise HTTPException(status_code=404, detail="Site not found")
    
    db.delete(site)
    db.commit()
    return {"message": "Site deleted successfully"}

# Endpoint para sincronização manual (apenas admin)
@app.post("/admin/sync")
def manual_sync(
    current_user: User = Depends(get_admin_user)
):
    try:
        sync_leiloes_from_sites()
        return {"message": "Sincronização executada com sucesso"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro na sincronização: {str(e)}")

# Endpoint para busca de leilões (todos os usuários autenticados)
@app.get("/leiloes", response_model=list[LeilaoResponse])
def search_leiloes(
    q: str = "",
    cidade: str = "",
    estado: str = "",
    tipo: str = "",
    categoria: str = "",
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    query = db.query(Leilao)
    
    if q:
        query = query.filter(Leilao.titulo.contains(q))
    if cidade:
        query = query.filter(Leilao.cidade == cidade)
    if estado:
        query = query.filter(Leilao.estado == estado)
    if tipo:
        query = query.filter(Leilao.tipo == tipo)
    if categoria:
        query = query.filter(Leilao.categoria == categoria)
    
    leiloes = query.limit(limit).all()
    return leiloes

@app.get("/leiloes/{leilao_id}", response_model=LeilaoResponse)
def get_leilao(
    leilao_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    leilao = db.query(Leilao).filter(Leilao.id == leilao_id).first()
    if not leilao:
        raise HTTPException(status_code=404, detail="Leilão not found")
    return leilao

# Endpoints para estatísticas
@app.get("/stats")
def get_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    total_leiloes = db.query(Leilao).count()
    total_sites = db.query(LeilaoSite).filter(LeilaoSite.ativo == True).count()
    
    # Estatísticas por estado
    estados_stats = db.query(Leilao.estado, db.func.count(Leilao.id)).group_by(Leilao.estado).all()
    
    # Estatísticas por categoria
    categorias_stats = db.query(Leilao.categoria, db.func.count(Leilao.id)).group_by(Leilao.categoria).all()
    
    return {
        "total_leiloes": total_leiloes,
        "total_sites": total_sites,
        "por_estado": [{"estado": estado, "count": count} for estado, count in estados_stats],
        "por_categoria": [{"categoria": categoria, "count": count} for categoria, count in categorias_stats]
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

