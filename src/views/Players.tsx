import { useState, useEffect, useCallback } from 'react';
import { Search, Users, Trophy, Target, ArrowRight, Shield, Calendar } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { footballApi } from '@/services/api';
import { useDebounce } from '@/hooks/useFootballApi';
import type { Player, TopScorer, League } from '@/types/football';

export default function Players() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLeague, setSelectedLeague] = useState('');
  const [selectedSeason, setSelectedSeason] = useState(new Date().getFullYear().toString());
  const [players, setPlayers] = useState<Player[]>([]);
  const [leagues, setLeagues] = useState<League[]>([]);
  const [loading, setLoading] = useState(false);
  const [topScorers, setTopScorers] = useState<TopScorer[]>([]);
  const [topAssists, setTopAssists] = useState<TopScorer[]>([]);
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('search');

  const debouncedSearch = useDebounce(searchQuery, 500);

  // Popular league IDs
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

  // Search players
  const searchPlayers = useCallback(async () => {
    if (!footballApi.hasApiKey() || debouncedSearch.length < 3) {
      if (debouncedSearch.length === 0) setPlayers([]);
      return;
    }
    
    setLoading(true);
    try {
      const response = await footballApi.getPlayers({ search: debouncedSearch });
      setPlayers(response.response || []);
    } catch (err) {
      console.error('Error searching players:', err);
      setPlayers([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch]);

  useEffect(() => {
    searchPlayers();
  }, [searchPlayers]);

  // Fetch top scorers and assists
  useEffect(() => {
    const fetchTopPlayers = async () => {
      if (!footballApi.hasApiKey() || !selectedLeague) return;
      
      setLoading(true);
      try {
        const leagueId = parseInt(selectedLeague);
        const season = parseInt(selectedSeason);
        
        const [scorersResponse, assistsResponse] = await Promise.all([
          footballApi.getTopScorers(leagueId, season),
          footballApi.getTopAssists(leagueId, season)
        ]);
        
        setTopScorers(scorersResponse.response?.slice(0, 20) || []);
        setTopAssists(assistsResponse.response?.slice(0, 20) || []);
      } catch (err) {
        console.error('Error fetching top players:', err);
        setTopScorers([]);
        setTopAssists([]);
      } finally {
        setLoading(false);
      }
    };

    if (activeTab !== 'search') {
      fetchTopPlayers();
    }
  }, [selectedLeague, selectedSeason, activeTab]);

  const handlePlayerClick = async (player: Player) => {
    setSelectedPlayer(player);
    setDialogOpen(true);
  };

  const getSeasons = () => {
    const currentYear = new Date().getFullYear();
    const seasons = [];
    for (let i = 0; i < 10; i++) {
      seasons.push((currentYear - i).toString());
    }
    return seasons;
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Jugadores</h2>
          <p className="text-slate-400">Estadísticas y perfiles de jugadores</p>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-slate-800">
          <TabsTrigger value="search" className="data-[state=active]:bg-emerald-600">
            <Search className="w-4 h-4 mr-2" />
            Buscar
          </TabsTrigger>
          <TabsTrigger value="scorers" className="data-[state=active]:bg-emerald-600">
            <Target className="w-4 h-4 mr-2" />
            Goleadores
          </TabsTrigger>
          <TabsTrigger value="assists" className="data-[state=active]:bg-emerald-600">
            <ArrowRight className="w-4 h-4 mr-2" />
            Asistencias
          </TabsTrigger>
        </TabsList>

        {/* Search Tab */}
        <TabsContent value="search" className="space-y-6">
          <Card className="bg-slate-900 border-slate-800">
            <CardContent className="p-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <Input
                  placeholder="Buscar jugadores (mínimo 3 caracteres)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-slate-800 border-slate-700 text-white"
                />
              </div>
            </CardContent>
          </Card>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => (
                <Skeleton key={i} className="h-48 w-full" />
              ))}
            </div>
          ) : players.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {players.map((player) => (
                <Card 
                  key={player.player.id}
                  className="bg-slate-900 border-slate-800 hover:border-emerald-500/50 transition-all cursor-pointer group"
                  onClick={() => handlePlayerClick(player)}
                >
                  <CardContent className="p-4">
                    <div className="flex flex-col items-center text-center">
                      <div className="w-24 h-24 mb-4 rounded-full overflow-hidden bg-slate-800">
                        <img 
                          src={player.player.photo} 
                          alt={player.player.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                        />
                      </div>
                      <h3 className="font-semibold text-white text-sm mb-1">
                        {player.player.name}
                      </h3>
                      <p className="text-xs text-slate-400">
                        {player.statistics[0]?.team.name}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="secondary" className="bg-slate-800 text-slate-400 text-xs">
                          {player.statistics[0]?.games.position || 'N/A'}
                        </Badge>
                        {player.player.age && (
                          <Badge variant="secondary" className="bg-slate-800 text-slate-400 text-xs">
                            {player.player.age} años
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : searchQuery.length >= 3 ? (
            <div className="text-center py-20">
              <Users className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-white mb-2">No se encontraron jugadores</h3>
              <p className="text-slate-400">Intenta con otra búsqueda</p>
            </div>
          ) : (
            <div className="text-center py-20">
              <Search className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-white mb-2">Busca jugadores</h3>
              <p className="text-slate-400">Escribe al menos 3 caracteres para buscar</p>
            </div>
          )}
        </TabsContent>

        {/* Top Scorers Tab */}
        <TabsContent value="scorers" className="space-y-6">
          {/* Filters */}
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
              </div>
            </CardContent>
          </Card>

          {loading ? (
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map(i => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : topScorers.length > 0 ? (
            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-slate-800/50 text-left">
                        <th className="px-4 py-3 text-xs font-medium text-slate-400 w-12">Pos</th>
                        <th className="px-4 py-3 text-xs font-medium text-slate-400">Jugador</th>
                        <th className="px-4 py-3 text-xs font-medium text-slate-400">Equipo</th>
                        <th className="px-4 py-3 text-xs font-medium text-slate-400 text-center">PJ</th>
                        <th className="px-4 py-3 text-xs font-medium text-slate-400 text-center">Goles</th>
                        <th className="px-4 py-3 text-xs font-medium text-slate-400 text-center">Asist.</th>
                        <th className="px-4 py-3 text-xs font-medium text-slate-400 text-center">Tiros</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topScorers.map((scorer, index) => (
                        <tr 
                          key={scorer.player.id}
                          className="border-t border-slate-800 hover:bg-slate-800/50 transition-colors"
                        >
                          <td className="px-4 py-3">
                            <span className={`inline-flex items-center justify-center w-6 h-6 rounded text-sm font-bold ${
                              index === 0 ? 'bg-amber-500 text-white' :
                              index === 1 ? 'bg-slate-300 text-slate-900' :
                              index === 2 ? 'bg-amber-700 text-white' :
                              'text-slate-400'
                            }`}>
                              {index + 1}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <img 
                                src={scorer.player.photo} 
                                alt={scorer.player.name}
                                className="w-10 h-10 rounded-full object-cover"
                              />
                              <span className="text-sm text-white font-medium">{scorer.player.name}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <img 
                                src={scorer.statistics[0].team.logo} 
                                alt={scorer.statistics[0].team.name}
                                className="w-6 h-6 object-contain"
                              />
                              <span className="text-sm text-slate-300">{scorer.statistics[0].team.name}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-center text-sm text-slate-300">
                            {scorer.statistics[0].games.appearences || 0}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className="text-lg font-bold text-emerald-400">
                              {scorer.statistics[0].goals.total || 0}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-center text-sm text-slate-300">
                            {scorer.statistics[0].goals.assists || 0}
                          </td>
                          <td className="px-4 py-3 text-center text-sm text-slate-300">
                            {scorer.statistics[0].shots?.total || 0}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="text-center py-20">
              <Target className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-white mb-2">No hay datos disponibles</h3>
              <p className="text-slate-400">Intenta con otra temporada</p>
            </div>
          )}
        </TabsContent>

        {/* Top Assists Tab */}
        <TabsContent value="assists" className="space-y-6">
          {/* Filters */}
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
              </div>
            </CardContent>
          </Card>

          {loading ? (
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map(i => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : topAssists.length > 0 ? (
            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-slate-800/50 text-left">
                        <th className="px-4 py-3 text-xs font-medium text-slate-400 w-12">Pos</th>
                        <th className="px-4 py-3 text-xs font-medium text-slate-400">Jugador</th>
                        <th className="px-4 py-3 text-xs font-medium text-slate-400">Equipo</th>
                        <th className="px-4 py-3 text-xs font-medium text-slate-400 text-center">PJ</th>
                        <th className="px-4 py-3 text-xs font-medium text-slate-400 text-center">Asist.</th>
                        <th className="px-4 py-3 text-xs font-medium text-slate-400 text-center">Goles</th>
                        <th className="px-4 py-3 text-xs font-medium text-slate-400 text-center">Pases Clave</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topAssists.map((player, index) => (
                        <tr 
                          key={player.player.id}
                          className="border-t border-slate-800 hover:bg-slate-800/50 transition-colors"
                        >
                          <td className="px-4 py-3">
                            <span className={`inline-flex items-center justify-center w-6 h-6 rounded text-sm font-bold ${
                              index === 0 ? 'bg-amber-500 text-white' :
                              index === 1 ? 'bg-slate-300 text-slate-900' :
                              index === 2 ? 'bg-amber-700 text-white' :
                              'text-slate-400'
                            }`}>
                              {index + 1}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <img 
                                src={player.player.photo} 
                                alt={player.player.name}
                                className="w-10 h-10 rounded-full object-cover"
                              />
                              <span className="text-sm text-white font-medium">{player.player.name}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <img 
                                src={player.statistics[0].team.logo} 
                                alt={player.statistics[0].team.name}
                                className="w-6 h-6 object-contain"
                              />
                              <span className="text-sm text-slate-300">{player.statistics[0].team.name}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-center text-sm text-slate-300">
                            {player.statistics[0].games.appearences || 0}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className="text-lg font-bold text-blue-400">
                              {player.statistics[0].goals.assists || 0}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-center text-sm text-slate-300">
                            {player.statistics[0].goals.total || 0}
                          </td>
                          <td className="px-4 py-3 text-center text-sm text-slate-300">
                            {player.statistics[0].passes?.key || 0}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="text-center py-20">
              <ArrowRight className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-white mb-2">No hay datos disponibles</h3>
              <p className="text-slate-400">Intenta con otra temporada</p>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Player Details Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl bg-slate-900 border-slate-800 text-white max-h-[90vh] overflow-hidden">
          {selectedPlayer && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-4">
                  <img 
                    src={selectedPlayer.player.photo} 
                    alt={selectedPlayer.player.name}
                    className="w-20 h-20 rounded-full object-cover"
                  />
                  <div>
                    <DialogTitle className="text-xl">{selectedPlayer.player.name}</DialogTitle>
                    <p className="text-slate-400 flex items-center gap-2">
                      <Shield className="w-4 h-4" />
                      {selectedPlayer.statistics[0]?.team.name}
                      <span className="mx-2">•</span>
                      {selectedPlayer.statistics[0]?.games.position}
                    </p>
                  </div>
                </div>
              </DialogHeader>

              <ScrollArea className="max-h-[60vh]">
                <div className="space-y-6 py-4">
                  {/* Basic Info */}
                  <div className="grid grid-cols-3 gap-4">
                    <Card className="bg-slate-800 border-slate-700">
                      <CardContent className="p-3 text-center">
                        <p className="text-2xl font-bold text-white">{selectedPlayer.player.age || 'N/A'}</p>
                        <p className="text-xs text-slate-400">Edad</p>
                      </CardContent>
                    </Card>
                    <Card className="bg-slate-800 border-slate-700">
                      <CardContent className="p-3 text-center">
                        <p className="text-2xl font-bold text-white">{selectedPlayer.player.height || 'N/A'}</p>
                        <p className="text-xs text-slate-400">Altura</p>
                      </CardContent>
                    </Card>
                    <Card className="bg-slate-800 border-slate-700">
                      <CardContent className="p-3 text-center">
                        <p className="text-2xl font-bold text-white">{selectedPlayer.player.weight || 'N/A'}</p>
                        <p className="text-xs text-slate-400">Peso</p>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Season Stats */}
                  {selectedPlayer.statistics[0] && (
                    <div>
                      <h4 className="text-sm font-medium text-slate-400 mb-3">Estadísticas de la Temporada</h4>
                      <div className="grid grid-cols-4 gap-3">
                        <Card className="bg-slate-800 border-slate-700">
                          <CardContent className="p-3 text-center">
                            <p className="text-xl font-bold text-white">{selectedPlayer.statistics[0].games.appearences || 0}</p>
                            <p className="text-xs text-slate-400">Partidos</p>
                          </CardContent>
                        </Card>
                        <Card className="bg-slate-800 border-slate-700">
                          <CardContent className="p-3 text-center">
                            <p className="text-xl font-bold text-emerald-400">{selectedPlayer.statistics[0].goals.total || 0}</p>
                            <p className="text-xs text-slate-400">Goles</p>
                          </CardContent>
                        </Card>
                        <Card className="bg-slate-800 border-slate-700">
                          <CardContent className="p-3 text-center">
                            <p className="text-xl font-bold text-blue-400">{selectedPlayer.statistics[0].goals.assists || 0}</p>
                            <p className="text-xs text-slate-400">Asistencias</p>
                          </CardContent>
                        </Card>
                        <Card className="bg-slate-800 border-slate-700">
                          <CardContent className="p-3 text-center">
                            <p className="text-xl font-bold text-white">{selectedPlayer.statistics[0].games.rating || 'N/A'}</p>
                            <p className="text-xs text-slate-400">Rating</p>
                          </CardContent>
                        </Card>
                      </div>

                      {/* Additional Stats */}
                      <div className="grid grid-cols-2 gap-3 mt-3">
                        <Card className="bg-slate-800 border-slate-700">
                          <CardContent className="p-3">
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-slate-400">Tiros (a puerta)</span>
                              <span className="text-sm text-white">
                                {selectedPlayer.statistics[0].shots?.total || 0} ({selectedPlayer.statistics[0].shots?.on || 0})
                              </span>
                            </div>
                          </CardContent>
                        </Card>
                        <Card className="bg-slate-800 border-slate-700">
                          <CardContent className="p-3">
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-slate-400">Pases (precisión)</span>
                              <span className="text-sm text-white">
                                {selectedPlayer.statistics[0].passes?.total || 0} ({selectedPlayer.statistics[0].passes?.accuracy || '0%'})
                              </span>
                            </div>
                          </CardContent>
                        </Card>
                        <Card className="bg-slate-800 border-slate-700">
                          <CardContent className="p-3">
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-slate-400">Dribles (exitosos)</span>
                              <span className="text-sm text-white">
                                {selectedPlayer.statistics[0].dribbles?.attempts || 0} ({selectedPlayer.statistics[0].dribbles?.success || 0})
                              </span>
                            </div>
                          </CardContent>
                        </Card>
                        <Card className="bg-slate-800 border-slate-700">
                          <CardContent className="p-3">
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-slate-400">Tarjetas (A/R)</span>
                              <span className="text-sm text-white">
                                {selectedPlayer.statistics[0].cards?.yellow || 0} / {selectedPlayer.statistics[0].cards?.red || 0}
                              </span>
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
