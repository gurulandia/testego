from sqlalchemy.orm import Session
from database import SessionLocal
from models import LeilaoSite, Leilao
from scraper import scrape_all_sites
from datetime import datetime
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def sync_leiloes_from_sites():
    """
    Sincroniza leilões de todos os sites ativos
    """
    db = SessionLocal()
    try:
        # Buscar todos os sites ativos
        sites = db.query(LeilaoSite).filter(LeilaoSite.ativo == True).all()
        
        if not sites:
            logger.info("Nenhum site ativo encontrado")
            return
        
        # Converter para formato esperado pelo scraper
        sites_config = []
        for site in sites:
            sites_config.append({
                'id': site.id,
                'nome': site.nome,
                'url': site.url,
                'ativo': site.ativo
            })
        
        # Executar raspagem
        logger.info(f"Iniciando raspagem de {len(sites_config)} sites")
        leiloes_data = scrape_all_sites(sites_config)
        
        # Salvar leilões no banco de dados
        novos_leiloes = 0
        for leilao_data in leiloes_data:
            # Verificar se o leilão já existe (baseado no título e site)
            existing_leilao = db.query(Leilao).filter(
                Leilao.titulo == leilao_data['titulo'],
                Leilao.site_id == leilao_data['site_id']
            ).first()
            
            if not existing_leilao:
                # Criar novo leilão
                novo_leilao = Leilao(**leilao_data)
                db.add(novo_leilao)
                novos_leiloes += 1
            else:
                # Atualizar leilão existente se necessário
                for key, value in leilao_data.items():
                    if key != 'site_id':  # Não atualizar site_id
                        setattr(existing_leilao, key, value)
                existing_leilao.updated_at = datetime.utcnow()
        
        db.commit()
        logger.info(f"Sincronização concluída. {novos_leiloes} novos leilões adicionados")
        
    except Exception as e:
        logger.error(f"Erro durante sincronização: {str(e)}")
        db.rollback()
    finally:
        db.close()

def populate_sample_data():
    """
    Popula o banco com dados de exemplo para demonstração
    """
    db = SessionLocal()
    try:
        # Verificar se já existem sites
        existing_sites = db.query(LeilaoSite).count()
        if existing_sites > 0:
            logger.info("Sites já existem no banco de dados")
            return
        
        # Criar sites de exemplo
        sample_sites = [
            {
                'nome': 'Superbid',
                'url': 'https://www.superbid.net/',
                'descricao': 'Plataforma de leilões online com foco em veículos e equipamentos'
            },
            {
                'nome': 'Mega Leilões',
                'url': 'https://www.megaleiloes.com.br/',
                'descricao': 'Leilões de imóveis e veículos'
            },
            {
                'nome': 'Sold Leilões',
                'url': 'https://www.sold.com.br/',
                'descricao': 'Leilões judiciais e extrajudiciais'
            }
        ]
        
        for site_data in sample_sites:
            site = LeilaoSite(**site_data)
            db.add(site)
        
        db.commit()
        logger.info(f"Criados {len(sample_sites)} sites de exemplo")
        
        # Executar sincronização inicial
        sync_leiloes_from_sites()
        
    except Exception as e:
        logger.error(f"Erro ao popular dados de exemplo: {str(e)}")
        db.rollback()
    finally:
        db.close()

