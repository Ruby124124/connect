
import { Contact, Message, HelpRequest, CalendarEvent } from './types';

export const USER_AVATAR = "https://lh3.googleusercontent.com/aida-public/AB6AXuApnWeN_EQM9Ny942URGpd-_bmAfKL8YPcCHCUNVcDVKlpIuHzWS7QAoh-U81RCW4jU6Uph1MsIPItPSClT9bN48KIgkdThrlMuBUe49Mr8ZScaR6ntojFP3OXrXZRAU0oWNeHy0gmBlAExWTDnZ-s7d3X1uuwF_fmIiVH4XNoMfpbAfYZJi61j8FbN0CD2xCWnA5oIBvHdIryNUDEzUfuRpoJZtxbdXdAXVBef5_dt_m2elgtmtN3j-ypWChLwarytdcxsIT86c-0";

// Updated voice rates: Increased by +0.5 for all contacts
export const CONTACTS: Contact[] = [
  {
    id: '1',
    name: '林美秀 (Mei Lin)',
    status: '線上',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAkQrsBSOeE3LXtG8qewzs56YapSHHmZWbIcMqZhjAYr_W8FPc81gl9DAI1nWNMA9X4F_Ps8wZ750aoJ0uUA7YI1bzX_4go1yw2ndxFh-G1x3oNdBmNaNoek9iYA4tBa4G-1DmcYuv7cnZhp1xr-ptUGHyA5l7G3wmX4gmqFYObEG9vB5LptpwI9WzSn3X3SwFTyPLbcI2a0VDcnDjDz9TT4h0-bOlhnCX6got3czPXzw6lS4wt4pnhN0gMq1TnT7M0zzPBOSMAzSw',
    voice: { pitch: 1.2, rate: 1.8 } // 1.3 -> 1.8
  },
  {
    id: '2',
    name: '張志偉 (Zhi Wei)',
    status: '線上',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBC7Uj5QWfBt5QH5ZeSlgaoKsuLPcMwVvnMXbpfg9_ypiDk7_V5t8kKn87oYeubIKxJE8OFUsA6ed2KNm-EPKb7WnVsk8m9VA5YSqe5mlaIhAlNsO_BgmkFu6iO3Na8LYgcEpTOTvS0j8DpRZVstRWYHYnJFsugUAKherNQnGi7pHylJSj9Sy1vVoqNnYudzJ-bcm5rJ2K6XogP_ep8k6LFChfBza9wrUuzgJVq7RM1JyUv8_UX8jJzgaGOaB4oCQuJaCMAj2LvxjQ',
    voice: { pitch: 0.9, rate: 1.6 } // 1.1 -> 1.6
  },
  {
    id: '3',
    name: '陳淑婷 (Shu Ting)',
    status: '閒置中',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCftsrUUX7qOM9ljjjDibik72ZA7B_FTR2qtsXWzZt1k_zB6dfx3lq88_Kx8MlkQESB8i4KMH5a37O0s_kG_ZFMu7d42QhCxihY0YWFEV3rLBcWN5K705kfBgBoQv6RjnjoYERZBd7tRQYeQNzvM2VGgW_iQiF3VL1gHeeAN3BZlT55QtI24DHyPivSdPaRyjdYh0Iqz3KjHsSMYopyejj3fPWNRtLooxxoV10p40hMwxGlPNs3CW3p1i85LgGnowi20-36w0P-E9A',
    voice: { pitch: 1.1, rate: 1.9 } // 1.4 -> 1.9
  },
  {
    id: '4',
    name: '王建明 (Jian Ming)',
    status: '線上',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCwTDUrECXzub52TMzR5mSPKrkbA8A1t_uiL_JtFqICT344AmGgOYMiNiKWIg5htFSheqWLzCekHTASpuQh7gGIODS6qMCDFCPWrgKpWGMQSWDD_APviS1dVFGJsVkGtQ4Fa6qlO7fb0HQDRDVyzD_-YDyn-zwTN9ugTHiZk2oyV3a9LPVvUKlqUcPPPaVzddzw2ZraDWFmH88Mmfu6f2YapmnNeT0tykyH2gavNxt4Vg9JmwisTNsd6_Dw2OnIbnHH_khFYnH1jjM',
    voice: { pitch: 0.8, rate: 1.5 } // 1.0 -> 1.5
  },
  {
    id: '5',
    name: '李麗華 (Li Hua)',
    status: '線上',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBMcVabehsgwUFBGKrUnfecxjjgEyfUoRJmaKC4jZtRe3pRrpgWbsyq9KeZBXcXIBgvhmzKaFIrXzF83IQcedkmAUGpGSL9ORmoVU6eSslXnMDNDMNGY0mA-nlUPZhRJWDfr7ButeIsoVjDETxZcP_-rJNBqJbF_ZAelQ4HbJkqTMkFZwj8p3IwBJq_3wtP0VGmBUMSByo0c2BbPFUzSiJKX2MaXvMzrCpFK5Q9DIoqseTfq-xC9zxjnlPD78AeuIQP48ERTNPDEOA',
    voice: { pitch: 1.3, rate: 1.7 } // 1.2 -> 1.7
  },
];

export const GROUPS: Contact[] = [
  {
    id: 'group-1',
    name: '快樂晨運家族',
    status: '28 位成員',
    avatar: 'https://images.unsplash.com/photo-1576267423445-b2e0074d68a4?w=150&h=150&fit=crop'
  },
  {
    id: 'group-2',
    name: '社區卡拉OK',
    status: '45 位成員',
    avatar: 'https://images.unsplash.com/photo-1516280440614-6697288d5d38?w=150&h=150&fit=crop'
  },
  {
    id: 'group-3',
    name: '健康養生分享',
    status: '156 位成員',
    avatar: 'https://images.unsplash.com/photo-1544367563-12123d8965cd?w=150&h=150&fit=crop'
  },
  {
    id: 'group-4',
    name: '週末登山隊',
    status: '12 位成員',
    avatar: 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=150&h=150&fit=crop'
  }
];

// Expanded with more members for variety, also increased rates
export const GROUP_MEMBERS: Record<string, Contact[]> = {
  'group-1': [
    { id: 'g1-m1', name: '王伯伯 (Captain Wang)', status: 'active', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop', voice: { pitch: 0.7, rate: 1.5 } },
    { id: 'g1-m2', name: '劉大姐 (Sister Liu)', status: 'active', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop', voice: { pitch: 1.4, rate: 1.9 } },
    { id: 'g1-m3', name: '小陳 (Young Chen)', status: 'active', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop', voice: { pitch: 1.0, rate: 1.7 } },
    { id: 'g1-m4', name: '林阿姨 (Auntie Lin)', status: 'active', avatar: 'https://images.unsplash.com/photo-1566616213894-2dcdcf0dfdae?w=150&h=150&fit=crop', voice: { pitch: 1.3, rate: 1.8 } },
    { id: 'g1-m5', name: '老黃', status: 'active', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop', voice: { pitch: 0.8, rate: 1.6 } },
  ],
  'group-2': [
     { id: 'g2-m1', name: '歌后美玲', status: 'active', avatar: 'https://images.unsplash.com/photo-1554151228-14d9def656ec?w=150&h=150&fit=crop', voice: { pitch: 1.2, rate: 1.6 } },
     { id: 'g2-m2', name: '老張', status: 'active', avatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=150&h=150&fit=crop', voice: { pitch: 0.6, rate: 1.4 } },
     { id: 'g2-m3', name: '小花', status: 'active', avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&h=150&fit=crop', voice: { pitch: 1.5, rate: 1.9 } },
     { id: 'g2-m4', name: '阿財', status: 'active', avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&h=150&fit=crop', voice: { pitch: 0.9, rate: 1.7 } },
  ],
  'group-3': [
     { id: 'g3-m1', name: '養生專家李醫師', status: 'active', avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150&h=150&fit=crop', voice: { pitch: 0.9, rate: 1.5 } },
     { id: 'g3-m2', name: '素食推廣阿美', status: 'active', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop', voice: { pitch: 1.3, rate: 1.8 } },
     { id: 'g3-m3', name: '太極拳教練', status: 'active', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop', voice: { pitch: 0.7, rate: 1.4 } },
  ],
   'group-4': [
     { id: 'g4-m1', name: '山友阿華', status: 'active', avatar: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=150&h=150&fit=crop', voice: { pitch: 1.0, rate: 1.8 } },
     { id: 'g4-m2', name: '嚮導小李', status: 'active', avatar: 'https://images.unsplash.com/photo-1504257432389-52343af06ae3?w=150&h=150&fit=crop', voice: { pitch: 1.1, rate: 1.7 } },
     { id: 'g4-m3', name: '露營愛好者', status: 'active', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop', voice: { pitch: 1.4, rate: 2.0 } },
  ]
};

// "Elder Images" for the user to send (Classic Good Morning, Lotus, Greetings)
// Using extremely reliable, classic Unsplash IDs for reliability
export const ELDER_IMAGES = [
  { id: 'e1', title: '早安愉快', url: 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=400&h=400&fit=crop' }, // Morning Sun
  { id: 'e2', title: '平安喜樂', url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400&h=400&fit=crop' }, // Mountains
  { id: 'e3', title: '順心如意', url: 'https://images.unsplash.com/photo-1560717845-968823efbee1?w=400&h=400&fit=crop' }, // Pink Lotus (Very reliable replacement)
  { id: 'e4', title: '大吉大利', url: 'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=400&h=400&fit=crop' }, // Tangerines
  { id: 'e5', title: '身體健康', url: 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=400&h=400&fit=crop' }, // Tea/Zen
  { id: 'e6', title: '晚安好夢', url: 'https://images.unsplash.com/photo-1531306728370-e2ebd9d7bb99?w=400&h=400&fit=crop' }, // Galaxy/Night
];

// Photos the AI might "share" (Nature, Parks, Scenery)
export const AI_PHOTOS = [
  'https://images.unsplash.com/photo-1586348943529-beaae6c28db9?w=400&h=300&fit=crop', // Nature
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=300&fit=crop', // Beach
  'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=400&h=300&fit=crop', // Forest
  'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=300&fit=crop', // Woodland
  'https://images.unsplash.com/photo-1466721591366-2d5fba72006d?w=400&h=300&fit=crop', // Adventure
];

export const INITIAL_MESSAGES: Message[] = [
  { 
    id: '1', sender: 'ai', text: '你好！今天過得如何？', timestamp: Date.now() - 1000000,
    senderInfo: { name: '林美秀 (Mei Lin)', avatar: CONTACTS[0].avatar, voice: CONTACTS[0].voice }
  },
  { id: '2', sender: 'user', text: '我過得很好，謝謝！你呢？', timestamp: Date.now() - 900000 },
  { 
    id: '3', sender: 'ai', text: '我也很棒！剛剛結束我的早上散步。', timestamp: Date.now() - 800000,
    senderInfo: { name: '林美秀 (Mei Lin)', avatar: CONTACTS[0].avatar, voice: CONTACTS[0].voice }
  },
];

export const INITIAL_HELP_REQUESTS: HelpRequest[] = [
  {
    id: 'h1',
    authorId: '3',
    authorName: '陳淑婷 (Shu Ting)',
    authorAvatar: CONTACTS[2].avatar,
    title: '想學習使用 Zoom 開會',
    description: '孫子在美國，想學怎麼用平板跟他視訊，有人可以教我嗎？',
    status: 'open',
    timestamp: Date.now() - 12000000
  },
  {
    id: 'h2',
    authorId: 'g1-m1',
    authorName: '王伯伯',
    authorAvatar: GROUP_MEMBERS['group-1'][0].avatar,
    title: '自家種的絲瓜送人',
    description: '今年絲瓜大豐收，家裡吃不完，歡迎鄰居來拿，有五條。',
    status: 'open',
    timestamp: Date.now() - 86400000
  },
  {
    id: 'h3',
    authorId: '5',
    authorName: '李麗華 (Li Hua)',
    authorAvatar: CONTACTS[4].avatar,
    title: '需要人幫忙搬重物',
    description: '買了一袋米，實在搬不上二樓，希望有年輕人可以幫忙一下。',
    status: 'fulfilled',
    helperName: '張志偉 (Zhi Wei)',
    timestamp: Date.now() - 172800000
  }
];

export const INITIAL_CALENDAR_EVENTS: CalendarEvent[] = [
  { id: 'c1', date: new Date().toISOString().split('T')[0], type: 'medicine', content: '早上飯後服用高血壓藥' },
  { id: 'c2', date: new Date().toISOString().split('T')[0], type: 'general', content: '下午三點社區活動中心聚會' },
  { id: 'c3', date: new Date(Date.now() + 86400000).toISOString().split('T')[0], type: 'medicine', content: '早上空腹吃胃藥' },
];
