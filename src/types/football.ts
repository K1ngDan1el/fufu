// Types for API-Football

export interface ApiResponse<T> {
  get: string;
  parameters: Record<string, string | number>;
  errors: string[];
  results: number;
  paging: {
    current: number;
    total: number;
  };
  response: T;
}

// Team Types
export interface Team {
  team: {
    id: number;
    name: string;
    code?: string;
    country: string;
    founded?: number;
    national: boolean;
    logo: string;
  };
  venue?: Venue;
}

export interface Venue {
  id: number;
  name: string;
  address?: string;
  city: string;
  capacity?: number;
  surface?: string;
  image?: string;
}

// League Types
export interface League {
  league: {
    id: number;
    name: string;
    type: string;
    logo: string;
  };
  country: {
    name: string;
    code?: string;
    flag?: string;
  };
  seasons: Season[];
}

export interface Season {
  year: number;
  start: string;
  end: string;
  current: boolean;
  coverage: {
    fixtures: {
      events: boolean;
      lineups: boolean;
      statistics_fixtures: boolean;
      statistics_players: boolean;
    };
    standings: boolean;
    players: boolean;
    top_scorers: boolean;
    top_assists: boolean;
    top_cards: boolean;
    injuries: boolean;
    predictions: boolean;
    odds: boolean;
  };
}

// Standings Types
export interface Standing {
  league: {
    id: number;
    name: string;
    country: string;
    logo: string;
    flag?: string;
    season: number;
    standings: StandingTeam[][];
  };
}

export interface StandingTeam {
  rank: number;
  team: {
    id: number;
    name: string;
    logo: string;
  };
  points: number;
  goalsDiff: number;
  group: string;
  form: string;
  status: string;
  description?: string;
  all: StandingStats;
  home: StandingStats;
  away: StandingStats;
  update: string;
}

export interface StandingStats {
  played: number;
  win: number;
  draw: number;
  lose: number;
  goals: {
    for: number;
    against: number;
  };
}

// Fixture Types
export interface Fixture {
  fixture: {
    id: number;
    referee?: string;
    timezone: string;
    date: string;
    timestamp: number;
    periods: {
      first?: number;
      second?: number;
    };
    venue: {
      id?: number;
      name?: string;
      city?: string;
    };
    status: {
      long: string;
      short: string;
      elapsed?: number;
    };
  };
  league: {
    id: number;
    name: string;
    country: string;
    logo: string;
    flag?: string;
    season: number;
    round?: string;
  };
  teams: {
    home: FixtureTeam;
    away: FixtureTeam;
  };
  goals: {
    home?: number;
    away?: number;
  };
  score: {
    halftime?: {
      home?: number;
      away?: number;
    };
    fulltime?: {
      home?: number;
      away?: number;
    };
    extratime?: {
      home?: number;
      away?: number;
    };
    penalty?: {
      home?: number;
      away?: number;
    };
  };
}

export interface FixtureTeam {
  id: number;
  name: string;
  logo: string;
  winner?: boolean;
}

// Team Statistics Types
export interface TeamStatistics {
  league: {
    id: number;
    name: string;
    country: string;
    logo: string;
    flag?: string;
    season: number;
  };
  team: {
    id: number;
    name: string;
    logo: string;
  };
  form: string;
  fixtures: {
    played: HomeAwayTotal;
    wins: HomeAwayTotal;
    draws: HomeAwayTotal;
    loses: HomeAwayTotal;
  };
  goals: {
    for: GoalStats;
    against: GoalStats;
  };
  biggest: {
    streak: {
      wins: number;
      draws: number;
      loses: number;
    };
    wins: {
      home?: string;
      away?: string;
    };
    loses: {
      home?: string;
      away?: string;
    };
    goals: {
      for: HomeAwayTotal;
      against: HomeAwayTotal;
    };
  };
  clean_sheet: HomeAwayTotal;
  failed_to_score: HomeAwayTotal;
  penalty: {
    scored: {
      total: number;
      percentage: string;
    };
    missed: {
      total: number;
      percentage: string;
    };
    total: number;
  };
  lineups: Lineup[];
  cards: {
    yellow: CardStats;
    red: CardStats;
  };
}

export interface HomeAwayTotal {
  home: number;
  away: number;
  total: number;
}

export interface GoalStats {
  total: HomeAwayTotal;
  average: {
    home: string;
    away: string;
    total: string;
  };
  minute?: MinuteGoals;
  under_over?: UnderOver;
}

export interface MinuteGoals {
  [key: string]: {
    total: number | null;
    percentage: string | null;
  };
}

export interface UnderOver {
  [key: string]: {
    over: number;
    under: number;
  };
}

export interface Lineup {
  formation: string;
  played: number;
}

export interface CardStats {
  [key: string]: {
    total: number | null;
    percentage: string | null;
  };
}

// Player Types
export interface Player {
  player: {
    id: number;
    name: string;
    firstname: string;
    lastname: string;
    age?: number;
    birth?: {
      date?: string;
      place?: string;
      country?: string;
    };
    nationality?: string;
    height?: string;
    weight?: string;
    injured: boolean;
    photo: string;
  };
  statistics: PlayerStatistics[];
}

export interface PlayerStatistics {
  team: {
    id: number;
    name: string;
    logo: string;
  };
  league: {
    id: number;
    name: string;
    country: string;
    logo: string;
    flag?: string;
    season: number;
  };
  games: {
    appearences?: number;
    lineups?: number;
    minutes?: number;
    number?: number;
    position?: string;
    rating?: string;
    captain: boolean;
  };
  substitutes: {
    in?: number;
    out?: number;
    bench?: number;
  };
  shots: {
    total?: number;
    on?: number;
  };
  goals: {
    total?: number;
    conceded?: number;
    assists?: number;
    saves?: number;
  };
  passes: {
    total?: number;
    key?: number;
    accuracy?: string;
  };
  tackles: {
    total?: number;
    blocks?: number;
    interceptions?: number;
  };
  duels: {
    total?: number;
    won?: number;
  };
  dribbles: {
    attempts?: number;
    success?: number;
    past?: number;
  };
  fouls: {
    drawn?: number;
    committed?: number;
  };
  cards: {
    yellow?: number;
    red?: number;
  };
  penalty: {
    won?: number;
    commited?: number;
    scored?: number;
    missed?: number;
    saved?: number;
  };
}

// Top Scorer Types
export interface TopScorer {
  player: {
    id: number;
    name: string;
    photo: string;
  };
  statistics: {
    team: {
      id: number;
      name: string;
      logo: string;
    };
    league: {
      id: number;
      name: string;
      country: string;
      logo: string;
      flag?: string;
      season: number;
    };
    games: {
      appearences: number;
      lineups?: number;
      minutes?: number;
      position?: string;
      rating?: string;
    };
    shots?: {
      total?: number;
      on?: number;
    };
    goals: {
      total: number;
      assists?: number;
      conceded?: number;
      saves?: number;
    };
    passes?: {
      total?: number;
      key?: number;
      accuracy?: string;
    };
    tackles?: {
      total?: number;
      blocks?: number;
      interceptions?: number;
    };
    duels?: {
      total?: number;
      won?: number;
    };
    dribbles?: {
      attempts?: number;
      success?: number;
      past?: number;
    };
    fouls?: {
      drawn?: number;
      committed?: number;
    };
    cards?: {
      yellow?: number;
      red?: number;
    };
    penalty?: {
      won?: number;
      commited?: number;
      scored?: number;
      missed?: number;
      saved?: number;
    };
  }[];
}
