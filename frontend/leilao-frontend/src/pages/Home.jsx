import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Search, Shield, Zap, TrendingUp, Gavel, Users } from 'lucide-react'

const Home = () => {
  const { isAuthenticated } = useAuth()

  const features = [
    {
      icon: <Search className="h-8 w-8 text-primary" />,
      title: "Busca Avançada",
      description: "Encontre leilões por localização, categoria, preço e muito mais com nossa busca inteligente."
    },
    {
      icon: <Shield className="h-8 w-8 text-primary" />,
      title: "Dados Confiáveis",
      description: "Informações atualizadas em tempo real de fontes oficiais e verificadas."
    },
    {
      icon: <Zap className="h-8 w-8 text-primary" />,
      title: "Alertas Personalizados",
      description: "Receba notificações sobre leilões que correspondem aos seus critérios de interesse."
    },
    {
      icon: <TrendingUp className="h-8 w-8 text-primary" />,
      title: "Análise de Mercado",
      description: "Visualize tendências e estatísticas do mercado de leilões em todo o Brasil."
    }
  ]

  const stats = [
    { number: "10,000+", label: "Leilões Monitorados" },
    { number: "50+", label: "Sites Integrados" },
    { number: "1,000+", label: "Usuários Ativos" },
    { number: "27", label: "Estados Cobertos" }
  ]

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="text-center space-y-6">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Encontre os Melhores Leilões do Brasil
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Plataforma completa para descobrir, monitorar e participar de leilões judiciais, 
            empresariais e online em todo o território nacional.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          {isAuthenticated ? (
            <>
              <Link to="/search">
                <Button size="lg" className="w-full sm:w-auto">
                  <Search className="h-5 w-5 mr-2" />
                  Buscar Leilões
                </Button>
              </Link>
              <Link to="/dashboard">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  Ir para Dashboard
                </Button>
              </Link>
            </>
          ) : (
            <>
              <Link to="/register">
                <Button size="lg" className="w-full sm:w-auto">
                  <Users className="h-5 w-5 mr-2" />
                  Começar Agora
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  Fazer Login
                </Button>
              </Link>
            </>
          )}
        </div>
      </section>

      {/* Stats Section */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-8">
        {stats.map((stat, index) => (
          <div key={index} className="text-center space-y-2">
            <div className="text-3xl md:text-4xl font-bold text-primary">
              {stat.number}
            </div>
            <div className="text-sm text-muted-foreground">
              {stat.label}
            </div>
          </div>
        ))}
      </section>

      {/* Features Section */}
      <section className="space-y-8">
        <div className="text-center space-y-4">
          <h2 className="text-3xl font-bold">Por que escolher o LeilãoWeb?</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Nossa plataforma oferece as ferramentas mais avançadas para você encontrar 
            as melhores oportunidades em leilões.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="text-center">
              <CardHeader>
                <div className="mx-auto mb-4">
                  {feature.icon}
                </div>
                <CardTitle className="text-lg">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary/5 rounded-lg p-8 text-center space-y-4">
        <Gavel className="h-16 w-16 text-primary mx-auto" />
        <h2 className="text-2xl font-bold">Pronto para começar?</h2>
        <p className="text-muted-foreground max-w-md mx-auto">
          Junte-se a milhares de usuários que já descobriram as melhores oportunidades em leilões.
        </p>
        {!isAuthenticated && (
          <Link to="/register">
            <Button size="lg">
              Criar Conta Gratuita
            </Button>
          </Link>
        )}
      </section>
    </div>
  )
}

export default Home

