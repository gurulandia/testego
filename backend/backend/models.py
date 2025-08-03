from sqlalchemy import Boolean, Column, Integer, String, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    username = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    is_active = Column(Boolean, default=True)
    is_admin = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class LeilaoSite(Base):
    __tablename__ = "leilao_sites"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String, index=True)
    url = Column(String)
    descricao = Column(Text)
    ativo = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class Leilao(Base):
    __tablename__ = "leiloes"

    id = Column(Integer, primary_key=True, index=True)
    titulo = Column(String, index=True)
    descricao = Column(Text)
    data_realizacao = Column(DateTime)
    cidade = Column(String)
    estado = Column(String)
    tipo = Column(String)  # judicial, empresarial, online, presencial
    categoria = Column(String)
    preco_inicial = Column(String)
    site_origem = Column(String)
    link_detalhes = Column(String)
    site_id = Column(Integer, ForeignKey("leilao_sites.id"))
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    site = relationship("LeilaoSite", back_populates="leiloes")

LeilaoSite.leiloes = relationship("Leilao", back_populates="site")

