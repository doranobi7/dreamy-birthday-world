/**
 * DREAMY 3D BIRTHDAY WORLD ♡ — CENTRAL CONFIGURATION FILE
 *
 * Customize everything here: name, birthday date, passcode, messages,
 * character hairstyles/outfits/colors, and scene captions.
 *
 * NOTE: The frontend passcode is just a playful birthday gate, not real security.
 * Do not put real or sensitive passwords here.
 */

export type HairstyleType = 'long' | 'bob' | 'ponytail' | 'short' | 'curly';
export type OutfitType = 'princess-dress' | 'cozy-hoodie' | 'cardigan-skirt' | 'casual-jeans';

export interface CharacterConfig {
  label: string;
  skinColor: string;
  hairColor: string;
  hairStyle: HairstyleType;
  outfitStyle: OutfitType;
  outfitPrimaryColor: string;
  outfitSecondaryColor: string;
  shoeColor: string;
  hasCrown?: boolean;
}

export interface SceneNarrative {
  id: number;
  title: string;
  subtitle: string;
  badge: string;
}

export interface GiftBoxItem {
  id: string;
  position: [number, number, number];
  color: string;
  ribbonColor: string;
  title: string;
  message: string;
}

export interface BirthdayConfig {
  // Recipient & Sender
  recipientName: string;
  gateWelcomeName: string;
  birthdayDate: string;

  // Password Gate (placeholder — change to your own before sharing!)
  passcode: string;
  devBypass: boolean;

  // Opening Screen Text
  opening: {
    heading: string;
    subheading: string;
    yesLabel: string;
    laterLabel: string;
    laterReply: string;
  };

  // Password Screen Text
  passwordGate: {
    title: string;
    subtitle: string;
    wrongMessage: string;
    successMessage: string;
    heartFrameCaption: string;
  };

  // Final Birthday Overlay
  finalMessage: {
    headingTemplate: string; // Supports {NAME}
    subtitle: string;
    giftPopupTitle: string;
    giftPopupMessage: string;
  };

  // Two Main Stylized Characters
  characters: {
    birthdayGirl: CharacterConfig;
    giftGiver: CharacterConfig;
  };

  // Interactive Mystery / Gift Boxes along the decoded path
  giftBoxes: GiftBoxItem[];

  // Interactive World Messages
  flowerMessages: string[];
  landmarkMessages: {
    castle: string;
    teddy: string;
    cat: string;
    dragon: string;
    swing: string;
    wishingWell: string;
    hoodies: string;
  };

  // 9 Cinematic Scenes
  scenes: SceneNarrative[];
}

export const BIRTHDAY_CONFIG: BirthdayConfig = {
  recipientName: 'Eda',
  gateWelcomeName: 'Eda',
  birthdayDate: 'Happy Birthday Eda ♡',

  // PLACEHOLDER PASSCODE — Replace "1234" with your chosen digits (supports 0-9, *, #)
  passcode: '1234',
  // Set to true (or open URL with ?dev=1) to skip the intro + password gate while editing
  devBypass: false,

  opening: {
    heading: 'HEY, EDA! ♡',
    subheading: 'Someone has prepared a little 3D world just for you...',
    yesLabel: 'YES, SHOW ME! ♡',
    laterLabel: 'MAYBE LATER',
    laterReply: 'Aww, Teddy is waiting with your gifts! Tap "YES, SHOW ME! ♡" whenever you’re ready 🧸',
  },

  passwordGate: {
    title: 'ENTER THE MAGIC CODE ♡',
    subtitle: 'Unlock your birthday invitation to explore your dreamy 3D world',
    wrongMessage: "Oops! That's not the magic word ♡",
    successMessage: 'Opening your dreamy little world, Eda... ♡',
    heartFrameCaption: 'For Eda ♡',
  },

  finalMessage: {
    headingTemplate: 'HAPPY BIRTHDAY MY PRINCESS BUGU (EDA)! ♡',
    subtitle: 'A little world, made to remind you how special you are.',
    giftPopupTitle: 'A Secret Birthday Wish for Eda 🎁',
    giftPopupMessage:
      'Happy Birthday, my princess Bugu (Eda)! Thank you for being one of the brightest, kindest, and most irreplaceable parts of my life. May every dream you wish for come true! ♡',
  },

  characters: {
    birthdayGirl: {
      label: 'Eda',
      skinColor: '#ffd9c7',
      hairColor: '#261a20',
      hairStyle: 'long',
      outfitStyle: 'princess-dress',
      outfitPrimaryColor: '#ffb7d5',
      outfitSecondaryColor: '#ffffff',
      shoeColor: '#fff5f8',
      hasCrown: true,
    },
    giftGiver: {
      label: 'Bestie',
      skinColor: '#f7cdb8',
      hairColor: '#1f181c',
      hairStyle: 'short',
      outfitStyle: 'casual-jeans',
      outfitPrimaryColor: '#ffffff',
      outfitSecondaryColor: '#4868a8',
      shoeColor: '#f5f5f7',
      hasCrown: false,
    },
  },

  giftBoxes: [
    {
      id: 'box-gate',
      position: [1.65, 0.14, 10.2],
      color: '#ff79b3',
      ribbonColor: '#ffd670',
      title: 'Box #1 — Welcome Note 🌸',
      message: 'Welcome to your birthday island, Eda! Every step on this path hides a tiny wish made just for you ♡',
    },
    {
      id: 'box-castle',
      position: [-1.75, 0.14, -4.4],
      color: '#c89eff',
      ribbonColor: '#ffd670',
      title: 'Box #2 — The Princess Crown 👑',
      message: 'Even an entire pastel castle isn’t as bright as your smile when you’re genuinely happy, Eda! ♡',
    },
    {
      id: 'box-well',
      position: [-5.4, 0.14, -4.6],
      color: '#72d6ff',
      ribbonColor: '#ffffff',
      title: 'Box #3 — Wishing Well Secret ✨',
      message: 'If you ever feel tired or low, remember you never have to carry anything alone. I’m always in your corner ♡',
    },
    {
      id: 'box-picnic',
      position: [-5.6, 0.14, 3.2],
      color: '#ffa8cf',
      ribbonColor: '#ffd670',
      title: 'Box #4 — Cozy Memories 🍰',
      message: 'From silly late-night banter to quiet comfort — every single moment with you is my favorite memory, Eda ♡',
    },
    {
      id: 'box-teddy',
      position: [5.4, 0.14, 6.4],
      color: '#ffd670',
      ribbonColor: '#ff5d9e',
      title: 'Box #5 — Teddy’s Big Hug 🧸',
      message: 'Sending you the biggest, warmest birthday hug! Never stop being creative, sweet, and 100% yourself ♡',
    },
    {
      id: 'box-dragon',
      position: [3.4, 0.14, 2.2],
      color: '#ff9ec7',
      ribbonColor: '#ffffff',
      title: 'Box #6 — Dragon Flight Secret 🐉',
      message: 'May your dreams soar higher than the clouds — and remember I’m always cheering the loudest for you, Bugu! ♡',
    },
    {
      id: 'box-swing',
      position: [5.2, 0.14, -1.8],
      color: '#ff5d9e',
      ribbonColor: '#fff0c2',
      title: 'Box #7 — Starlit Promise 🌙',
      message: 'No matter how many birthdays pass, you will always be deeply special to me. Happy Birthday, Eda! ♡',
    },
    {
      id: 'box-cake',
      position: [2.05, 0.14, 3.35],
      color: '#9d7be8',
      ribbonColor: '#ffd670',
      title: 'Box #8 — Birthday Cake Wish 🎂',
      message: 'Some people feel like friends, some feel like family, and some feel like home — you are all three to me, Princess Eda! ♡',
    },
  ],

  flowerMessages: [
    'You brighten every room you walk into 🌸',
    'Sending you a pocket full of pastel sunshine ✨',
    'Never forget how deeply you are appreciated ♡',
    'Every flower here bloomed just to celebrate you 🌷',
    'Wishing you endless laughter and cozy days 💖',
  ],

  landmarkMessages: {
    castle: 'The Pastel Castle — built for today’s royalty 👑',
    teddy: 'Mr. Teddy guarded your birthday gift all night! 🧸',
    cat: 'Mochi the kitty follows you everywhere on this island 🐱',
    dragon: 'Blossom the pastel dragon loves flying above the clouds! 🐉',
    swing: 'The Crescent-Moon Swing — the coziest spot in the sky 🌙',
    wishingWell: 'Toss a sparkle into the Wishing Well & make a wish! ✨',
    hoodies: 'Matching pastel hoodies waiting on the clothesline 🎀',
  },

  scenes: [
    {
      id: 1,
      badge: 'Chapter 01',
      title: 'The Beginning',
      subtitle: 'Walking together through a blooming pastel garden with butterflies & gentle sparkles.',
    },
    {
      id: 2,
      badge: 'Chapter 02',
      title: 'The Castle',
      subtitle: 'Crossing the wooden bridge toward the pink-turreted castle on the sparkling lake.',
    },
    {
      id: 3,
      badge: 'Chapter 03',
      title: 'The Picnic',
      subtitle: 'Cozy treats, flowers, and warm smiles beneath the giant blossom tree.',
    },
    {
      id: 4,
      badge: 'Chapter 04',
      title: 'The Teddy Surprise',
      subtitle: 'A sweet little teddy bear arrives carrying a glowing birthday present!',
    },
    {
      id: 5,
      badge: 'Chapter 05',
      title: 'Floating Islands',
      subtitle: 'Soaring past dreamy clouds, glowing waterfalls, and sky islands with a pink dragon.',
    },
    {
      id: 6,
      badge: 'Chapter 06',
      title: 'The Magical Swing',
      subtitle: 'Swaying together on the golden crescent-moon swing above the meadow.',
    },
    {
      id: 7,
      badge: 'Chapter 07',
      title: 'The Starry Night',
      subtitle: 'Twilight turns deep lavender as warm paper lanterns rise into the sky.',
    },
    {
      id: 8,
      badge: 'Chapter 08',
      title: 'The Birthday Cake',
      subtitle: 'Eda in her princess dress before her glowing birthday cake — tap to cut the cake! 🎂',
    },
    {
      id: 9,
      badge: 'Finale',
      title: 'Princess Bugu (Eda) ♡',
      subtitle: 'Lightning sparkles, glowing hearts & all my birthday wishes for you!',
    },
  ],
};
