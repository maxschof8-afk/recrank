export interface Database {
  public: {
    Tables: {
      teams: {
        Row: {
          id: string;
          coach_id: string;
          name: string;
          sport_pack_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          coach_id: string;
          name: string;
          sport_pack_id?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          coach_id?: string;
          name?: string;
          sport_pack_id?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      seasons: {
        Row: {
          id: string;
          team_id: string;
          name: string;
          start_date: string | null;
          active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          name: string;
          start_date?: string | null;
          active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          team_id?: string;
          name?: string;
          start_date?: string | null;
          active?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      players: {
        Row: {
          id: string;
          team_id: string;
          first_name: string;
          last_initial: string | null;
          position: string | null;
          jersey_number: number | null;
          active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          first_name: string;
          last_initial?: string | null;
          position?: string | null;
          jersey_number?: number | null;
          active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          team_id?: string;
          first_name?: string;
          last_initial?: string | null;
          position?: string | null;
          jersey_number?: number | null;
          active?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      games: {
        Row: {
          id: string;
          team_id: string;
          season_id: string;
          opponent_name: string | null;
          game_date: string;
          notes: string | null;
          team_score: number | null;
          opponent_score: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          season_id: string;
          opponent_name?: string | null;
          game_date?: string;
          notes?: string | null;
          team_score?: number | null;
          opponent_score?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          team_id?: string;
          season_id?: string;
          opponent_name?: string | null;
          game_date?: string;
          notes?: string | null;
          team_score?: number | null;
          opponent_score?: number | null;
          created_at?: string;
        };
        Relationships: [];
      };
      game_stats: {
        Row: {
          id: string;
          game_id: string;
          player_id: string;
          stats: Record<string, number>;
          created_at: string;
        };
        Insert: {
          id?: string;
          game_id: string;
          player_id: string;
          stats?: Record<string, number>;
          created_at?: string;
        };
        Update: {
          id?: string;
          game_id?: string;
          player_id?: string;
          stats?: Record<string, number>;
          created_at?: string;
        };
        Relationships: [];
      };
      player_insights: {
        Row: {
          id: string;
          team_id: string;
          player_id: string;
          season_id: string;
          lines: { type: string; text: string }[];
          generated_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          player_id: string;
          season_id: string;
          lines?: { type: string; text: string }[];
          generated_at?: string;
        };
        Update: {
          id?: string;
          team_id?: string;
          player_id?: string;
          season_id?: string;
          lines?: { type: string; text: string }[];
          generated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
}
