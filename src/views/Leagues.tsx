import { useState, useEffect } from 'react';
import { Search, Trophy, MapPin, Calendar } from 'lucide-react';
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
import { footballApi } from '@/services/api';
import { useDebounce } from '@/hooks/useFootballApi';
import type { League as LeagueType, Standing } from '@/types/football';

export default function Leagues() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('__all__');
  const [leagues, setLeagues] = useState<LeagueType[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedLeague, setSelectedLeague] = useState<LeagueType | null>(null);
  const [standings, setStandings] = useState<Standing | null>(null);
  const [standingsLoading, setStandingsLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedSeason, setSelectedSeason] = useState<number>(new Date().getFullYear());

  const debouncedSearch = useDebounce(searchQuery, 500);

  const countries = ['England', 'Spain', 'Germany', 'Italy', 'France', 'Brazil', 'Argentina', 'Portugal', 'Netherlands', 'Belgium'];

  useEffect(() => {
    const fetchLeagues = async () => {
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

        const response = await footballApi.getLeagues(params);
        setLeagues(response.response || []);
      } catch (err) {
        console.error('Error fetching leagues:', err);
        setLeagues([]);
      } finally {
        setLoading(false);
      }
    };

    fetchLeagues();
  }, [debouncedSearch, selectedCountry]);

  const handleLeagueClick = async (league: LeagueType) => {
    setSelectedLeague(league);
    setDialogOpen(true);
    setStandingsLoading(true);

    try {
      const season = league.seasons.find(s => s.current)?.year || selectedSeason;
      setSelectedSeason(season);
      
      const standingsResponse = await footballApi.getStandings(league.league.id, season);
      if (standingsResponse.response && standingsResponse.response.length > 0) {
        setStandings(standingsResponse.response[0]);
      } else {
        setStandings(null);
      }
    } catch (err) {
      console.error('Error fetching standings:', err);
      setStandings(null);
    } finally {
      setStandingsLoading(false);
    }
  };

  const handleSeasonChange = async (season: string) => {
    const year = parseInt(season);
    setSelectedSeason(year);
    
    if (selectedLeague) {
      setStandingsLoading(true);
      try {
        const standingsResponse = await footballApi.getStandings(selectedLeague.league.id, year);
        if (standingsResponse.response && standingsResponse.response.length > 0) {
          setStandings(standingsResponse.response[0]);
        } else {
          setStandings(null);
        }
      } catch (err) {
        console.error('Error fetching standings:', err);
        setStandings(null);
      } finally {
        setStandingsLoading(false);
      }
    }
  };

  const getLeagueTypeLabel = (type: string) => {
    return type === 'League' ? 'Liga' : type === 'Cup' ? 'Copa' : type;
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Ligas</h2>
          <p className="text-slate-400">Explora ligas y competiciones de todo el mundo</p>
        </div>
      </div>

      {/* Filters */}
      <Card className="bg-slate-900 border-slate-800">
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <Input
                placeholder="Buscar ligas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-slate-800 border-slate-700 text-white"
              />
            </div>
            <Select value={selectedCountry} onValueChange={setSelectedCountry}>
              <SelectTrigger className="w-48 bg-slate-800 border-slate-700 text-white">
                <SelectValue placeholder="Filtrar por país" />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-700">
                <SelectItem value="__all__">Todos los países</SelectItem>
                {countries.map(country => (
                  <SelectItem key={country} value={country}>{country}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Leagues Grid */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => (
            <Skeleton key={i} className="h-48 w-full" />
          ))}
        </div>
      ) : leagues.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {leagues.map((league) => (
            <Card 
              key={league.league.id}
              className="bg-slate-900 border-slate-800 hover:border-emerald-500/50 transition-all cursor-pointer group"
              onClick={() => handleLeagueClick(league)}
            >
              <CardContent className="p-4">
                <div className="flex flex-col items-center text-center">
                  <div className="w-20 h-20 mb-4 relative">
                    <img 
                      src={league.league.logo} 
                      alt={league.league.name}
                      className="w-full h-full object-contain group-hover:scale-110 transition-transform"
                    />
                  </div>
                  <h3 className="font-semibold text-white text-sm mb-1 line-clamp-2">
                    {league.league.name}
                  </h3>
                  <div className="flex items-center gap-1 text-xs text-slate-400 mb-2">
                    <MapPin className="w-3 h-3" />
                    {league.country.name}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="bg-slate-800 text-slate-400 text-xs">
                      {getLeagueTypeLabel(league.league.type)}
                    </Badge>
                    {league.seasons.some(s => s.current) && (
                      <Badge className="bg-emerald-500/10 text-emerald-400 text-xs">
                        Actual
                      </Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <Trophy className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-white mb-2">No se encontraron ligas</h3>
          <p className="text-slate-400">Intenta con otra búsqueda o filtros</p>
        </div>
      )}

      {/* League Details Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-4xl bg-slate-900 border-slate-800 text-white max-h-[90vh] overflow-hidden">
          {selectedLeague && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-4">
                  <img 
                    src={selectedLeague.league.logo} 
                    alt={selectedLeague.league.name}
                    className="w-16 h-16 object-contain"
                  />
                  <div className="flex-1">
                    <DialogTitle className="text-xl">{selectedLeague.league.name}</DialogTitle>
                    <p className="text-slate-400 flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      {selectedLeague.country.name}
                      <span className="mx-2">•</span>
                      <Trophy className="w-4 h-4" />
                      {getLeagueTypeLabel(selectedLeague.league.type)}
                    </p>
                  </div>
                  <Select value={selectedSeason.toString()} onValueChange={handleSeasonChange}>
                    <SelectTrigger className="w-32 bg-slate-800 border-slate-700 text-white">
                      <Calendar className="w-4 h-4 mr-2" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-800 border-slate-700">
                      {selectedLeague.seasons.slice(0, 10).map(season => (
                        <SelectItem key={season.year} value={season.year.toString()}>
                          {season.year}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </DialogHeader>

              <ScrollArea className="max-h-[60vh]">
                {standingsLoading ? (
                  <div className="space-y-3 py-4">
                    {[1, 2, 3, 4, 5].map(i => (
                      <Skeleton key={i} className="h-14 w-full" />
                    ))}
                  </div>
                ) : standings && standings.league.standings[0] ? (
                  <div className="py-4">
                    <div className="bg-slate-800 rounded-lg overflow-hidden">
                      <table className="w-full">
                        <thead>
                          <tr className="bg-slate-700/50 text-left">
                            <th className="px-4 py-3 text-xs font-medium text-slate-400">Pos</th>
                            <th className="px-4 py-3 text-xs font-medium text-slate-400">Equipo</th>
                            <th className="px-4 py-3 text-xs font-medium text-slate-400 text-center">PJ</th>
                            <th className="px-4 py-3 text-xs font-medium text-slate-400 text-center">G</th>
                            <th className="px-4 py-3 text-xs font-medium text-slate-400 text-center">E</th>
                            <th className="px-4 py-3 text-xs font-medium text-slate-400 text-center">P</th>
                            <th className="px-4 py-3 text-xs font-medium text-slate-400 text-center">GF</th>
                            <th className="px-4 py-3 text-xs font-medium text-slate-400 text-center">GC</th>
                            <th className="px-4 py-3 text-xs font-medium text-slate-400 text-center">DG</th>
                            <th className="px-4 py-3 text-xs font-medium text-slate-400 text-center">Pts</th>
                            <th className="px-4 py-3 text-xs font-medium text-slate-400">Forma</th>
                          </tr>
                        </thead>
                        <tbody>
                          {standings.league.standings[0].map((team, index) => (
                            <tr 
                              key={team.team.id} 
                              className={`border-t border-slate-700 hover:bg-slate-700/30 transition-colors ${
                                index < 4 ? 'bg-emerald-500/5' : 
                                index >= standings.league.standings[0].length - 3 ? 'bg-red-500/5' : ''
                              }`}
                            >
                              <td className="px-4 py-3">
                                <span className={`inline-flex items-center justify-center w-6 h-6 rounded text-sm font-bold ${
                                  index === 0 ? 'bg-amber-500 text-white' :
                                  index === 1 ? 'bg-slate-400 text-white' :
                                  index === 2 ? 'bg-amber-700 text-white' :
                                  'text-slate-400'
                                }`}>
                                  {team.rank}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-2">
                                  <img 
                                    src={team.team.logo} 
                                    alt={team.team.name}
                                    className="w-6 h-6 object-contain"
                                  />
                                  <span className="text-sm text-white font-medium">{team.team.name}</span>
                                </div>
                              </td>
                              <td className="px-4 py-3 text-center text-sm text-slate-300">{team.all.played}</td>
                              <td className="px-4 py-3 text-center text-sm text-emerald-400">{team.all.win}</td>
                              <td className="px-4 py-3 text-center text-sm text-amber-400">{team.all.draw}</td>
                              <td className="px-4 py-3 text-center text-sm text-red-400">{team.all.lose}</td>
                              <td className="px-4 py-3 text-center text-sm text-slate-300">{team.all.goals.for}</td>
                              <td className="px-4 py-3 text-center text-sm text-slate-300">{team.all.goals.against}</td>
                              <td className="px-4 py-3 text-center text-sm text-slate-300">{team.goalsDiff > 0 ? '+' : ''}{team.goalsDiff}</td>
                              <td className="px-4 py-3 text-center">
                                <span className="text-sm font-bold text-white">{team.points}</span>
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex gap-0.5">
                                  {team.form?.split('').slice(-5).map((result, i) => (
                                    <div 
                                      key={i}
                                      className={`w-5 h-5 rounded text-xs flex items-center justify-center font-bold ${
                                        result === 'W' ? 'bg-emerald-500 text-white' :
                                        result === 'D' ? 'bg-amber-500 text-white' :
                                        'bg-red-500 text-white'
                                      }`}
                                    >
                                      {result}
                                    </div>
                                  ))}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-slate-500">
                    No hay clasificación disponible para esta temporada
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
