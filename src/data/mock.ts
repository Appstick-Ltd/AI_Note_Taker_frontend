export type NoteType = 'voice' | 'scan' | 'manual';
export type Plan = 'member' | 'guest';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  plan: Plan;
  notes: number;
  aiRequests: number;
  country: string;
  lastActive: string;
  joined: string;
  active: boolean;
}

export interface AdminNote {
  id: string;
  title: string;
  snippet: string;
  type: NoteType;
  owner: string;
  ownerEmail: string;
  tags: string[];
  words: number;
  created: string;
  summary: string;
  keyPoints: string[];
}

export const users: AdminUser[] = [
  {
    id: 'u_1042',
    name: 'Ayesha Rahman',
    email: 'ayesha.rahman@gmail.com',
    plan: 'member',
    notes: 148,
    aiRequests: 96,
    country: 'Bangladesh',
    lastActive: '2 min ago',
    joined: 'Mar 12, 2026',
    active: true,
  },
  {
    id: 'u_1039',
    name: 'Tanvir Hasan',
    email: 'tanvir.h@outlook.com',
    plan: 'member',
    notes: 92,
    aiRequests: 61,
    country: 'Bangladesh',
    lastActive: '18 min ago',
    joined: 'Apr 2, 2026',
    active: true,
  },
  {
    id: 'u_1036',
    name: 'Mehedi Islam',
    email: 'mehedi.islam@yahoo.com',
    plan: 'guest',
    notes: 2,
    aiRequests: 4,
    country: 'Bangladesh',
    lastActive: '1 hr ago',
    joined: 'Nov 16, 2026',
    active: true,
  },
  {
    id: 'u_1031',
    name: 'Sarah Klein',
    email: 'sarah.klein@proton.me',
    plan: 'member',
    notes: 311,
    aiRequests: 204,
    country: 'Germany',
    lastActive: '2 hr ago',
    joined: 'Jan 28, 2026',
    active: true,
  },
  {
    id: 'u_1024',
    name: 'Kenji Watanabe',
    email: 'kenji.w@icloud.com',
    plan: 'member',
    notes: 64,
    aiRequests: 38,
    country: 'Japan',
    lastActive: '5 hr ago',
    joined: 'Jun 9, 2026',
    active: true,
  },
  {
    id: 'u_1019',
    name: 'Fatima Al-Sayed',
    email: 'fatima.alsayed@gmail.com',
    plan: 'member',
    notes: 187,
    aiRequests: 121,
    country: 'UAE',
    lastActive: 'Yesterday',
    joined: 'Feb 17, 2026',
    active: false,
  },
  {
    id: 'u_1014',
    name: 'Rashed Karim',
    email: 'rashed.karim.dev@gmail.com',
    plan: 'guest',
    notes: 2,
    aiRequests: 2,
    country: 'Bangladesh',
    lastActive: 'Yesterday',
    joined: 'Nov 17, 2026',
    active: true,
  },
  {
    id: 'u_1008',
    name: 'Laura Mendes',
    email: 'laura.mendes@gmail.com',
    plan: 'member',
    notes: 75,
    aiRequests: 44,
    country: 'Brazil',
    lastActive: '2 days ago',
    joined: 'Aug 3, 2026',
    active: true,
  },
  {
    id: 'u_1002',
    name: 'Imran Chowdhury',
    email: 'imran.c@company.com',
    plan: 'member',
    notes: 233,
    aiRequests: 150,
    country: 'Bangladesh',
    lastActive: '3 days ago',
    joined: 'May 21, 2026',
    active: false,
  },
  {
    id: 'u_0996',
    name: 'Nusrat Jahan',
    email: 'nusrat.jahan@student.edu',
    plan: 'guest',
    notes: 1,
    aiRequests: 1,
    country: 'Bangladesh',
    lastActive: '4 days ago',
    joined: 'Nov 14, 2026',
    active: true,
  },
];

export const notes: AdminNote[] = [
  {
    id: 'n_8841',
    title: 'Q4 roadmap sync',
    snippet: 'Pricing refresh, offline capture and the Bengali onboarding pass all land before December.',
    type: 'voice',
    owner: 'Ayesha Rahman',
    ownerEmail: 'ayesha.rahman@gmail.com',
    tags: ['roadmap', 'product'],
    words: 640,
    created: 'Today, 10:12',
    summary:
      'The team agreed to ship the pricing refresh and offline voice capture before the December release, with the Bengali onboarding pass moving to the first week of the month.',
    keyPoints: [
      'Pricing refresh ships on Nov 28 behind a feature flag.',
      'Offline capture is the only release blocker on mobile.',
      'Bengali onboarding copy needs one more review pass.',
    ],
  },
  {
    id: 'n_8837',
    title: 'Whiteboard: auth flow',
    snippet: 'Guest sessions migrate to the account on signup; refresh tokens are single-use.',
    type: 'scan',
    owner: 'Tanvir Hasan',
    ownerEmail: 'tanvir.h@outlook.com',
    tags: ['architecture', 'auth'],
    words: 288,
    created: 'Today, 09:41',
    summary:
      'A scanned whiteboard sketch of the authentication flow: guest device IDs attach to a new account at OTP verification, and refresh tokens rotate on every use.',
    keyPoints: [
      'Guest notes are claimed during OTP verification.',
      'Refresh tokens are single-use and revocable.',
      'Rate limit login attempts to 10 per minute per IP.',
    ],
  },
  {
    id: 'n_8830',
    title: 'Grocery list',
    snippet: 'Milk, eggs, bread, olive oil, coffee beans, dish soap.',
    type: 'manual',
    owner: 'Mehedi Islam',
    ownerEmail: 'mehedi.islam@yahoo.com',
    tags: ['personal'],
    words: 14,
    created: 'Today, 08:05',
    summary: 'A short personal list of household items to pick up this week.',
    keyPoints: ['Six items, one shop run.'],
  },
  {
    id: 'n_8824',
    title: 'Customer interview — Sarah',
    snippet: 'She records client calls, then searches the transcript for names and numbers.',
    type: 'voice',
    owner: 'Sarah Klein',
    ownerEmail: 'sarah.klein@proton.me',
    tags: ['research', 'interviews'],
    words: 1180,
    created: 'Yesterday, 18:22',
    summary:
      'A 22-minute interview with a consultant who records every client call and relies on searchable transcripts. Her biggest pain is finding a client name inside old recordings.',
    keyPoints: [
      'Uses voice notes for every client call.',
      'Wants search across audio, not just text notes.',
      'Would pay for automatic client tagging.',
    ],
  },
  {
    id: 'n_8819',
    title: 'Standup notes',
    snippet: 'API latency is back under 90ms; the upload worker needs retries.',
    type: 'manual',
    owner: 'Kenji Watanabe',
    ownerEmail: 'kenji.w@icloud.com',
    tags: ['engineering', 'standup'],
    words: 212,
    created: 'Yesterday, 09:30',
    summary:
      'Daily standup: API latency is healthy again after the pool sizing change. The upload worker needs retry logic before the next release.',
    keyPoints: ['Latency back under 90ms.', 'Add retries to the upload worker.', 'Sentry noise down 40%.'],
  },
  {
    id: 'n_8811',
    title: 'Conference handout',
    snippet: 'Scanned two pages of references on retrieval-augmented generation.',
    type: 'scan',
    owner: 'Fatima Al-Sayed',
    ownerEmail: 'fatima.alsayed@gmail.com',
    tags: ['research', 'ai'],
    words: 430,
    created: '2 days ago',
    summary:
      'Two scanned handout pages covering retrieval-augmented generation, chunking strategies and grounding evaluation methods.',
    keyPoints: ['Chunk size matters more than model choice.', 'Grounding evals need a labelled set.'],
  },
  {
    id: 'n_8802',
    title: 'Trip plan — Cox’s Bazar',
    snippet: 'Three nights, early bus, beach morning and a stop at Himchari.',
    type: 'manual',
    owner: 'Rashed Karim',
    ownerEmail: 'rashed.karim.dev@gmail.com',
    tags: ['personal', 'travel'],
    words: 96,
    created: '2 days ago',
    summary: 'A three-night trip plan with transport, beach mornings and a Himchari stop.',
    keyPoints: ['Book the 6:00 bus.', 'Himchari on day two.'],
  },
  {
    id: 'n_8794',
    title: 'Design review — note cards',
    snippet: 'Tiles get a softer shadow, 20px radius and a darker title colour.',
    type: 'voice',
    owner: 'Ayesha Rahman',
    ownerEmail: 'ayesha.rahman@gmail.com',
    tags: ['design', 'mobile'],
    words: 520,
    created: '3 days ago',
    summary:
      'Design review of the mobile note cards: softer shadows, 20px corner radius, tighter title spacing and a darker title colour for contrast.',
    keyPoints: ['Soften card shadows.', '20px radius across cards.', 'Title colour moves to #010419.'],
  },
  {
    id: 'n_8788',
    title: 'Pricing experiment results',
    snippet: 'Annual plan converts 2.3x better than monthly when shown first.',
    type: 'scan',
    owner: 'Laura Mendes',
    ownerEmail: 'laura.mendes@gmail.com',
    tags: ['growth', 'pricing'],
    words: 305,
    created: '4 days ago',
    summary:
      'Screenshot of the pricing experiment dashboard: defaulting to the annual plan lifts conversion 2.3x without increasing refunds.',
    keyPoints: ['Annual-first default wins.', 'Refund rate unchanged.', 'Test ran for 21 days.'],
  },
  {
    id: 'n_8779',
    title: 'Hiring plan 2027',
    snippet: 'Two backend engineers, one designer and a part-time support lead.',
    type: 'manual',
    owner: 'Imran Chowdhury',
    ownerEmail: 'imran.c@company.com',
    tags: ['hiring', 'ops'],
    words: 380,
    created: '5 days ago',
    summary: 'The 2027 hiring plan covers two backend engineers, one product designer and a part-time support lead.',
    keyPoints: ['Backend hires first.', 'Designer starts in Q2.', 'Support lead is part-time.'],
  },
  {
    id: 'n_8771',
    title: 'Lecture: distributed systems',
    snippet: 'Consensus, quorum reads and why clocks lie.',
    type: 'voice',
    owner: 'Nusrat Jahan',
    ownerEmail: 'nusrat.jahan@student.edu',
    tags: ['study'],
    words: 1560,
    created: '6 days ago',
    summary:
      'A recorded lecture on consensus protocols, quorum reads and clock skew, with worked examples of leader election.',
    keyPoints: ['Quorum reads trade latency for consistency.', 'Clocks cannot order events globally.'],
  },
  {
    id: 'n_8765',
    title: 'Onboarding copy review',
    snippet: 'Three onboarding screens shortened to under 12 words each.',
    type: 'manual',
    owner: 'Tanvir Hasan',
    ownerEmail: 'tanvir.h@outlook.com',
    tags: ['copy', 'onboarding'],
    words: 174,
    created: '1 week ago',
    summary: 'Onboarding copy tightened: each of the three screens now carries a headline under 12 words plus one supporting line.',
    keyPoints: ['Shorten every headline.', 'Keep one CTA per screen.'],
  },
];

export const notesSeries = [
  { label: 'Nov 5', value: 1180 },
  { label: 'Nov 6', value: 1342 },
  { label: 'Nov 7', value: 1268 },
  { label: 'Nov 8', value: 1510 },
  { label: 'Nov 9', value: 1425 },
  { label: 'Nov 10', value: 1682 },
  { label: 'Nov 11', value: 1744 },
  { label: 'Nov 12', value: 1608 },
  { label: 'Nov 13', value: 1836 },
  { label: 'Nov 14', value: 1942 },
  { label: 'Nov 15', value: 1705 },
  { label: 'Nov 16', value: 2018 },
  { label: 'Nov 17', value: 2164 },
  { label: 'Nov 18', value: 1978 },
];

export const aiSeries = [
  { label: 'Nov 5', value: 412 },
  { label: 'Nov 6', value: 468 },
  { label: 'Nov 7', value: 401 },
  { label: 'Nov 8', value: 522 },
  { label: 'Nov 9', value: 489 },
  { label: 'Nov 10', value: 561 },
  { label: 'Nov 11', value: 604 },
  { label: 'Nov 12', value: 548 },
  { label: 'Nov 13', value: 632 },
  { label: 'Nov 14', value: 688 },
  { label: 'Nov 15', value: 575 },
  { label: 'Nov 16', value: 704 },
  { label: 'Nov 17', value: 762 },
  { label: 'Nov 18', value: 691 },
];

export const captureMix = [
  { label: 'Voice', value: 54, color: '#7B5FFD' },
  { label: 'Manual', value: 25, color: '#6370F7' },
  { label: 'Scan', value: 21, color: '#F4B3BF' },
];

export const aiEndpoints = [
  { path: 'POST /ai/summarize', calls: '9,318', latency: '1.2 s', success: '99.8%' },
  { path: 'POST /ai/ask', calls: '4,206', latency: '1.6 s', success: '99.4%' },
  { path: 'POST /voice/transcribe', calls: '2,871', latency: '4.8 s', success: '98.9%' },
  { path: 'GET /notes', calls: '61,004', latency: '38 ms', success: '100%' },
  { path: 'POST /notes/upload', calls: '5,442', latency: '220 ms', success: '99.1%' },
];

export const notifications = [
  { title: 'Guest quota reached', body: 'Rashed Karim hit the 2-note guest limit.', time: '12 min ago' },
  { title: 'Whisper latency spike', body: 'Transcription p95 crossed 6s for 4 minutes.', time: '1 hr ago' },
  { title: 'New member', body: 'Sarah Klein upgraded from guest to member.', time: '2 hr ago' },
];
