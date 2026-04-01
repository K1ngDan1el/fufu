import type { 
  ApiResponse, 
  Team, 
  League, 
  Standing, 
  Fixture, 
  TeamStatistics,
  Player,
  TopScorer
} from '@/types/football';

const BASE_URL = 'https://v3.football.api-sports.io';

class FootballApiService {
  private apiKey: string = '';

  setApiKey(key: string) {
    this.apiKey = key;
    if (typeof window !== 'undefined') {
      localStorage.setItem('api-football-key', key);
    }
  }

  getApiKey(): string {
    if (!this.apiKey && typeof window !== 'undefined') {
      this.apiKey = localStorage.getItem('api-football-key') || '';
    }
    return this.apiKey;
  }

  hasApiKey(): boolean {
    return !!this.getApiKey();
  }

  private async fetch<T>(endpoint: string, params?: Record<string, string | number | undefined>): Promise<ApiResponse<T>> {
    const key = this.getApiKey();
    if (!key) {
      throw new Error('API key not set');
    }

    const url = new URL(`${BASE_URL}${endpoint}`);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          url.searchParams.append(key, String(value));
        }
      });
    }

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        'x-apisports-key': key,
      },
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    return response.json();
  }

  // Teams
  async getTeams(params?: { 
    id?: number; 
    name?: string; 
    league?: number; 
    season?: number;
    country?: string;
    search?: string;
  }): Promise<ApiResponse<Team[]>> {
    return this.fetch<Team[]>('/teams', params);
  }

  async getTeamStatistics(league: number, season: number, team: number): Promise<ApiResponse<TeamStatistics>> {
    return this.fetch<TeamStatistics>('/teams/statistics', { league, season, team });
  }

  async getTeamSeasons(team: number): Promise<ApiResponse<number[]>> {
    return this.fetch<number[]>('/teams/seasons', { team });
  }

  // Leagues
  async getLeagues(params?: {
    id?: number;
    name?: string;
    country?: string;
    season?: number;
    search?: string;
  }): Promise<ApiResponse<League[]>> {
    return this.fetch<League[]>('/leagues', params);
  }

  async getSeasons(): Promise<ApiResponse<number[]>> {
    return this.fetch<number[]>('/leagues/seasons');
  }

  // Standings
  async getStandings(league: number, season: number, team?: number): Promise<ApiResponse<Standing[]>> {
    return this.fetch<Standing[]>('/standings', { league, season, team });
  }

  // Fixtures
  async getFixtures(params?: {
    id?: number;
    ids?: string;
    live?: string;
    date?: string;
    league?: number;
    season?: number;
    team?: number;
    last?: number;
    next?: number;
    from?: string;
    to?: string;
    round?: string;
    status?: string;
    venue?: number;
    timezone?: string;
  }): Promise<ApiResponse<Fixture[]>> {
    return this.fetch<Fixture[]>('/fixtures', params);
  }

  async getFixtureRounds(league: number, season: number, current?: boolean): Promise<ApiResponse<string[]>> {
    return this.fetch<string[]>('/fixtures/rounds', { league, season, current: current ? 'true' : undefined });
  }

  async getHeadToHead(h2h: string): Promise<ApiResponse<Fixture[]>> {
    return this.fetch<Fixture[]>('/fixtures/headtohead', { h2h });
  }

  async getFixtureStatistics(fixture: number, team?: number): Promise<ApiResponse<any[]>> {
    return this.fetch<any[]>('/fixtures/statistics', { fixture, team });
  }

  async getFixtureEvents(fixture: number, team?: number, type?: string): Promise<ApiResponse<any[]>> {
    return this.fetch<any[]>('/fixtures/events', { fixture, team, type });
  }

  async getFixtureLineups(fixture: number, team?: number): Promise<ApiResponse<any[]>> {
    return this.fetch<any[]>('/fixtures/lineups', { fixture, team });
  }

  // Players
  async getPlayers(params: {
    id?: number;
    team?: number;
    league?: number;
    season?: number;
    search?: string;
    page?: number;
  }): Promise<ApiResponse<Player[]>> {
    return this.fetch<Player[]>('/players', params);
  }

  async getPlayerSeasons(player: number): Promise<ApiResponse<number[]>> {
    return this.fetch<number[]>('/players/seasons', { player });
  }

  async getTopScorers(league: number, season: number): Promise<ApiResponse<TopScorer[]>> {
    return this.fetch<TopScorer[]>('/players/topscorers', { league, season });
  }

  async getTopAssists(league: number, season: number): Promise<ApiResponse<TopScorer[]>> {
    return this.fetch<TopScorer[]>('/players/topassists', { league, season });
  }

  async getTopYellowCards(league: number, season: number): Promise<ApiResponse<TopScorer[]>> {
    return this.fetch<TopScorer[]>('/players/topyellowcards', { league, season });
  }

  async getTopRedCards(league: number, season: number): Promise<ApiResponse<TopScorer[]>> {
    return this.fetch<TopScorer[]>('/players/topredcards', { league, season });
  }

  // Status
  async getStatus(): Promise<ApiResponse<any>> {
    return this.fetch<any>('/status');
  }

  // Countries
  async getCountries(search?: string): Promise<ApiResponse<any[]>> {
    return this.fetch<any[]>('/countries', search ? { search } : undefined);
  }

  // Timezone
  async getTimezones(): Promise<ApiResponse<string[]>> {
    return this.fetch<string[]>('/timezone');
  }
}

export const footballApi = new FootballApiService();
export default footballApi;
