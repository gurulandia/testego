from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional

# User schemas
class UserBase(BaseModel):
    email: str
    username: str

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int
    is_active: bool
    is_admin: bool
    created_at: datetime

    class Config:
        from_attributes = True

class UserLogin(BaseModel):
    email: str
    password: str

# Token schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# LeilaoSite schemas
class LeilaoSiteBase(BaseModel):
    nome: str
    url: str
    descricao: Optional[str] = None

class LeilaoSiteCreate(LeilaoSiteBase):
    pass

class LeilaoSiteUpdate(BaseModel):
    nome: Optional[str] = None
    url: Optional[str] = None
    descricao: Optional[str] = None
    ativo: Optional[bool] = None

class LeilaoSiteResponse(LeilaoSiteBase):
    id: int
    ativo: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# Leilao schemas
class LeilaoBase(BaseModel):
    titulo: str
    descricao: Optional[str] = None
    data_realizacao: Optional[datetime] = None
    cidade: Optional[str] = None
    estado: Optional[str] = None
    tipo: Optional[str] = None
    categoria: Optional[str] = None
    preco_inicial: Optional[str] = None
    site_origem: Optional[str] = None
    link_detalhes: Optional[str] = None

class LeilaoCreate(LeilaoBase):
    site_id: int

class LeilaoResponse(LeilaoBase):
    id: int
    site_id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

