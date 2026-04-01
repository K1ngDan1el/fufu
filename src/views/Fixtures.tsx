import { useState, useEffect } from 'react';
import { Calendar, Trophy, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { footballApi } from '@/services/api';
import type { Fixture, League } from '@/types/football';

export default function Fixtures() {
  const [activeTab, setActiveTab] = useState('live');
  const [fixtures, setFixtures] = useState<Fixture[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [leagues, setLeagues] = useState<League[]>([]);
  const [selectedLeague, setSelectedLeague] = useState('__all__');

  useEffect(() => {
    const fetchLeagues = async () => {
      if (!footballApi.hasApiKey()) return;
      try {
        const response = await footballApi.getLeagues();
        setLeagues(response.response?.slice(0, 20) || []);
      } catch (err) {
        console.error('Error fetching leagues:', err);
      }
    };
    fetchLeagues();
  }, []);

  useEffect(() => {
    const fetchFixtures = async () => {
      if (!footballApi.hasApiKey()) return;
      
      setLoading(true);
      try {
        let response;
        const params: any = {};
        
        if (selectedLeague && selectedLeague !== '__all__') {
          params.league = parseInt(selectedLeague);
          params.season = new Date().getFullYear();
        }

        switch (activeTab) {
          case 'live':
            response = await footballApi.getFixtures({ ...params, live: 'all' });
            break;
          case 'today':
            response = await footballApi.getFixtures({ ...params, date: new Date().toISOString().split('T')[0] });
            break;
          case 'upcoming':
            response = await footballApi.getFixtures({ ...params, next: 10 });
            break;
          case 'finished':
            response = await footballApi.getFixtures({ ...params, last: 10 });
            break;
          case 'date':
            response = await footballApi.getFixtures({ ...params, date: selectedDate });
            break;
          default:
            response = await footballApi.getFixtures({ live: 'all' });
        }
        
        setFixtures(response.response || []);
      } catch (err) {
        console.error('Error fetching fixtures:', err);
        setFixtures([]);
      } finally {
        setLoading(false);
      }
    };

    fetchFixtures();
    
    // Refresh live matches every minute
    let interval: ReturnType<typeof setInterval>;
    if (activeTab === 'live') {
      interval = setInterval(fetchFixtures, 60000);
    }
    return () => clearInterval(interval);
  }, [activeTab, selectedDate, selectedLeague]);

  const formatMatchTime = (fixture: Fixture) => {
    const status = fixture.fixture.status.short;
    if (status === 'LIVE' || status === '1H' || status === '2H' || status === 'ET') {
      return `${fixture.fixture.status.elapsed}'`;
    }
    if (status === 'HT') return 'Descanso';
    if (status === 'FT') return 'Finalizado';
    if (status === 'NS') {
      return new Date(fixture.fixture.date).toLocaleTimeString('es-ES', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    }
    return status;
  };

  const getStatusColor = (fixture: Fixture) => {
    const status = fixture.fixture.status.short;
    if (status === 'LIVE' || status === '1H' || status === '2H' || status === 'ET') {
      return 'bg-emerald-500 text-white animate-pulse';
    }
    if (status === 'HT') return 'bg-amber-500 text-white';
    if (status === 'FT') return 'bg-slate-700 text-slate-300';
    if (status === 'NS') return 'bg-blue-500/20 text-blue-400';
    return 'bg-slate-700 text-slate-300';
  };

  const getStatusText = (fixture: Fixture) => {
    const status = fixture.fixture.status.short;
    if (status === 'LIVE' || status === '1H' || status === '2H') return 'EN VIVO';
    if (status === 'HT') return 'DESCANSO';
    if (status === 'FT') return 'FINAL';
    if (status === 'NS') return 'PENDIENTE';
    return status;
  };

  const changeDate = (days: number) => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() + days);
    setSelectedDate(date.toISOString().split('T')[0]);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    if (date.toDateString() === today.toDateString()) return 'Hoy';
    if (date.toDateString() === tomorrow.toDateString()) return 'Mañana';
    
    return date.toLocaleDateString('es-ES', { 
      weekday: 'long', 
      day: 'numeric', 
      month: 'short' 
    });
  };

  const groupedFixtures = () => {
    const grouped: { [key: string]: Fixture[] } = {};
    fixtures.forEach(fixture => {
      const leagueName = fixture.league.name;
      if (!grouped[leagueName]) {
        grouped[leagueName] = [];
      }
      grouped[leagueName].push(fixture);
    });
    return grouped;
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Partidos</h2>
          <p className="text-slate-400">Resultados y calendario de partidos</p>
        </div>
      </div>

      {/* Filters */}
      <Card className="bg-slate-900 border-slate-800">
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1">
              <TabsList className="bg-slate-800 grid grid-cols-5">
                <TabsTrigger value="live" className="data-[state=active]:bg-emerald-600">
                  En Vivo
                </TabsTrigger>
                <TabsTrigger value="today" className="data-[state=active]:bg-emerald-600">
                  Hoy
                </TabsTrigger>
                <TabsTrigger value="upcoming" className="data-[state=active]:bg-emerald-600">
                  Próximos
                </TabsTrigger>
                <TabsTrigger value="finished" className="data-[state=active]:bg-emerald-600">
                  Terminados
                </TabsTrigger>
                <TabsTrigger value="date" className="data-[state=active]:bg-emerald-600">
                  Por Fecha
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <Select value={selectedLeague} onValueChange={setSelectedLeague}>
              <SelectTrigger className="w-48 bg-slate-800 border-slate-700 text-white">
                <Trophy className="w-4 h-4 mr-2 text-slate-500" />
                <SelectValue placeholder="Todas las ligas" />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-700">
                <SelectItem value="__all__">Todas las ligas</SelectItem>
                {leagues.map(league => (
                  <SelectItem key={league.league.id} value={league.league.id.toString()}>
                    {league.league.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {activeTab === 'date' && (
            <div className="flex items-center gap-4 mt-4 pt-4 border-t border-slate-800">
              <Button 
                variant="outline" 
                size="icon"
                onClick={() => changeDate(-1)}
                className="border-slate-700 text-slate-400"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <div className="flex-1 text-center">
                <span className="text-white font-medium">{formatDate(selectedDate)}</span>
                <span className="text-slate-400 ml-2">{selectedDate}</span>
              </div>
              <Button 
                variant="outline" 
                size="icon"
                onClick={() => changeDate(1)}
                className="border-slate-700 text-slate-400"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Fixtures List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map(i => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : fixtures.length > 0 ? (
        <div className="space-y-6">
          {Object.entries(groupedFixtures()).map(([leagueName, leagueFixtures]) => (
            <Card key={leagueName} className="bg-slate-900 border-slate-800">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <img 
                    src={leagueFixtures[0].league.logo} 
                    alt={leagueName}
                    className="w-8 h-8 object-contain"
                  />
                  <div>
                    <CardTitle className="text-base">{leagueName}</CardTitle>
                    <p className="text-xs text-slate-400">{leagueFixtures[0].league.country}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {leagueFixtures.map((fixture) => (
                  <div 
                    key={fixture.fixture.id}
                    className="flex items-center gap-4 p-3 bg-slate-800/50 rounded-lg hover:bg-slate-800 transition-colors"
                  >
                    {/* Status */}
                    <div className="w-20 text-center">
                      <Badge className={`${getStatusColor(fixture)} text-xs`}>
                        {getStatusText(fixture)}
                      </Badge>
                      <p className="text-xs text-slate-400 mt-1">
                        {formatMatchTime(fixture)}
                      </p>
                    </div>

                    {/* Teams */}
                    <div className="flex-1 flex items-center justify-center gap-6">
                      {/* Home Team */}
                      <div className="flex items-center gap-3 flex-1 justify-end">
                        <span className={`text-sm font-medium ${fixture.teams.home.winner ? 'text-emerald-400' : 'text-white'}`}>
                          {fixture.teams.home.name}
                        </span>
                        <img 
                          src={fixture.teams.home.logo} 
                          alt={fixture.teams.home.name}
                          className="w-8 h-8 object-contain"
                        />
                      </div>

                      {/* Score */}
                      <div className="text-center">
                        <span className="text-xl font-bold text-white">
                          {fixture.goals.home ?? '-'} : {fixture.goals.away ?? '-'}
                        </span>
                      </div>

                      {/* Away Team */}
                      <div className="flex items-center gap-3 flex-1">
                        <img 
                          src={fixture.teams.away.logo} 
                          alt={fixture.teams.away.name}
                          className="w-8 h-8 object-contain"
                        />
                        <span className={`text-sm font-medium ${fixture.teams.away.winner ? 'text-emerald-400' : 'text-white'}`}>
                          {fixture.teams.away.name}
                        </span>
                      </div>
                    </div>

                    {/* Round */}
                    <div className="w-24 text-right">
                      <p className="text-xs text-slate-400">{fixture.league.round || 'Jornada'}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <Calendar className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-white mb-2">No hay partidos</h3>
          <p className="text-slate-400">No se encontraron partidos para los filtros seleccionados</p>
        </div>
      )}
    </div>
  );
}
