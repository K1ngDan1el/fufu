import { useState, useEffect } from 'react';
import { TrendingUp, BarChart3, PieChart, Activity, Shield, Target, Calendar, Trophy } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { footballApi } from '@/services/api';
import type { Team, TeamStatistics, League } from '@/types/football';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart as RePieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

export default function Statistics() {
  const [selectedLeague, setSelectedLeague] = useState('');
  const [selectedTeam, setSelectedTeam] = useState('');
  const [selectedSeason, setSelectedSeason] = useState(new Date().getFullYear().toString());
  const [leagues, setLeagues] = useState<League[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [teamStats, setTeamStats] = useState<TeamStatistics | null>(null);
  const [loading, setLoading] = useState(false);

  const popularLeagueIds = [39, 140, 78, 135, 61];

  useEffect(() => {
    const fetchLeagues = async () => {
      if (!footballApi.hasApiKey()) return;
      try {
        const response = await footballApi.getLeagues();
        const allLeagues = response.response || [];
        const popular = allLeagues.filter(l => popularLeagueIds.includes(l.league.id));
        setLeagues(popular);
        if (popular.length > 0) {
          setSelectedLeague(popular[0].league.id.toString());
        }
      } catch (err) {
        console.error('Error fetching leagues:', err);
      }
    };
    fetchLeagues();
  }, []);

  useEffect(() => {
    const fetchTeams = async () => {
      if (!selectedLeague || !footballApi.hasApiKey()) return;
      try {
        const response = await footballApi.getTeams({ 
          league: parseInt(selectedLeague), 
          season: parseInt(selectedSeason) 
        });
        setTeams(response.response || []);
        setSelectedTeam('');
      } catch (err) {
        console.error('Error fetching teams:', err);
        setTeams([]);
      }
    };
    fetchTeams();
  }, [selectedLeague, selectedSeason]);

  useEffect(() => {
    const fetchTeamStats = async () => {
      if (!selectedTeam || !selectedLeague || !footballApi.hasApiKey()) {
        setTeamStats(null);
        return;
      }
      setLoading(true);
      try {
        const response = await footballApi.getTeamStatistics(
          parseInt(selectedLeague),
          parseInt(selectedSeason),
          parseInt(selectedTeam)
        );
        setTeamStats(response.response);
      } catch (err) {
        console.error('Error fetching team stats:', err);
        setTeamStats(null);
      } finally {
        setLoading(false);
      }
    };
    fetchTeamStats();
  }, [selectedTeam, selectedLeague, selectedSeason]);

  const getSeasons = () => {
    const currentYear = new Date().getFullYear();
    const seasons = [];
    for (let i = 0; i < 10; i++) {
      seasons.push((currentYear - i).toString());
    }
    return seasons;
  };

  const getResultsData = () => {
    if (!teamStats) return [];
    return [
      { name: 'Victorias', value: teamStats.fixtures.wins.total, color: '#10b981' },
      { name: 'Empates', value: teamStats.fixtures.draws.total, color: '#f59e0b' },
      { name: 'Derrotas', value: teamStats.fixtures.loses.total, color: '#ef4444' },
    ];
  };

  const getGoalsData = () => {
    if (!teamStats) return [];
    return [
      { name: 'Local', for: teamStats.goals.for.total.home, against: teamStats.goals.against.total.home },
      { name: 'Visitante', for: teamStats.goals.for.total.away, against: teamStats.goals.against.total.away },
    ];
  };

  const getMinutesData = () => {
    if (!teamStats || !teamStats.goals.for.minute) return [];
    const minutes = teamStats.goals.for.minute;
    return [
      { name: '0-15', goals: minutes['0-15']?.total || 0 },
      { name: '16-30', goals: minutes['16-30']?.total || 0 },
      { name: '31-45', goals: minutes['31-45']?.total || 0 },
      { name: '46-60', goals: minutes['46-60']?.total || 0 },
      { name: '61-75', goals: minutes['61-75']?.total || 0 },
      { name: '76-90', goals: minutes['76-90']?.total || 0 },
    ];
  };

  const getCardsData = () => {
    if (!teamStats || !teamStats.cards.yellow) return [];
    const yellowCards = teamStats.cards.yellow;
    return [
      { name: '0-15', cards: yellowCards['0-15']?.total || 0 },
      { name: '16-30', cards: yellowCards['16-30']?.total || 0 },
      { name: '31-45', cards: yellowCards['31-45']?.total || 0 },
      { name: '46-60', cards: yellowCards['46-60']?.total || 0 },
      { name: '61-75', cards: yellowCards['61-75']?.total || 0 },
      { name: '76-90', cards: yellowCards['76-90']?.total || 0 },
    ];
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Estadísticas</h2>
          <p className="text-slate-400">Análisis detallado de equipos</p>
        </div>
      </div>

      <Card className="bg-slate-900 border-slate-800">
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <Select value={selectedLeague} onValueChange={setSelectedLeague}>
              <SelectTrigger className="flex-1 bg-slate-800 border-slate-700 text-white">
                <Trophy className="w-4 h-4 mr-2 text-slate-500" />
                <SelectValue placeholder="Seleccionar liga" />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-700">
                {leagues.map(league => (
                  <SelectItem key={league.league.id} value={league.league.id.toString()}>
                    {league.league.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedSeason} onValueChange={setSelectedSeason}>
              <SelectTrigger className="w-40 bg-slate-800 border-slate-700 text-white">
                <Calendar className="w-4 h-4 mr-2 text-slate-500" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-700">
                {getSeasons().map(season => (
                  <SelectItem key={season} value={season}>{season}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedTeam} onValueChange={setSelectedTeam}>
              <SelectTrigger className="flex-1 bg-slate-800 border-slate-700 text-white">
                <Shield className="w-4 h-4 mr-2 text-slate-500" />
                <SelectValue placeholder="Seleccionar equipo" />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-700 max-h-60">
                {teams.map(team => (
                  <SelectItem key={team.team.id} value={team.team.id.toString()}>
                    <div className="flex items-center gap-2">
                      <img src={team.team.logo} alt={team.team.name} className="w-5 h-5 object-contain" />
                      {team.team.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-32 w-full" />
          <div className="grid lg:grid-cols-2 gap-4">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      ) : teamStats ? (
        <div className="space-y-6">
          <Card className="bg-slate-900 border-slate-800">
            <CardContent className="p-6">
              <div className="flex items-center gap-6">
                <img src={teamStats.team.logo} alt={teamStats.team.name} className="w-20 h-20 object-contain" />
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-white">{teamStats.team.name}</h3>
                  <p className="text-slate-400">{teamStats.league.name} • {teamStats.league.season}</p>
                  <div className="flex gap-2 mt-2">
                    <Badge className="bg-emerald-500/10 text-emerald-400">{teamStats.fixtures.played.total} Partidos</Badge>
                    <Badge className="bg-blue-500/10 text-blue-400">Forma: {teamStats.form?.slice(-5)}</Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="p-4 text-center">
                <p className="text-3xl font-bold text-emerald-400">{teamStats.fixtures.wins.total}</p>
                <p className="text-sm text-slate-400">Victorias</p>
              </CardContent>
            </Card>
            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="p-4 text-center">
                <p className="text-3xl font-bold text-amber-400">{teamStats.fixtures.draws.total}</p>
                <p className="text-sm text-slate-400">Empates</p>
              </CardContent>
            </Card>
            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="p-4 text-center">
                <p className="text-3xl font-bold text-red-400">{teamStats.fixtures.loses.total}</p>
                <p className="text-sm text-slate-400">Derrotas</p>
              </CardContent>
            </Card>
            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="p-4 text-center">
                <p className="text-3xl font-bold text-white">{teamStats.fixtures.played.total}</p>
                <p className="text-sm text-slate-400">Jugados</p>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="results" className="space-y-4">
            <TabsList className="bg-slate-800">
              <TabsTrigger value="results" className="data-[state=active]:bg-emerald-600">
                <PieChart className="w-4 h-4 mr-2" />Resultados
              </TabsTrigger>
              <TabsTrigger value="goals" className="data-[state=active]:bg-emerald-600">
                <BarChart3 className="w-4 h-4 mr-2" />Goles
              </TabsTrigger>
              <TabsTrigger value="timing" className="data-[state=active]:bg-emerald-600">
                <Activity className="w-4 h-4 mr-2" />Por Minuto
              </TabsTrigger>
              <TabsTrigger value="cards" className="data-[state=active]:bg-emerald-600">
                <Target className="w-4 h-4 mr-2" />Tarjetas
              </TabsTrigger>
            </TabsList>

            <TabsContent value="results">
              <Card className="bg-slate-900 border-slate-800">
                <CardHeader><CardTitle className="text-lg text-white">Distribución de Resultados</CardTitle></CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <RePieChart>
                        <Pie data={getResultsData()} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                          {getResultsData().map((entry, index) => (<Cell key={`cell-${index}`} fill={entry.color} />))}
                        </Pie>
                        <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }} itemStyle={{ color: '#fff' }} />
                        <Legend />
                      </RePieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="goals">
              <Card className="bg-slate-900 border-slate-800">
                <CardHeader><CardTitle className="text-lg text-white">Goles Local vs Visitante</CardTitle></CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={getGoalsData()}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis dataKey="name" stroke="#94a3b8" />
                        <YAxis stroke="#94a3b8" />
                        <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }} itemStyle={{ color: '#fff' }} />
                        <Legend />
                        <Bar dataKey="for" name="A Favor" fill="#10b981" />
                        <Bar dataKey="against" name="En Contra" fill="#ef4444" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="timing">
              <Card className="bg-slate-900 border-slate-800">
                <CardHeader><CardTitle className="text-lg text-white">Goles por Minuto</CardTitle></CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={getMinutesData()}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis dataKey="name" stroke="#94a3b8" />
                        <YAxis stroke="#94a3b8" />
                        <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }} itemStyle={{ color: '#fff' }} />
                        <Bar dataKey="goals" name="Goles" fill="#10b981" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="cards">
              <Card className="bg-slate-900 border-slate-800">
                <CardHeader><CardTitle className="text-lg text-white">Tarjetas Amarillas por Minuto</CardTitle></CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={getCardsData()}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis dataKey="name" stroke="#94a3b8" />
                        <YAxis stroke="#94a3b8" />
                        <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }} itemStyle={{ color: '#fff' }} />
                        <Bar dataKey="cards" name="Tarjetas" fill="#f59e0b" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          <div className="grid lg:grid-cols-3 gap-4">
            <Card className="bg-slate-900 border-slate-800">
              <CardHeader><CardTitle className="text-lg text-white">Portería</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center"><span className="text-slate-400">Porterías a cero</span><span className="text-emerald-400 font-bold">{teamStats.clean_sheet.total}</span></div>
                <div className="flex justify-between items-center"><span className="text-slate-400">Partidos sin marcar</span><span className="text-red-400 font-bold">{teamStats.failed_to_score.total}</span></div>
              </CardContent>
            </Card>
            <Card className="bg-slate-900 border-slate-800">
              <CardHeader><CardTitle className="text-lg text-white">Penaltis</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center"><span className="text-slate-400">Anotados</span><span className="text-emerald-400 font-bold">{teamStats.penalty.scored.total} ({teamStats.penalty.scored.percentage})</span></div>
                <div className="flex justify-between items-center"><span className="text-slate-400">Fallados</span><span className="text-red-400 font-bold">{teamStats.penalty.missed.total} ({teamStats.penalty.missed.percentage})</span></div>
              </CardContent>
            </Card>
            <Card className="bg-slate-900 border-slate-800">
              <CardHeader><CardTitle className="text-lg text-white">Rachas</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center"><span className="text-slate-400">Mayor racha victorias</span><span className="text-emerald-400 font-bold">{teamStats.biggest.streak.wins}</span></div>
                <div className="flex justify-between items-center"><span className="text-slate-400">Mayor racha derrotas</span><span className="text-red-400 font-bold">{teamStats.biggest.streak.loses}</span></div>
              </CardContent>
            </Card>
          </div>

          {teamStats.lineups && teamStats.lineups.length > 0 && (
            <Card className="bg-slate-900 border-slate-800">
              <CardHeader><CardTitle className="text-lg text-white">Alineaciones Más Usadas</CardTitle></CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-3">
                  {teamStats.lineups.slice(0, 5).map((lineup, i) => (
                    <div key={i} className="flex items-center gap-3 bg-slate-800 px-4 py-3 rounded-lg">
                      <div className="w-12 h-12 bg-emerald-500/10 rounded-lg flex items-center justify-center"><span className="text-emerald-400 font-bold">{lineup.formation}</span></div>
                      <div><p className="text-white font-medium">{lineup.formation}</p><p className="text-sm text-slate-400">{lineup.played} partidos</p></div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      ) : selectedTeam ? (
        <div className="text-center py-20">
          <BarChart3 className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-white mb-2">No hay estadísticas disponibles</h3>
          <p className="text-slate-400">Intenta con otra temporada</p>
        </div>
      ) : (
        <div className="text-center py-20">
          <TrendingUp className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-white mb-2">Selecciona un equipo</h3>
          <p className="text-slate-400">Elige un equipo para ver sus estadísticas detalladas</p>
        </div>
      )}
    </div>
  );
}
