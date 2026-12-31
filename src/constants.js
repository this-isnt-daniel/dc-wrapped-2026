export const MIN_ROUNDS = 10; // rounds (prelims + out-rounds) a debater needs for a Wrapped
export const SLIDE_DURATION = 8000; // ms, unless a slide sets its own
export const DENSE_SLIDE_DURATION = 12000; // charts and explainers
export const ORG_NAME = "The Debaters' Council";
export const SEASON = 2026;
export const HASHTAG = '#DCWrapped2026';

// Minutes per speech in the schools format: substantive 8, reply 4.
export const SUBSTANTIVE_MINUTES = 8;
export const REPLY_MINUTES = 4;

// Speeches a judge hears in one debate: six of 8 minutes and two replies of 4.
export const JUDGE_ROUND_MINUTES = 56;

export const CATEGORIES = [
  { key: 'content', label: 'Content', scale: 40, blurb: 'what you argue' },
  { key: 'style', label: 'Style', scale: 40, blurb: 'how you say it' },
  { key: 'strategy', label: 'Strategy', scale: 20, blurb: 'how you play the round' },
];

// "Tell the Council" link on the not-found and not-eligible screens: the "DC wrapped problems"
// form, kept from 2025.
export const CONTACT_URL = 'https://forms.gle/6kFCMBtMMQVFjfch7';
