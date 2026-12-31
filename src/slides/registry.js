import { JudgeActivityRanksSlide } from './JudgeActivityRanksSlide';
import { TopTournamentsSlide } from './TopTournamentsSlide';
import { RivalsSlide } from './RivalsSlide';
import { PeopleTab } from './PeopleTab';
import { GrowthSlide } from './GrowthSlide';
import { ClosingSlide, DebaterCardSlide, JudgeCardSlide } from './cards';
import {
  BestSpeechSlide, BestWinSlide, FurthestSlide, MinutesSlide, ProgressSlide, RankSlide, RoundsSlide, WelcomeSlide, WinRateSlide,
} from './debater';
import {
  ThemeSlide, EdgeSlide, LeagueSlide, ScoresheetSlide, SeatSlide, WinsSlide,
} from './insights';
import {
  JudgeActivitySlide, JudgeHoursSlide, JudgeLeaningSlide, JudgeRoundsSlide, JudgeScoresSlide,
  JudgeSpeechesSlide, JudgeTournamentsSlide, JudgeVotesSlide, JudgeWelcomeSlide,
} from './judge';

// Patterns follow slide types because the available statistics vary by debater.
export const SLIDES = {
  welcome: { Component: WelcomeSlide, pattern: 'dots' },
  rounds: { Component: RoundsSlide, pattern: 'dots' },
  minutes: { Component: MinutesSlide, pattern: 'grid' },
  'win-rate': { Component: WinRateSlide, pattern: 'dither' },
  theme: { Component: ThemeSlide, pattern: 'crosses' },
  furthest: { Component: FurthestSlide, pattern: 'crosses' },
  'best-win': { Component: BestWinSlide, pattern: 'crosses' },
  rank: { Component: RankSlide, pattern: 'scanlines' },
  'best-speech': { Component: BestSpeechSlide, pattern: 'scanlines' },
  progress: { Component: ProgressSlide, pattern: 'grid' },
  scoresheet: { Component: ScoresheetSlide, pattern: 'scanlines' },
  edge: { Component: EdgeSlide, pattern: 'dots' },
  wins: { Component: WinsSlide, pattern: 'scanlines' },
  'top-tournaments': { Component: TopTournamentsSlide, pattern: 'scanlines' },
  seat: { Component: SeatSlide, pattern: 'dither' },
  growth: { Component: GrowthSlide, pattern: 'grid' },
  partners: { Component: PeopleTab, pattern: 'dots' },
  opponents: { Component: RivalsSlide, pattern: 'dots' },
  league: { Component: LeagueSlide, pattern: 'crosses' },
  'debater-card': { Component: DebaterCardSlide, pattern: 'dither' },
  closing: { Component: ClosingSlide, pattern: 'dots' },
  'judge-welcome': { Component: JudgeWelcomeSlide, pattern: 'dots' },
  // Judge slides set a `ground`, the full-bleed backdrop in judge.css, on top of the plain dots.
  'judge-rounds': { Component: JudgeRoundsSlide, pattern: 'dots', ground: 'paper' },
  'judge-hours': { Component: JudgeHoursSlide, pattern: 'dots', ground: 'night' },
  'judge-activity-ranks': { Component: JudgeActivityRanksSlide, pattern: 'scanlines', ground: 'paper' },
  'judge-activity': { Component: JudgeActivitySlide, pattern: 'scanlines', ground: 'paper' },
  'judge-speeches': { Component: JudgeSpeechesSlide, pattern: 'scanlines', ground: 'paper' },
  'judge-tournaments': { Component: JudgeTournamentsSlide, pattern: 'dots', ground: 'hall' },
  'judge-scores': { Component: JudgeScoresSlide, pattern: 'dots', ground: 'paper' },
  'judge-leaning': { Component: JudgeLeaningSlide, pattern: 'dots', ground: 'desk' },
  'judge-votes': { Component: JudgeVotesSlide, pattern: 'dots', ground: 'hall' },
  'judge-card': { Component: JudgeCardSlide, pattern: 'dots', ground: 'honey' },
};
