import { useState, useEffect, useCallback } from 'react';
import { Search, Shield, MapPin, Calendar, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { footballApi } from '@/services/api';
import { useDebounce } from '@/hooks/useFootballApi';
import type { Team as TeamType, TeamStatistics, League } from '@/types/football';

export default function Teams() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('__all__');
  const [selectedLeague, setSelectedLeague] = useState('__all__');
  const [teams, setTeams] = useState<TeamType[]>([]);
  const [leagues, setLeagues] = useState<League[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<TeamType | null>(null);
  const [teamStats, setTeamStats] = useState<TeamStatistics | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const debouncedSearch = useDebounce(searchQuery, 500);

  // Fetch leagues for filter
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

  // Search teams
  const searchTeams = useCallback(async () => {
    if (!footballApi.hasApiKey()) return;
    
    setLoading(true);
    try {
      const params: any = {};
      if (debouncedSearch.length >= 3) {
        params.search = debouncedSearch;
      }
      if (selectedCountry && selectedCountry !== '__all__') {
        params.country = selectedCountry;
      }
      if (selectedLeague && selectedLeague !== '__all__') {
        params.league = parseInt(selectedLeague);
        params.season = new Date().getFullYear();
      }

      const response = await footballApi.getTeams(params);
      setTeams(response.response || []);
    } catch (err) {
      console.error('Error searching teams:', err);
      setTeams([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, selectedCountry, selectedLeague]);

  useEffect(() => {
    searchTeams();
  }, [searchTeams]);

  const handleTeamClick = async (team: TeamType) => {
    setSelectedTeam(team);
    setDialogOpen(true);
    setStatsLoading(true);

    try {
      const currentSeason = new Date().getFullYear();
      const leagueId = (selectedLeague && selectedLeague !== '__all__') ? parseInt(selectedLeague) : 39;
      
      const statsResponse = await footballApi.getTeamStatistics(leagueId, currentSeason, team.team.id);
      setTeamStats(statsResponse.response);
    } catch (err) {
      console.error('Error fetching team stats:', err);
      setTeamStats(null);
    } finally {
      setStatsLoading(false);
    }
  };

  const countries = ['England', 'Spain', 'Germany', 'Italy', 'France', 'Brazil', 'Argentina', 'Portugal'];

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Equipos</h2>
          <p className="text-slate-400">Explora y busca equipos de todo el mundo</p>
        </div>
      </div>

      {/* Filters */}
      <Card className="bg-slate-900 border-slate-800">
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <Input
                placeholder="Buscar equipos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-slate-800 border-slate-700 text-white"
              />
            </div>
            <div className="flex gap-3">
              <Select value={selectedCountry} onValueChange={setSelectedCountry}>
                <SelectTrigger className="w-40 bg-slate-800 border-slate-700 text-white">
                  <SelectValue placeholder="País" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="__all__">Todos</SelectItem>
                  {countries.map(country => (
                    <SelectItem key={country} value={country}>{country}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedLeague} onValueChange={setSelectedLeague}>
                <SelectTrigger className="w-48 bg-slate-800 border-slate-700 text-white">
                  <SelectValue placeholder="Liga" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700 max-h-60">
                  <SelectItem value="__all__">Todas</SelectItem>
                  {leagues.map(league => (
                    <SelectItem key={league.league.id} value={league.league.id.toString()}>
                      {league.league.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Teams Grid */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => (
            <Skeleton key={i} className="h-40 w-full" />
          ))}
        </div>
      ) : teams.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {teams.map((team) => (
            <Card 
              key={team.team.id}
              className="bg-slate-900 border-slate-800 hover:border-emerald-500/50 transition-all cursor-pointer group"
              onClick={() => handleTeamClick(team)}
            >
              <CardContent className="p-4">
                <div className="flex flex-col items-center text-center">
                  <div className="w-20 h-20 mb-4 relative">
                    <img 
                      src={team.team.logo} 
                      alt={team.team.name}
                      className="w-full h-full object-contain group-hover:scale-110 transition-transform"
                    />
                  </div>
                  <h3 className="font-semibold text-white text-sm mb-1 line-clamp-2">
                    {team.team.name}
                  </h3>
                  <div className="flex items-center gap-1 text-xs text-slate-400">
                    <MapPin className="w-3 h-3" />
                    {team.team.country}
                  </div>
                  {team.team.founded && (
                    <Badge variant="secondary" className="mt-2 bg-slate-800 text-slate-400">
                      Desde {team.team.founded}
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <Shield className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-white mb-2">No se encontraron equipos</h3>
          <p className="text-slate-400">Intenta con otra búsqueda o filtros</p>
        </div>
      )}

      {/* Team Details Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-3xl bg-slate-900 border-slate-800 text-white max-h-[90vh] overflow-hidden">
          {selectedTeam && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-4">
                  <img 
                    src={selectedTeam.team.logo} 
                    alt={selectedTeam.team.name}
                    className="w-16 h-16 object-contain"
                  />
                  <div>
                    <DialogTitle className="text-xl">{selectedTeam.team.name}</DialogTitle>
                    <p className="text-slate-400 flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      {selectedTeam.team.country}
                      {selectedTeam.team.founded && (
                        <>
                          <span className="mx-2">•</span>
                          <Calendar className="w-4 h-4" />
                          Fundado en {selectedTeam.team.founded}
                        </>
                      )}
                    </p>
                  </div>
                </div>
              </DialogHeader>

              <ScrollArea className="max-h-[60vh]">
                {statsLoading ? (
                  <div className="space-y-4 py-4">
                    <Skeleton className="h-32 w-full" />
                    <Skeleton className="h-48 w-full" />
                  </div>
                ) : teamStats ? (
                  <div className="space-y-6 py-4">
                    {/* Form */}
                    <div>
                      <h4 className="text-sm font-medium text-slate-400 mb-2">Forma Actual</h4>
                      <div className="flex gap-1">
                        {teamStats.form?.split('').map((result, i) => (
                          <div 
                            key={i}
                            className={`w-8 h-8 rounded flex items-center justify-center text-sm font-bold ${
                              result === 'W' ? 'bg-emerald-500 text-white' :
                              result === 'D' ? 'bg-amber-500 text-white' :
                              'bg-red-500 text-white'
                            }`}
                          >
                            {result}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                      <Card className="bg-slate-800 border-slate-700">
                        <CardContent className="p-3 text-center">
                          <p className="text-2xl font-bold text-white">{teamStats.fixtures?.played?.total || 0}</p>
                          <p className="text-xs text-slate-400">Partidos Jugados</p>
                        </CardContent>
                      </Card>
                      <Card className="bg-slate-800 border-slate-700">
                        <CardContent className="p-3 text-center">
                          <p className="text-2xl font-bold text-emerald-400">{teamStats.fixtures?.wins?.total || 0}</p>
                          <p className="text-xs text-slate-400">Victorias</p>
                        </CardContent>
                      </Card>
                      <Card className="bg-slate-800 border-slate-700">
                        <CardContent className="p-3 text-center">
                          <p className="text-2xl font-bold text-amber-400">{teamStats.fixtures?.draws?.total || 0}</p>
                          <p className="text-xs text-slate-400">Empates</p>
                        </CardContent>
                      </Card>
                      <Card className="bg-slate-800 border-slate-700">
                        <CardContent className="p-3 text-center">
                          <p className="text-2xl font-bold text-red-400">{teamStats.fixtures?.loses?.total || 0}</p>
                          <p className="text-xs text-slate-400">Derrotas</p>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Goals */}
                    <div className="grid lg:grid-cols-2 gap-4">
                      <Card className="bg-slate-800 border-slate-700">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm text-emerald-400">Goles a Favor</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="flex justify-between items-center">
                            <div className="text-center">
                              <p className="text-xl font-bold text-white">{teamStats.goals?.for?.total?.total || 0}</p>
                              <p className="text-xs text-slate-400">Total</p>
                            </div>
                            <div className="text-center">
                              <p className="text-xl font-bold text-white">{teamStats.goals?.for?.total?.home || 0}</p>
                              <p className="text-xs text-slate-400">Local</p>
                            </div>
                            <div className="text-center">
                              <p className="text-xl font-bold text-white">{teamStats.goals?.for?.total?.away || 0}</p>
                              <p className="text-xs text-slate-400">Visitante</p>
                            </div>
                            <div className="text-center">
                              <p className="text-xl font-bold text-white">{teamStats.goals?.for?.average?.total || '0.0'}</p>
                              <p className="text-xs text-slate-400">Promedio</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="bg-slate-800 border-slate-700">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm text-red-400">Goles en Contra</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="flex justify-between items-center">
                            <div className="text-center">
                              <p className="text-xl font-bold text-white">{teamStats.goals?.against?.total?.total || 0}</p>
                              <p className="text-xs text-slate-400">Total</p>
                            </div>
                            <div className="text-center">
                              <p className="text-xl font-bold text-white">{teamStats.goals?.against?.total?.home || 0}</p>
                              <p className="text-xs text-slate-400">Local</p>
                            </div>
                            <div className="text-center">
                              <p className="text-xl font-bold text-white">{teamStats.goals?.against?.total?.away || 0}</p>
                              <p className="text-xs text-slate-400">Visitante</p>
                            </div>
                            <div className="text-center">
                              <p className="text-xl font-bold text-white">{teamStats.goals?.against?.average?.total || '0.0'}</p>
                              <p className="text-xs text-slate-400">Promedio</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Clean Sheets & Failed to Score */}
                    <div className="grid grid-cols-2 gap-4">
                      <Card className="bg-slate-800 border-slate-700">
                        <CardContent className="p-4 flex items-center justify-between">
                          <div>
                            <p className="text-2xl font-bold text-white">{teamStats.clean_sheet?.total || 0}</p>
                            <p className="text-sm text-slate-400">Porterías a Cero</p>
                          </div>
                          <div className="w-12 h-12 bg-emerald-500/10 rounded-lg flex items-center justify-center">
                            <Shield className="w-6 h-6 text-emerald-400" />
                          </div>
                        </CardContent>
                      </Card>
                      <Card className="bg-slate-800 border-slate-700">
                        <CardContent className="p-4 flex items-center justify-between">
                          <div>
                            <p className="text-2xl font-bold text-white">{teamStats.failed_to_score?.total || 0}</p>
                            <p className="text-sm text-slate-400">Sin Marcar</p>
                          </div>
                          <div className="w-12 h-12 bg-red-500/10 rounded-lg flex items-center justify-center">
                            <TrendingUp className="w-6 h-6 text-red-400" />
                          </div>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Lineups */}
                    {teamStats.lineups && teamStats.lineups.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium text-slate-400 mb-2">Alineaciones Más Usadas</h4>
                        <div className="flex flex-wrap gap-2">
                          {teamStats.lineups.slice(0, 5).map((lineup, i) => (
                            <Badge key={i} variant="secondary" className="bg-slate-800 text-white px-3 py-1">
                              {lineup.formation} ({lineup.played})
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8 text-slate-500">
                    No hay estadísticas disponibles para este equipo
                  </div>
                )}
              </ScrollArea>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
