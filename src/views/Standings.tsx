import { useState, useEffect } from 'react';
import { Trophy, Search, BarChart3, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { footballApi } from '@/services/api';
import type { League, Standing } from '@/types/football';

export default function Standings() {
  const [leagues, setLeagues] = useState<League[]>([]);
  const [selectedLeague, setSelectedLeague] = useState<string>('');
  const [selectedSeason, setSelectedSeason] = useState<string>(new Date().getFullYear().toString());
  const [standings, setStandings] = useState<Standing | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Popular league IDs
  const popularLeagueIds = [39, 140, 78, 135, 61, 88, 94, 144];

  useEffect(() => {
    const fetchLeagues = async () => {
      if (!footballApi.hasApiKey()) return;
      
      try {
        const response = await footballApi.getLeagues();
        const allLeagues = response.response || [];
        // Filter popular leagues first, then add others
        const popular = allLeagues.filter(l => popularLeagueIds.includes(l.league.id));
        const others = allLeagues.filter(l => !popularLeagueIds.includes(l.league.id));
        setLeagues([...popular, ...others]);
      } catch (err) {
        console.error('Error fetching leagues:', err);
      }
    };

    fetchLeagues();
  }, []);

  useEffect(() => {
    const fetchStandings = async () => {
      if (!selectedLeague || !footballApi.hasApiKey()) return;
      
      setLoading(true);
      try {
        const response = await footballApi.getStandings(
          parseInt(selectedLeague), 
          parseInt(selectedSeason)
        );
        if (response.response && response.response.length > 0) {
          setStandings(response.response[0]);
        } else {
          setStandings(null);
        }
      } catch (err) {
        console.error('Error fetching standings:', err);
        setStandings(null);
      } finally {
        setLoading(false);
      }
    };

    fetchStandings();
  }, [selectedLeague, selectedSeason]);

  const getSeasons = () => {
    const currentYear = new Date().getFullYear();
    const seasons = [];
    for (let i = 0; i < 10; i++) {
      seasons.push((currentYear - i).toString());
    }
    return seasons;
  };

  const filteredStandings = () => {
    if (!standings || !standings.league.standings[0]) return [];
    if (!searchQuery) return standings.league.standings[0];
    
    return standings.league.standings[0].filter(team => 
      team.team.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  };

  const getPositionChange = (status: string) => {
    switch (status) {
      case 'up':
        return <TrendingUp className="w-4 h-4 text-emerald-400" />;
      case 'down':
        return <TrendingDown className="w-4 h-4 text-red-400" />;
      default:
        return <Minus className="w-4 h-4 text-slate-500" />;
    }
  };

  const getFormResult = (result: string) => {
    switch (result) {
      case 'W':
        return 'bg-emerald-500';
      case 'D':
        return 'bg-amber-500';
      case 'L':
        return 'bg-red-500';
      default:
        return 'bg-slate-600';
    }
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Clasificación</h2>
          <p className="text-slate-400">Tablas de posiciones de las principales ligas</p>
        </div>
      </div>

      {/* Filters */}
      <Card className="bg-slate-900 border-slate-800">
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <Select value={selectedLeague} onValueChange={setSelectedLeague}>
              <SelectTrigger className="flex-1 bg-slate-800 border-slate-700 text-white">
                <Trophy className="w-4 h-4 mr-2 text-slate-500" />
                <SelectValue placeholder="Seleccionar liga" />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-700 max-h-80">
                {leagues.map(league => (
                  <SelectItem key={league.league.id} value={league.league.id.toString()}>
                    <div className="flex items-center gap-2">
                      <img 
                        src={league.league.logo} 
                        alt={league.league.name}
                        className="w-5 h-5 object-contain"
                      />
                      {league.league.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedSeason} onValueChange={setSelectedSeason}>
              <SelectTrigger className="w-40 bg-slate-800 border-slate-700 text-white">
                <SelectValue placeholder="Temporada" />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-700">
                {getSeasons().map(season => (
                  <SelectItem key={season} value={season}>
                    {season}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="relative flex-1 lg:max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <Input
                placeholder="Buscar equipo..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-slate-800 border-slate-700 text-white"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Standings Table */}
      {loading ? (
        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-0">
            <div className="space-y-0">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => (
                <Skeleton key={i} className="h-14 w-full rounded-none" />
              ))}
            </div>
          </CardContent>
        </Card>
      ) : standings && standings.league.standings[0] ? (
        <Card className="bg-slate-900 border-slate-800 overflow-hidden">
          <CardHeader className="pb-0">
            <div className="flex items-center gap-4">
              <img 
                src={standings.league.logo} 
                alt={standings.league.name}
                className="w-12 h-12 object-contain"
              />
              <div>
                <CardTitle className="text-lg">{standings.league.name}</CardTitle>
                <p className="text-sm text-slate-400">{standings.league.country} • {standings.league.season}</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0 pt-4">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-800/50 text-left">
                    <th className="px-4 py-3 text-xs font-medium text-slate-400 w-12">Pos</th>
                    <th className="px-4 py-3 text-xs font-medium text-slate-400">Equipo</th>
                    <th className="px-4 py-3 text-xs font-medium text-slate-400 text-center w-12">PJ</th>
                    <th className="px-4 py-3 text-xs font-medium text-slate-400 text-center w-12">G</th>
                    <th className="px-4 py-3 text-xs font-medium text-slate-400 text-center w-12">E</th>
                    <th className="px-4 py-3 text-xs font-medium text-slate-400 text-center w-12">P</th>
                    <th className="px-4 py-3 text-xs font-medium text-slate-400 text-center w-12">GF</th>
                    <th className="px-4 py-3 text-xs font-medium text-slate-400 text-center w-12">GC</th>
                    <th className="px-4 py-3 text-xs font-medium text-slate-400 text-center w-12">DG</th>
                    <th className="px-4 py-3 text-xs font-medium text-slate-400 text-center w-14">Pts</th>
                    <th className="px-4 py-3 text-xs font-medium text-slate-400">Forma</th>
                    <th className="px-4 py-3 text-xs font-medium text-slate-400 w-10"></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStandings().map((team, index) => (
                    <tr 
                      key={team.team.id} 
                      className={`border-t border-slate-800 hover:bg-slate-800/50 transition-colors ${
                        index === 0 ? 'bg-amber-500/5' :
                        index === 1 ? 'bg-slate-400/5' :
                        index === 2 ? 'bg-amber-700/5' :
                        index >= standings.league.standings[0].length - 3 ? 'bg-red-500/5' : ''
                      }`}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <span className={`inline-flex items-center justify-center w-6 h-6 rounded text-sm font-bold ${
                            index === 0 ? 'bg-amber-500 text-white' :
                            index === 1 ? 'bg-slate-300 text-slate-900' :
                            index === 2 ? 'bg-amber-700 text-white' :
                            index < 4 ? 'bg-emerald-500/20 text-emerald-400' :
                            index >= standings.league.standings[0].length - 3 ? 'bg-red-500/20 text-red-400' :
                            'text-slate-400'
                          }`}>
                            {team.rank}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img 
                            src={team.team.logo} 
                            alt={team.team.name}
                            className="w-8 h-8 object-contain"
                          />
                          <div>
                            <span className="text-sm text-white font-medium block">{team.team.name}</span>
                            {team.description && (
                              <span className="text-xs text-slate-500">{team.description}</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center text-sm text-slate-300">{team.all.played}</td>
                      <td className="px-4 py-3 text-center text-sm text-emerald-400 font-medium">{team.all.win}</td>
                      <td className="px-4 py-3 text-center text-sm text-amber-400 font-medium">{team.all.draw}</td>
                      <td className="px-4 py-3 text-center text-sm text-red-400 font-medium">{team.all.lose}</td>
                      <td className="px-4 py-3 text-center text-sm text-slate-300">{team.all.goals.for}</td>
                      <td className="px-4 py-3 text-center text-sm text-slate-300">{team.all.goals.against}</td>
                      <td className="px-4 py-3 text-center text-sm font-medium">
                        <span className={team.goalsDiff > 0 ? 'text-emerald-400' : team.goalsDiff < 0 ? 'text-red-400' : 'text-slate-400'}>
                          {team.goalsDiff > 0 ? '+' : ''}{team.goalsDiff}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="text-base font-bold text-white">{team.points}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-0.5">
                          {team.form?.split('').slice(-5).map((result, i) => (
                            <div 
                              key={i}
                              className={`w-5 h-5 rounded text-xs flex items-center justify-center font-bold text-white ${getFormResult(result)}`}
                            >
                              {result}
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {getPositionChange(team.status)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      ) : selectedLeague ? (
        <div className="text-center py-20">
          <BarChart3 className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-white mb-2">No hay clasificación disponible</h3>
          <p className="text-slate-400">Intenta con otra temporada</p>
        </div>
      ) : (
        <div className="text-center py-20">
          <Trophy className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-white mb-2">Selecciona una liga</h3>
          <p className="text-slate-400">Elige una liga para ver su clasificación</p>
        </div>
      )}
    </div>
  );
}
