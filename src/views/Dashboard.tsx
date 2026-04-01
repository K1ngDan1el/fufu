import { useEffect, useState } from 'react';
import { 
  Trophy, 
  Calendar, 
  TrendingUp, 
  Activity
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { footballApi } from '@/services/api';
import type { Fixture, League } from '@/types/football';

interface DashboardStats {
  liveMatches: number;
  totalLeagues: number;
  totalTeams: number;
  todayMatches: number;
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    liveMatches: 0,
    totalLeagues: 0,
    totalTeams: 0,
    todayMatches: 0,
  });
  const [loading, setLoading] = useState(true);
  const [liveFixtures, setLiveFixtures] = useState<Fixture[]>([]);
  const [todayFixtures, setTodayFixtures] = useState<Fixture[]>([]);
  const [popularLeagues, setPopularLeagues] = useState<League[]>([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!footballApi.hasApiKey()) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        
        // Fetch live matches
        const liveResponse = await footballApi.getFixtures({ live: 'all' });
        const live = liveResponse.response || [];
        setLiveFixtures(live.slice(0, 5));

        // Fetch today's matches
        const today = new Date().toISOString().split('T')[0];
        const todayResponse = await footballApi.getFixtures({ date: today });
        const todayMatches = todayResponse.response || [];
        setTodayFixtures(todayMatches.slice(0, 5));
        
        // Fetch popular leagues
        const leaguesResponse = await footballApi.getLeagues();
        const allLeagues = leaguesResponse.response || [];
        const popular = allLeagues
          .filter(l => [39, 140, 78, 135, 61].includes(l.league.id))
          .slice(0, 5);
        setPopularLeagues(popular);

        setStats({
          liveMatches: live.length,
          totalLeagues: allLeagues.length,
          totalTeams: 0,
          todayMatches: todayMatches.length,
        });
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 60000);
    return () => clearInterval(interval);
  }, []);

  const formatMatchTime = (fixture: Fixture) => {
    if (fixture.fixture.status.short === 'LIVE' || fixture.fixture.status.short === '1H' || fixture.fixture.status.short === '2H') {
      return `${fixture.fixture.status.elapsed}'`;
    }
    return new Date(fixture.fixture.date).toLocaleTimeString('es-ES', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'LIVE':
      case '1H':
      case '2H':
        return 'bg-emerald-500 text-white';
      case 'FT':
        return 'bg-slate-700 text-slate-300';
      case 'NS':
        return 'bg-blue-500/20 text-blue-400';
      default:
        return 'bg-slate-700 text-slate-300';
    }
  };

  if (!footballApi.hasApiKey()) {
    return (
      <div className="p-6 lg:p-8">
        <div className="max-w-4xl mx-auto text-center py-20">
          <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
            <Activity className="w-10 h-10 text-slate-500" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-3">Bienvenido a Football Stats Pro</h2>
          <p className="text-slate-400 mb-6 max-w-md mx-auto">
            Configura tu API key de API-Football para comenzar a explorar estadísticas, 
            clasificaciones y partidos en tiempo real.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Partidos en Vivo</p>
                <div className="text-2xl font-bold text-white mt-1">
                  {loading ? <Skeleton className="h-8 w-12" /> : stats.liveMatches}
                </div>
              </div>
              <div className="w-10 h-10 bg-emerald-500/10 rounded-lg flex items-center justify-center">
                <Activity className="w-5 h-5 text-emerald-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Partidos Hoy</p>
                <div className="text-2xl font-bold text-white mt-1">
                  {loading ? <Skeleton className="h-8 w-12" /> : stats.todayMatches}
                </div>
              </div>
              <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
                <Calendar className="w-5 h-5 text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Ligas Disponibles</p>
                <div className="text-2xl font-bold text-white mt-1">
                  {loading ? <Skeleton className="h-8 w-12" /> : stats.totalLeagues}
                </div>
              </div>
              <div className="w-10 h-10 bg-amber-500/10 rounded-lg flex items-center justify-center">
                <Trophy className="w-5 h-5 text-amber-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Temporada</p>
                <p className="text-2xl font-bold text-white mt-1">
                  {new Date().getFullYear()}
                </p>
              </div>
              <div className="w-10 h-10 bg-purple-500/10 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-purple-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Live Matches */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                <Activity className="w-5 h-5 text-emerald-400" />
                En Vivo
              </CardTitle>
              <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-400">
                {liveFixtures.length} partidos
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : liveFixtures.length > 0 ? (
              <div className="space-y-3">
                {liveFixtures.map((fixture) => (
                  <div
                    key={fixture.fixture.id}
                    className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-lg hover:bg-slate-800 transition-colors"
                  >
                    <Badge className={`${getStatusColor(fixture.fixture.status.short)} text-xs`}>
                      {fixture.fixture.status.short === 'LIVE' ? 'LIVE' : formatMatchTime(fixture)}
                    </Badge>
                    <div className="flex-1 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2 flex-1">
                        <img 
                          src={fixture.teams.home.logo} 
                          alt={fixture.teams.home.name}
                          className="w-6 h-6 object-contain"
                        />
                        <span className="text-sm text-white truncate">{fixture.teams.home.name}</span>
                      </div>
                      <div className="text-lg font-bold text-white">
                        {fixture.goals.home ?? '-'} : {fixture.goals.away ?? '-'}
                      </div>
                      <div className="flex items-center gap-2 flex-1 justify-end">
                        <span className="text-sm text-white truncate">{fixture.teams.away.name}</span>
                        <img 
                          src={fixture.teams.away.logo} 
                          alt={fixture.teams.away.name}
                          className="w-6 h-6 object-contain"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-500">
                No hay partidos en vivo
              </div>
            )}
          </CardContent>
        </Card>

        {/* Today's Matches */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-400" />
                Partidos de Hoy
              </CardTitle>
              <Badge variant="secondary" className="bg-blue-500/10 text-blue-400">
                {todayFixtures.length} partidos
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : todayFixtures.length > 0 ? (
              <div className="space-y-3">
                {todayFixtures.map((fixture) => (
                  <div
                    key={fixture.fixture.id}
                    className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-lg hover:bg-slate-800 transition-colors"
                  >
                    <span className="text-xs text-slate-400 w-12">
                      {formatMatchTime(fixture)}
                    </span>
                    <div className="flex-1 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2 flex-1">
                        <img 
                          src={fixture.teams.home.logo} 
                          alt={fixture.teams.home.name}
                          className="w-6 h-6 object-contain"
                        />
                        <span className="text-sm text-white truncate">{fixture.teams.home.name}</span>
                      </div>
                      <div className="text-sm font-medium text-slate-400">
                        vs
                      </div>
                      <div className="flex items-center gap-2 flex-1 justify-end">
                        <span className="text-sm text-white truncate">{fixture.teams.away.name}</span>
                        <img 
                          src={fixture.teams.away.logo} 
                          alt={fixture.teams.away.name}
                          className="w-6 h-6 object-contain"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-500">
                No hay partidos programados para hoy
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Popular Leagues */}
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" />
              Ligas Populares
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              {[1, 2, 3, 4, 5].map(i => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              {popularLeagues.map((league) => (
                <div 
                  key={league.league.id}
                  className="p-4 bg-slate-800/50 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer group"
                >
                  <div className="flex flex-col items-center text-center">
                    <img 
                      src={league.league.logo} 
                      alt={league.league.name}
                      className="w-12 h-12 object-contain mb-3 group-hover:scale-110 transition-transform"
                    />
                    <p className="text-sm font-medium text-white truncate w-full">
                      {league.league.name}
                    </p>
                    <p className="text-xs text-slate-400">
                      {league.country.name}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
