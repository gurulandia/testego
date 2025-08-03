import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { TrendingUp, MapPin, Gavel, Building, RefreshCw, Search } from 'lucide-react'
import { Link } from 'react-router-dom'

const Dashboard = () => {
  const { user, token } = useAuth()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const response = await fetch('http://localhost:8000/stats', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        setStats(data)
      }
    } catch (error) {
      console.error('Erro ao buscar estatísticas:', error)
    } finally {
      setLoading(false)
    }
  }

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8']

  if (loading) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Carregando dashboard...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Bem-vindo de volta, {user?.username}!
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/search">
            <Button>
              <Search className="h-4 w-4 mr-2" />
              Buscar Leilões
            </Button>
          </Link>
          {user?.is_admin && (
            <Button variant="outline" onClick={fetchStats}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Atualizar
            </Button>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Leilões</CardTitle>
            <Gavel className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.total_leiloes || 0}</div>
            <p className="text-xs text-muted-foreground">
              Leilões disponíveis na plataforma
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sites Ativos</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.total_sites || 0}</div>
            <p className="text-xs text-muted-foreground">
              Fontes de dados integradas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Estados Cobertos</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.por_estado?.length || 0}</div>
            <p className="text-xs text-muted-foreground">
              Cobertura nacional
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Categorias</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.por_categoria?.length || 0}</div>
            <p className="text-xs text-muted-foreground">
              Tipos de leilão disponíveis
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Leilões por Estado */}
        <Card>
          <CardHeader>
            <CardTitle>Leilões por Estado</CardTitle>
            <CardDescription>
              Distribuição geográfica dos leilões
            </CardDescription>
          </CardHeader>
          <CardContent>
            {stats?.por_estado?.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stats.por_estado.slice(0, 10)}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="estado" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                Nenhum dado disponível
              </div>
            )}
          </CardContent>
        </Card>

        {/* Leilões por Categoria */}
        <Card>
          <CardHeader>
            <CardTitle>Leilões por Categoria</CardTitle>
            <CardDescription>
              Distribuição por tipo de leilão
            </CardDescription>
          </CardHeader>
          <CardContent>
            {stats?.por_categoria?.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={stats.por_categoria}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ categoria, percent }) => `${categoria} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {stats.por_categoria.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                Nenhum dado disponível
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Ações Rápidas</CardTitle>
          <CardDescription>
            Acesse rapidamente as funcionalidades mais utilizadas
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link to="/search">
              <Button variant="outline" className="w-full h-20 flex flex-col gap-2">
                <Search className="h-6 w-6" />
                <span>Buscar Leilões</span>
              </Button>
            </Link>
            
            <Button variant="outline" className="w-full h-20 flex flex-col gap-2" disabled>
              <TrendingUp className="h-6 w-6" />
              <span>Meus Favoritos</span>
              <Badge variant="secondary" className="text-xs">Em breve</Badge>
            </Button>
            
            <Button variant="outline" className="w-full h-20 flex flex-col gap-2" disabled>
              <MapPin className="h-6 w-6" />
              <span>Alertas</span>
              <Badge variant="secondary" className="text-xs">Em breve</Badge>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default Dashboard

