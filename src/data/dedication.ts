export type ActId = 'prelude' | 'verses' | 'longing' | 'solo' | 'chorus' | 'vow';

export type LyricLanguageMode = 'tamil' | 'tanglish' | 'both';

export interface LyricCue {
  id: string;
  start: number;
  end: number;
  act: ActId;
  tamil: string;
  tanglish: string;
  english: string;
  isInstrumental?: boolean;
  isHighlightName?: boolean;
  memoryNote?: {
    tag: string;
    caption: string;
  };
}

export interface DedicationConfig {
  herName: string;
  herPetNames: string[];
  yourName: string;
  whatsappNumber: string; // International format without '+', e.g. '916383154719'
  songTitle: string;
  tamilTitle: string;
  envelopeGreeting: string;
  envelopeHint: string;
  passcode: string; // Leave empty '' for no passcode, or set e.g. '2410' or her nickname
  letterTitle: string;
  letterParagraphs: string[];
  letterClosing: string;
  memories: {
    id: string;
    dateLabel: string;
    title: string;
    note: string;
    imageUrl?: string; // Optional: put images in public/photos/ e.g. '/photos/photo1.jpg'
  }[];
}

export const DEFAULT_DEDICATION: DedicationConfig = {
  herName: 'Lakshu',
  herPetNames: [
    'Ammu',
    'En Uyire',
    'Thanga kutti',
    'Chella kutti',
    'Ammu kutti',
    'கண்ணுக்குட்டி',
    'தங்கம்',
    'பைத்தியம்',
  ],
  yourName: 'Always Yours',
  whatsappNumber: '916383154719',
  songTitle: 'Illai Endraalum Kaathirupen',
  tamilTitle: 'இல்லை என்றாலும் காத்திருப்பேன்',
  envelopeGreeting: 'Put on your earphones, take a quiet breath, and open this, En Uyire.',
  envelopeHint: 'Made with every heartbeat & every note of this song — only for my Lakshu.',
  passcode: '',
  letterTitle: 'Not just one moment. Every single moment.',
  letterParagraphs: [
    'Before you, I never knew how a single glance could feel like both peace and butterflies at once. Every time I look at you, the noise of the whole world fades into soft music.',
    'This song holds everything I sometimes hesitate to say out loud—how your memories keep me awake, how even waiting for your smallest reply feels worth it, and how no matter where life takes us, my heart still knows only one name: Lakshu.',
    'Whether you are being my sweet Chella kutti, my adorable பைத்தியம், or my quiet Thanga kutti—loving you was never a passing moment for me. Loving you is every single moment I live. Love you, தங்கம்.',
  ],
  letterClosing: 'Waiting for you, loving you, always —',
  memories: [
    {
      id: 'mem-1',
      dateLabel: 'Memory I',
      title: 'The moment you walked in',
      note: '“Un arugil idam koduthu…” — You quietly stepped into my heart, Ammu, and made it home.',
      // imageUrl: '/photos/photo1.jpg',
    },
    {
      id: 'mem-2',
      dateLabel: 'Memory II',
      title: 'Sleepless starlight',
      note: 'Late nights replaying your smile, your voice, and every little detail about you, En Uyire.',
      // imageUrl: '/photos/photo2.jpg',
    },
    {
      id: 'mem-3',
      dateLabel: 'Memory III',
      title: 'Only one name',
      note: 'No matter how crowded the room is, my eyes and heart always find my தங்கம் first.',
      // imageUrl: '/photos/photo3.jpg',
    },
  ],
};

export const ACT_META: Record<
  ActId,
  {
    label: string;
    start: number;
    end: number;
    primaryGlow: string;
    secondaryGlow: string;
    particleTint: string;
  }
> = {
  prelude: {
    label: 'Intro',
    start: 0,
    end: 16.5,
    primaryGlow: 'rgba(244, 169, 186, 0.28)',
    secondaryGlow: 'rgba(232, 184, 109, 0.20)',
    particleTint: '#F7D794',
  },
  verses: {
    label: 'Falling',
    start: 16.5,
    end: 69.5,
    primaryGlow: 'rgba(232, 184, 109, 0.25)',
    secondaryGlow: 'rgba(228, 136, 168, 0.24)',
    particleTint: '#F6C5D0',
  },
  longing: {
    label: 'Waiting',
    start: 69.5,
    end: 95,
    primaryGlow: 'rgba(176, 146, 232, 0.26)',
    secondaryGlow: 'rgba(217, 123, 143, 0.20)',
    particleTint: '#D4B8F7',
  },
  solo: {
    label: 'Melody',
    start: 95,
    end: 120.5,
    primaryGlow: 'rgba(247, 215, 148, 0.34)',
    secondaryGlow: 'rgba(228, 136, 168, 0.26)',
    particleTint: '#FBE3A6',
  },
  chorus: {
    label: 'Promise',
    start: 120.5,
    end: 154.5,
    primaryGlow: 'rgba(228, 136, 168, 0.38)',
    secondaryGlow: 'rgba(247, 215, 148, 0.30)',
    particleTint: '#F4A9BA',
  },
  vow: {
    label: 'Forever',
    start: 154.5,
    end: 200,
    primaryGlow: 'rgba(247, 215, 148, 0.32)',
    secondaryGlow: 'rgba(228, 136, 168, 0.28)',
    particleTint: '#F7D794',
  },
};

export const LYRIC_CUES: LyricCue[] = [
  {
    id: 'prelude-rhodes',
    start: 0,
    end: 6.2,
    act: 'prelude',
    tamil: '',
    tanglish: 'Soft midnight keys…',
    english: 'Close your eyes & breathe in this moment made just for you',
    isInstrumental: true,
  },
  {
    id: 'prelude-trumpet',
    start: 6.2,
    end: 16.5,
    act: 'prelude',
    tamil: '',
    tanglish: 'Warm melody rising…',
    english: 'Carrying everything my heart has been wanting to tell you',
    isInstrumental: true,
  },
  {
    id: 'v1',
    start: 16.5,
    end: 21.0,
    act: 'verses',
    tamil: 'உன் அருகில் இடம் கொடுத்து என் இதயத்தின் உள்ளில் நுழைந்தாய்',
    tanglish: 'Un arugil idam koduthu en idhayathin ullil nuzhainthaai',
    english: 'You gave me a space beside you and stepped gently into my heart',
    memoryNote: {
      tag: 'The Beginning',
      caption: 'The quiet moment you became my favorite person in the world.',
    },
  },
  {
    id: 'v2',
    start: 21.0,
    end: 25.4,
    act: 'verses',
    tamil: 'என் கண்ணோட்டம் வரை எனக்காக வழி வகுத்தாய்',
    tanglish: 'En kannottam varai enakkaaga vazhi vaguthaai',
    english: 'As far as my eyes could see, you carved a path for me',
  },
  {
    id: 'v3',
    start: 25.4,
    end: 30.0,
    act: 'verses',
    tamil: 'என்னவென்று குழம்ப அதற்கும் பதில் கொடுத்தாய்',
    tanglish: 'Ennavendru kuzhamba atharkum pathil koduthaai',
    english: 'Whenever I wondered why, you gave answers even to my doubts',
  },
  {
    id: 'v4',
    start: 30.0,
    end: 34.5,
    act: 'verses',
    tamil: 'உன்னைப் பார்க்கும் ஒவ்வொரு நொடிக்கும் சந்தோஷத்தோடு பயம் தந்தாய்',
    tanglish: 'Unnai paarkkum ovvoru nodikkum santhoshathodu bayam thanthaai',
    english: 'Every second I look at you, you give me joy wrapped in butterflies',
    memoryNote: {
      tag: 'First Butterflies',
      caption: 'That breathless feeling every single time you smile at me.',
    },
  },
  {
    id: 'v5',
    start: 34.5,
    end: 38.8,
    act: 'verses',
    tamil: 'என் கற்பனைக்கு உயிர் கொடுக்க வாய்ப்பளித்தாய்',
    tanglish: 'En karpanai-kku uyir kodukka vaaippalithaai',
    english: 'You gave my wildest daydreams a chance to come alive',
  },
  {
    id: 'v6',
    start: 38.8,
    end: 43.2,
    act: 'verses',
    tamil: 'என் மனதில் நினைவுகளாய் வலம் வந்தாய்',
    tanglish: 'En manathil ninaivugalaai valam vanthaai',
    english: 'You wandered through my mind as golden memories',
  },
  {
    id: 'v7',
    start: 43.2,
    end: 47.4,
    act: 'verses',
    tamil: 'உன் நினைவுகளால் என் தூக்கம் கெடுத்தாய்',
    tanglish: 'Un ninaivugalaal en thookkam keduthaai',
    english: 'With your memories, you stole away all my sleep',
    memoryNote: {
      tag: 'Midnight Thoughts',
      caption: 'Every quiet night ends with me thinking about your smile.',
    },
  },
  {
    id: 'v8',
    start: 47.4,
    end: 52.0,
    act: 'verses',
    tamil: 'என் காதலை நான் சொல்ல சுகமான சூழ்நிலை அமைத்தாய்',
    tanglish: 'En kaadhalai naan solla sugamaana soozhnilai amaithaai',
    english: 'You shaped the sweetest stillness for me to confess my love',
  },
  {
    id: 'v9',
    start: 52.0,
    end: 56.2,
    act: 'verses',
    tamil: 'எனக்கு பயம் என்று சொல்ல தைரியம் வரவழைத்தாய்',
    tanglish: 'Enakku bayam endru solla dhairiyam varavazhaithaai',
    english: 'You gave me the courage to admit how deeply I was afraid',
  },
  {
    id: 'v10',
    start: 56.2,
    end: 60.5,
    act: 'verses',
    tamil: 'உன் பார்வையால் என்னைக் கொள்ளையடித்தாய்',
    tanglish: 'Un paarvaiyaal ennai kollaiyadithaai',
    english: 'With a single glance, you robbed me of my heart',
    memoryNote: {
      tag: 'Your Gaze',
      caption: 'One look from you, and I was completely yours.',
    },
  },
  {
    id: 'v11',
    start: 60.5,
    end: 65.0,
    act: 'verses',
    tamil: 'என் காதல் மொத்தத்தையும் என்னிடமே கேட்டறிந்தாய்',
    tanglish: 'En kaadhal mothathaiyum ennidame kettarinthaai',
    english: 'You asked and gathered every piece of my love from me',
  },
  {
    id: 'v12',
    start: 65.0,
    end: 69.5,
    act: 'verses',
    tamil: 'என் கடிதத்தின் பதிலுக்கு எதிர்பார்க்கச் செய்தாய்',
    tanglish: 'En kadithathin pathilukku ethirpaarkka seithaai',
    english: 'You left me longing for the answer to my letter',
  },
  {
    id: 'v13',
    start: 69.5,
    end: 73.6,
    act: 'longing',
    tamil: 'உன் வார்த்தையால் உடைத்து எறிந்தாய்',
    tanglish: 'Un vaarthaiyaal udaithu erinthaai',
    english: 'With your words, you broke my heart wide open',
  },
  {
    id: 'v14',
    start: 73.6,
    end: 77.6,
    act: 'longing',
    tamil: 'என் கனவைக் கலைத்தாய்',
    tanglish: 'En kanavai kalaithaai',
    english: 'You scattered the dream I held so close',
  },
  {
    id: 'v15',
    start: 77.6,
    end: 82.0,
    act: 'longing',
    tamil: 'எனக்கும் காத்திருப்பதின் வலியைப் புரிய வைத்தாய்',
    tanglish: 'Enakkum kaathirupathin valiyai puriya vaithaai',
    english: 'You taught me too the quiet ache of waiting',
    memoryNote: {
      tag: 'Worth Waiting For',
      caption: 'Even waiting for a tiny message from you feels special.',
    },
  },
  {
    id: 'v16',
    start: 82.0,
    end: 86.5,
    act: 'longing',
    tamil: 'எனக்காக நான் கலங்கிய போதெல்லாம் இருந்தாய்',
    tanglish: 'Enakkaaga naan kalangiya pothellaam irunthaai',
    english: 'Yet every time I broke down, you were still right beside me',
  },
  {
    id: 'hook-1',
    start: 86.5,
    end: 90.6,
    act: 'longing',
    tamil: 'இது தொடராதா?',
    tanglish: 'Ithu thodaraathaa?',
    english: 'Won’t this story keep going?',
  },
  {
    id: 'hook-2',
    start: 90.6,
    end: 95.0,
    act: 'longing',
    tamil: 'இல்லை தொடரக் கூடாதா?',
    tanglish: 'Illai thodara koodaathaa?',
    english: 'Or is it meant never to continue?',
  },
  {
    id: 'solo-guitar',
    start: 95.0,
    end: 104.2,
    act: 'solo',
    tamil: '',
    tanglish: 'Heartstrings in melody…',
    english: 'Let the music speak the love that words hold back',
    isInstrumental: true,
  },
  {
    id: 'solo-trumpet',
    start: 104.2,
    end: 120.5,
    act: 'solo',
    tamil: '',
    tanglish: 'Rising under the starlight…',
    english: 'A sky full of constellations, waiting for one name',
    isInstrumental: true,
  },
  {
    id: 'c1',
    start: 120.5,
    end: 124.8,
    act: 'chorus',
    tamil: 'இல்லை என்றாலும் காத்திருப்பேன்',
    tanglish: 'Illai endraalum kaathiruppen',
    english: 'Even if the answer is no, I will still wait for you',
    memoryNote: {
      tag: 'My Promise',
      caption: 'No matter how time passes, my heart stays right here with you.',
    },
  },
  {
    id: 'c2',
    start: 124.8,
    end: 129.2,
    act: 'chorus',
    tamil: 'உன் நினைவுகளோடு வாழ்ந்திருப்பேன், வாழ்ந்திருப்பேன்',
    tanglish: 'Un ninaivugalodu vaazhnthiruppen, vaazhnthiruppen',
    english: 'I will live wrapped in your memories, always',
  },
  {
    id: 'c3',
    start: 129.2,
    end: 134.0,
    act: 'chorus',
    tamil: 'நீ என் வாழ்க்கையில் வருவாயா என்று தெரியாது',
    tanglish: 'Nee en vaazhkaiyil varuvaayaa endru theriyaathu',
    english: 'I don’t know whether you will walk into my life',
  },
  {
    id: 'c4',
    start: 134.0,
    end: 139.0,
    act: 'chorus',
    tamil: 'ஆனால் என் கண்கள் முழுவதும் உன்னைத் தேடும் இந்த இதயம் மட்டும் மாறாது',
    tanglish: 'Aanaal en kangal muzhuvathum unnai thedum intha idhayam mattum maaraathu',
    english: 'Yet this heart, whose eyes search only for you, will never change',
  },
  {
    id: 'c5',
    start: 139.0,
    end: 143.5,
    act: 'chorus',
    tamil: 'எத்தனை பெயர்கள் என் பாதையில் வந்தாலும்',
    tanglish: 'Ethanai peyargal en paathaiyil vanthaalum',
    english: 'No matter how many names cross my path in this lifetime',
  },
  {
    id: 'c6',
    start: 143.5,
    end: 154.5,
    act: 'chorus',
    tamil: 'என் மனம் உச்சரிக்கும் பெயர் ஒன்றுதான்',
    tanglish: 'En manam ucharikkum peyar ondruthaan',
    english: 'My heart whispers only one name…',
    isHighlightName: true,
  },
  {
    id: 'vow-1',
    start: 154.5,
    end: 159.4,
    act: 'vow',
    tamil: 'உன்னை நான் காதலித்தது ஒரு தருணம் அல்ல',
    tanglish: 'Unnai naan kaadhalithathu oru tharunam alla',
    english: 'Loving you was never just a single fleeting moment',
  },
  {
    id: 'vow-2',
    start: 159.4,
    end: 164.0,
    act: 'vow',
    tamil: 'உன்னை நேசிப்பதே என் ஒவ்வொரு தருணமும்',
    tanglish: 'Unnai nesipathey en ovvoru tharunamum',
    english: 'Loving you is every single moment of my life',
    memoryNote: {
      tag: 'Always You',
      caption: 'Not just a chapter—you are my favorite part of every day.',
    },
  },
  {
    id: 'hum-1',
    start: 164.0,
    end: 172.5,
    act: 'vow',
    tamil: '',
    tanglish: 'Softly humming in your warmth…',
    english: 'Like a quiet embrace under warm candlelight',
    isInstrumental: true,
  },
  {
    id: 'vow-3',
    start: 172.5,
    end: 177.2,
    act: 'vow',
    tamil: 'உன்னை நான் காதலித்தது ஒரு தருணம் அல்ல',
    tanglish: 'Unnai naan kaadhalithathu oru tharunam alla',
    english: 'Loving you was never just a single moment',
  },
  {
    id: 'vow-4',
    start: 177.2,
    end: 182.2,
    act: 'vow',
    tamil: 'உன்னை நேசிப்பதே என் ஒவ்வொரு தருணமும்',
    tanglish: 'Unnai nesipathey en ovvoru tharunamum',
    english: 'Loving you is every single moment of my life',
  },
  {
    id: 'outro',
    start: 182.2,
    end: 200,
    act: 'vow',
    tamil: '',
    tanglish: 'Forever yours, in every heartbeat…',
    english: 'As the final chords fade, your letter is waiting for you',
    isInstrumental: true,
  },
];
