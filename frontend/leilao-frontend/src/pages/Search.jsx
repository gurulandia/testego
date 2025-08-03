import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Search as SearchIcon, Filter, MapPin, Calendar, DollarSign, ExternalLink, Loader2 } from 'lucide-react'

const Search = () => {
  const { token } = useAuth()
  const [searchQuery, setSearchQuery] = useState('')
  const [filters, setFilters] = useState({
    cidade: '',
    estado: '',
    tipo: '',
    categoria: ''
  })
  const [leiloes, setLeiloes] = useState([])
  const [loading, setLoading] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)

  const estados = [
    'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 
    'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
  ]

  const tipos = ['judicial', 'empresarial', 'online', 'presencial']
  const categorias = ['imóveis', 'veículos', 'equipamentos', 'móveis', 'outros']

  useEffect(() => {
    // Buscar leilões iniciais
    handleSearch()
  }, [])

  const handleSearch = async () => {
    setLoading(true)
    setHasSearched(true)
    
    try {
      const params = new URLSearchParams()
      if (searchQuery) params.append('q', searchQuery)
      if (filters.cidade) params.append('cidade', filters.cidade)
      if (filters.estado) params.append('estado', filters.estado)
      if (filters.tipo) params.append('tipo', filters.tipo)
      if (filters.categoria) params.append('categoria', filters.categoria)
      
      const response = await fetch(`http://localhost:8000/leiloes?${params.toString()}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        setLeiloes(data)
      }
    } catch (error) {
      console.error('Erro ao buscar leilões:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }))
  }

  const clearFilters = () => {
    setSearchQuery('')
    setFilters({
      cidade: '',
      estado: '',
      tipo: '',
      categoria: ''
    })
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'Data não informada'
    return new Date(dateString).toLocaleDateString('pt-BR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getTipoColor = (tipo) => {
    const colors = {
      'judicial': 'bg-blue-100 text-blue-800',
      'empresarial': 'bg-green-100 text-green-800',
      'online': 'bg-purple-100 text-purple-800',
      'presencial': 'bg-orange-100 text-orange-800'
    }
    return colors[tipo] || 'bg-gray-100 text-gray-800'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Buscar Leilões</h1>
        <p className="text-muted-foreground">
          Encontre leilões que correspondem aos seus critérios de interesse
        </p>
      </div>

      {/* Search Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <SearchIcon className="h-5 w-5" />
            Filtros de Busca
          </CardTitle>
          <CardDescription>
            Use os filtros abaixo para refinar sua busca
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search Query */}
          <div className="space-y-2">
            <Label htmlFor="search">Buscar por título</Label>
            <Input
              id="search"
              placeholder="Digite palavras-chave..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Filters Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Estado</Label>
              <Select value={filters.estado} onValueChange={(value) => handleFilterChange('estado', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Todos os estados</SelectItem>
                  {estados.map(estado => (
                    <SelectItem key={estado} value={estado}>{estado}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Cidade</Label>
              <Input
                placeholder="Digite a cidade"
                value={filters.cidade}
                onChange={(e) => handleFilterChange('cidade', e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Tipo</Label>
              <Select value={filters.tipo} onValueChange={(value) => handleFilterChange('tipo', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Todos os tipos</SelectItem>
                  {tipos.map(tipo => (
                    <SelectItem key={tipo} value={tipo}>
                      {tipo.charAt(0).toUpperCase() + tipo.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Categoria</Label>
              <Select value={filters.categoria} onValueChange={(value) => handleFilterChange('categoria', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a categoria" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Todas as categorias</SelectItem>
                  {categorias.map(categoria => (
                    <SelectItem key={categoria} value={categoria}>
                      {categoria.charAt(0).toUpperCase() + categoria.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <Button onClick={handleSearch} disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Buscando...
                </>
              ) : (
                <>
                  <SearchIcon className="h-4 w-4 mr-2" />
                  Buscar
                </>
              )}
            </Button>
            <Button variant="outline" onClick={clearFilters}>
              <Filter className="h-4 w-4 mr-2" />
              Limpar Filtros
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">
            Resultados {hasSearched && `(${leiloes.length} encontrados)`}
          </h2>
        </div>

        {loading ? (
          <div className="text-center py-8">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Buscando leilões...</p>
          </div>
        ) : leiloes.length > 0 ? (
          <div className="grid gap-4">
            {leiloes.map((leilao) => (
              <Card key={leilao.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-start justify-between">
                        <h3 className="text-lg font-semibold line-clamp-2">
                          {leilao.titulo}
                        </h3>
                        <div className="flex gap-2 ml-4">
                          {leilao.tipo && (
                            <Badge className={getTipoColor(leilao.tipo)}>
                              {leilao.tipo}
                            </Badge>
                          )}
                          {leilao.categoria && (
                            <Badge variant="outline">
                              {leilao.categoria}
                            </Badge>
                          )}
                        </div>
                      </div>
                      
                      {leilao.descricao && (
                        <p className="text-muted-foreground line-clamp-2">
                          {leilao.descricao}
                        </p>
                      )}
                      
                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                        {(leilao.cidade || leilao.estado) && (
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            <span>
                              {[leilao.cidade, leilao.estado].filter(Boolean).join(', ')}
                            </span>
                          </div>
                        )}
                        
                        {leilao.data_realizacao && (
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            <span>{formatDate(leilao.data_realizacao)}</span>
                          </div>
                        )}
                        
                        {leilao.preco_inicial && (
                          <div className="flex items-center gap-1">
                            <DollarSign className="h-4 w-4" />
                            <span>{leilao.preco_inicial}</span>
                          </div>
                        )}
                      </div>
                      
                      {leilao.site_origem && (
                        <div className="text-sm text-muted-foreground">
                          Fonte: {leilao.site_origem}
                        </div>
                      )}
                    </div>
                    
                    <div className="flex flex-col gap-2">
                      {leilao.link_detalhes && (
                        <Button variant="outline" size="sm" asChild>
                          <a href={leilao.link_detalhes} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="h-4 w-4 mr-2" />
                            Ver Detalhes
                          </a>
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : hasSearched ? (
          <Card>
            <CardContent className="text-center py-8">
              <SearchIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Nenhum leilão encontrado</h3>
              <p className="text-muted-foreground">
                Tente ajustar seus filtros de busca ou usar palavras-chave diferentes.
              </p>
            </CardContent>
          </Card>
        ) : null}
      </div>
    </div>
  )
}

export default Search

