import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/* =====================================================================
   SETTINGS (Cost Optimized, Fast & Hard-Locked Model)
   ===================================================================== */
const MODEL = 'gemini-3.5-flash-lite'; // Hard-locked: sabse fast aur sasta model
const MAX_ROUNDS = 2;                   // 1 single call; fail hone par sirf 1 retry round
const CALL_TIMEOUT_MS = 12000;          // 12 second timeout
const MAX_OUTPUT_TOKENS = 560;          // 1 to 8 lines ke liye proper token cap
const HISTORY_SIZE = 120;               // Server memory: pichhle 120 reviews track honge
const RECENT_WINDOW = 25;               // Lagatar 25-50 reviews me pattern repeat nahi hoga

/* =====================================================================
   BUSINESS PACK  (Client: Chaurang Restaurant — Pure Veg, Sevagram, Wardha)
   Verified Address: Wardha - Sevagram Rd, near Sewagram Police Station,
                     MIDC, Sevagram, Wardha, Maharashtra 442102
   Verified Phone: +91 93596 71363 | Rating: 4.4★ | Price Range: ₹200–400
   Note on Data Verification:
   Google's AI snippet mixed a Dadar Mumbai eatery ("Chaurang" thali/modak)
   with this client's actual restaurant in Sevagram, Wardha (Bamboo-themed
   "चौरंग PURE VEG RESTAURANT" near Sewagram Police Station).
   100% Verified Sevagram, Wardha Menu & Features Used Below:
   1. Paneer Main Course (Vidarbha & Tandoori Specials):
      - Paneer Angara, Paneer Waradi (authentic Vidarbha Waradi spice!),
        Paneer Saoji (pure-veg Saoji gravy!)
   2. Veg Main Course & Handi Specials:
      - Veg Khajana, Veg Diwani Handi, Veg Bauli Handi, Veg Chatpata,
        Kaju Masala, Kaju Curry, Mushroom Masala, Mix Veg,
        Veg Khima Kasturi, Veg Kofta Curry, Veg Anda Curry (pure-veg creamy
        paneer/kofta style), Veg Kolhapuri, Veg Kadhi, Methi Matar Masala,
        Sev Bhaji / Shev Bhaji & Tomato Chutney
   3. Starters, Rice & Breads:
      - Starters: Paneer Tichi, Veg Lollipop, Veg Crispy
      - Rice & Breads: Schezwan Fried Rice, Jeera/Steamed Rice,
        Tawa Paratha & hot Rotis
   4. Bamboo-Crafted Pure-Veg Family Dining Ambience:
      - Warm, rustic bamboo-themed exterior & cozy pure-veg family dining
        near Sewagram Police Station on Wardha-Sevagram Road, MIDC, Wardha
   ===================================================================== */
const OWNER_NAME = process.env.OWNER_NAME || 'Chaurang Restaurant team';
const SHOP_WORD = 'pure-vegetarian family restaurant';
const PRODUCT_WORD = 'Paneer Waradi, Paneer Saoji, Paneer Angara, Veg Diwani Handi, Sev Bhaji, Kaju Masala, Veg Crispy, Veg Lollipop, Schezwan Fried Rice or hot Tawa Paratha';

// Verified Sevagram, Wardha Menu Category groups (MODEL_SERIES):
const MODEL_SERIES = [
  { n: 'paneer|paneer angara|paneer waradi|paneer saoji|waradi|saoji',                     w: 10, variants: [['Paneer Waradi & Paneer Saoji', 5], ['Paneer Angara', 5]] },
  { n: 'veg handi|diwani handi|bauli handi|veg khajana|khima kasturi|kofta|veg anda',      w: 10, variants: [['Veg Diwani Handi & Veg Khajana', 5], ['Veg Bauli Handi & Veg Khima Kasturi', 4]] },
  { n: 'sev bhaji|shev bhaji|kaju masala|kaju curry|mushroom masala|kolhapuri|methi matar',w: 9,  variants: [['Sev Bhaji & Kaju Masala', 5], ['Mushroom Masala & Veg Kolhapuri', 4]] },
  { n: 'starter|paneer tichi|veg lollipop|veg crispy|crispy',                              w: 9,  variants: [['Paneer Tichi & Veg Crispy', 5], ['Veg Lollipop Starter', 4]] },
  { n: 'tawa paratha|paratha|roti|schezwan fried rice|fried rice|rice|kadhi',              w: 8,  variants: [['Hot Tawa Paratha & Veg Kadhi', 4], ['Schezwan Fried Rice', 4]] },
];

// Dedicated Local SEO Keywords covering Sevagram, Wardha, MIDC & Sewagram Police Station
const SEO_KEYWORDS = [
  'best pure veg restaurant in Sevagram Wardha',
  'Chaurang Restaurant Sevagram Wardha',
  'best vegetarian restaurant on Wardha Sevagram Road',
  'Paneer Waradi and Paneer Saoji in Wardha',
  'pure veg family restaurant near Sewagram Police Station',
  'best paneer dishes in MIDC Sevagram Wardha',
  'Sev Bhaji and Kaju Masala in Wardha Maharashtra',
  'Veg Diwani Handi and Veg Khajana in Sevagram',
  'best veg starters and crispy in Wardha',
  'affordable pure veg dining in Sevagram Wardha 442102',
  'Paneer Angara and Tawa Paratha in Wardha',
  'pure vegetarian eatery near Sevagram Wardha',
  'best family dinner restaurant in Wardha Maharashtra',
  'Schezwan Fried Rice and veg starters in Sevagram',
  'top rated pure veg restaurant in Wardha',
  'authentic Vidarbha Waradi and Saoji veg food in Wardha',
  'pure veg restaurant on Wardha Sevagram Road',
  'best vegetarian food spot in MIDC Wardha',
];

const KEYWORD_PLACEMENTS = [
  'in the first half of the review (never as the very first words)',
  'somewhere naturally in the middle of the review',
  'near the end of the review',
  'wherever it blends most naturally into a sentence',
];

// Topics: id, prompt text, aur check regex — 100% verified Sevagram, Wardha menu & experience
const TOPICS = {
  location: {
    id: 'location',
    text: 'the convenient Wardha–Sevagram Road location: easy to spot near Sewagram Police Station in MIDC, Sevagram, Wardha, Maharashtra — a great stop for local families and visitors',
    must: /wardha|sevagram|sewagram|midc|police station|maharashtra|442102|location|road|spot|reach/i,
  },
  paneer_specials: {
    id: 'paneer_specials',
    text: 'signature Paneer Main Course: smoky Paneer Angara, authentic Vidarbha-style Paneer Waradi and spicy pure-veg Paneer Saoji with soft paneer cubes and rich gravy',
    must: /paneer|paneer angara|paneer waradi|paneer saoji|waradi|saoji|gravy|soft|spicy|masala/i,
  },
  veg_handi_mains: {
    id: 'veg_handi_mains',
    text: 'flavourful Veg Main Course & Handis: generous Veg Khajana, Veg Diwani Handi, Veg Bauli Handi, Veg Chatpata, Veg Khima Kasturi, Veg Kofta Curry and Veg Anda Curry (pure veg)',
    must: /veg khajana|diwani handi|bauli handi|handi|chatpata|khima kasturi|kofta|veg anda|mix veg|main course|curry|gravy/i,
  },
  vidarbha_kaju_mushroom: {
    id: 'vidarbha_kaju_mushroom',
    text: 'classic Vidarbha & rich veg curries: homestyle Sev Bhaji (Shev Bhaji), Kaju Masala, Kaju Curry, Mushroom Masala, Veg Kolhapuri, Methi Matar Masala, Veg Kadhi and Tomato Chutney',
    must: /sev bhaji|shev bhaji|kaju|mushroom|kolhapuri|methi matar|kadhi|tomato chutney|curry|taste/i,
  },
  starters_chinese: {
    id: 'starters_chinese',
    text: 'crisp, tasty starters: hot Paneer Tichi, crunchy Veg Lollipop and well-tossed Veg Crispy that start the meal off right',
    must: /starter|starters|paneer tichi|tichi|veg lollipop|lollipop|veg crispy|crispy|crunchy|snack/i,
  },
  breads_rice: {
    id: 'breads_rice',
    text: 'fresh Tawa Parathas and rice: soft, hot Tawa Paratha paired with rich gravies alongside flavourful Schezwan Fried Rice',
    must: /tawa paratha|paratha|roti|bread|schezwan|fried rice|rice|hot|fresh/i,
  },
  bamboo_pure_veg_vibe: {
    id: 'bamboo_pure_veg_vibe',
    text: 'distinctive bamboo-crafted pure-veg ambiance: charming rustic bamboo entrance and clean, peaceful 100% pure-vegetarian family dining space',
    must: /bamboo|pure veg|pure-veg|vegetarian|ambience|ambiance|decor|clean|family|peaceful|vibe|entrance/i,
  },
  pricing_hospitality: {
    id: 'pricing_hospitality',
    text: 'pocket-friendly pricing and polite service: reasonable ₹200–400 range with generous portions, hot serving and courteous staff (do not list exact menu prices)',
    must: /price|pricing|affordable|budget|pocket|reasonable|value|worth|portion|staff|service|polite|friendly/i,
  },
  repeat: {
    id: 'repeat',
    text: 'trusted pure-veg favourite in Sevagram Wardha: visited with family and friends and would gladly return for dinner again',
    must: /again|regular|always|often|repeat|family|friends|recommend|dinner|favourite|favorite/i,
  },
};

// Frontend chaurang-restaurant-wardha/app/page.js ke exact chip labels (strict single-keyword isolation)
const CHIPS = {
  'Paneer Waradi, Saoji & Angara': {
    id: 'chip_paneer',
    text: 'smoky Paneer Angara, Vidarbha-style Paneer Waradi and spicy pure-veg Paneer Saoji',
    must: /paneer|paneer angara|paneer waradi|paneer saoji|waradi|saoji/i,
    forbid: /lollipop|schezwan|fried rice|mushroom|kofta|modak|thali|misal/i,
    strictRule: 'Focus strictly on Paneer Main Course dishes from the menu (Paneer Angara, Paneer Waradi, Paneer Saoji). Do NOT mention Veg Lollipop, Schezwan Fried Rice, Mushroom, or non-menu items.',
    personas: [
      'a Vidarbha spice lover in Wardha who tried Paneer Waradi and Paneer Saoji at Chaurang Restaurant, thrilled by the authentic local masala and soft paneer',
      'a family diner in Sevagram who ordered Paneer Angara with hot Tawa Parathas, warm and genuinely satisfied tone',
    ],
    buyerLines: [
      'You ordered Paneer Waradi and Paneer Angara with hot Tawa Paratha.',
      'You tried Paneer Saoji and Paneer Waradi for dinner here.',
    ],
    openers: [
      'start with trying Paneer Waradi, Paneer Saoji or Paneer Angara at Chaurang Restaurant in Sevagram',
      'start with the authentic Vidarbha spice flavour in their Paneer Waradi and Paneer Saoji',
    ],
    middleFlows: [
      'highlight the smoky aroma of Paneer Angara and the bold, authentic Vidarbha masala in Paneer Waradi and Paneer Saoji with soft fresh paneer',
    ],
    seoKeywords: [
      'Paneer Waradi and Paneer Saoji in Wardha',
      'Paneer Angara and Tawa Paratha in Wardha',
      'best pure veg restaurant in Sevagram Wardha',
      'Chaurang Restaurant Sevagram Wardha',
    ],
  },
  'Veg Handi & Khajana Specials': {
    id: 'chip_veg_handi',
    text: 'rich Veg Khajana, Veg Diwani Handi, Veg Bauli Handi, Veg Chatpata, Veg Khima Kasturi, Veg Kofta Curry and Veg Anda Curry',
    must: /veg khajana|diwani handi|bauli handi|handi|chatpata|khima kasturi|kofta|veg anda|mix veg/i,
    forbid: /lollipop|schezwan|fried rice|sev bhaji|modak|thali|misal/i,
    strictRule: 'Focus strictly on Veg Handi & Main Course specials from the menu (Veg Khajana, Veg Diwani Handi, Veg Bauli Handi, Veg Chatpata, Veg Khima Kasturi, Veg Kofta Curry, Veg Anda Curry, Mix Veg). Do NOT mention Veg Lollipop, Schezwan Fried Rice, or Sev Bhaji.',
    personas: [
      'a pure-veg family in Wardha sharing Veg Diwani Handi and Veg Khajana for dinner, warm and appreciative tone',
      'a diner in Sevagram who tried Veg Bauli Handi and Veg Khima Kasturi, impressed by the rich gravy and generous portions',
    ],
    buyerLines: [
      'You ordered Veg Diwani Handi and Veg Khajana for family dinner.',
      'You tried Veg Bauli Handi, Veg Khima Kasturi and Mix Veg here.',
    ],
    openers: [
      'start with ordering Veg Diwani Handi or Veg Khajana at Chaurang Restaurant',
      'start with how rich and flavourful the Veg Bauli Handi and Veg Khima Kasturi tasted',
    ],
    middleFlows: [
      'mention how generously loaded the Veg Diwani Handi and Veg Khajana were with fresh vegetables and well-balanced spices',
    ],
    seoKeywords: [
      'Veg Diwani Handi and Veg Khajana in Sevagram',
      'best vegetarian restaurant on Wardha Sevagram Road',
      'Chaurang Restaurant Sevagram Wardha',
      'best pure veg restaurant in Sevagram Wardha',
    ],
  },
  'Sev Bhaji, Kaju & Mushroom': {
    id: 'chip_sev_kaju_mushroom',
    text: 'homestyle Sev Bhaji (Shev Bhaji), Kaju Masala, Kaju Curry, Mushroom Masala, Veg Kolhapuri, Methi Matar Masala and Veg Kadhi',
    must: /sev bhaji|shev bhaji|kaju|mushroom|kolhapuri|methi matar|kadhi|tomato chutney/i,
    forbid: /lollipop|schezwan|fried rice|modak|thali|misal/i,
    strictRule: 'Focus strictly on Sev Bhaji / Shev Bhaji, Kaju Masala, Kaju Curry, Mushroom Masala, Veg Kolhapuri, Methi Matar Masala, Veg Kadhi and Tomato Chutney. Do NOT mention Veg Lollipop or Schezwan Fried Rice.',
    personas: [
      'a local resident from Wardha who loves authentic Sev Bhaji and Kaju Masala with hot parathas, grounded and sincere tone',
      'a vegetarian foodie visiting Sevagram who enjoyed Mushroom Masala, Veg Kadhi and Kaju Curry, pleased with the homestyle taste',
    ],
    buyerLines: [
      'You ordered Sev Bhaji and Kaju Masala with hot Tawa Parathas.',
      'You tried Mushroom Masala, Veg Kolhapuri and Veg Kadhi here.',
    ],
    openers: [
      'start with ordering Sev Bhaji, Kaju Masala or Mushroom Masala at Chaurang Restaurant',
      'start with the authentic Vidarbha-style Sev Bhaji and rich Kaju Curry served hot',
    ],
    middleFlows: [
      'highlight the comforting homestyle taste of Sev Bhaji, creamy Kaju Masala and fresh Mushroom Masala paired with hot rotis',
    ],
    seoKeywords: [
      'Sev Bhaji and Kaju Masala in Wardha Maharashtra',
      'best pure veg restaurant in Sevagram Wardha',
      'Chaurang Restaurant Sevagram Wardha',
      'authentic Vidarbha Waradi and Saoji veg food in Wardha',
    ],
  },
  'Paneer Tichi, Lollipop & Crispy': {
    id: 'chip_starters',
    text: 'crunchy pure-veg starters — Paneer Tichi, Veg Lollipop and Veg Crispy',
    must: /paneer tichi|tichi|veg lollipop|lollipop|veg crispy|crispy|starter|starters/i,
    forbid: /sev bhaji|kadhi|kaju curry|modak|thali|misal/i,
    strictRule: 'Focus strictly on Starters from the menu (Paneer Tichi, Veg Lollipop, Veg Crispy). Do NOT mention Sev Bhaji, Veg Kadhi, or Kaju Curry.',
    personas: [
      'a group of friends in Sevagram Wardha starting dinner with Paneer Tichi, Veg Lollipop and Veg Crispy, lively and upbeat tone',
      'a pure-veg foodie who loved how crunchy and non-oily the Veg Crispy and Paneer Tichi turned out',
    ],
    buyerLines: [
      'You ordered Paneer Tichi, Veg Lollipop and Veg Crispy as starters.',
      'You tried their crunchy Veg Crispy and Paneer Tichi with friends.',
    ],
    openers: [
      'start with ordering Paneer Tichi, Veg Lollipop or Veg Crispy at Chaurang Restaurant',
      'start with how crunchy and well-seasoned the Veg Crispy and Paneer Tichi starters tasted',
    ],
    middleFlows: [
      'highlight the crisp texture and bold seasoning on Paneer Tichi, Veg Lollipop and Veg Crispy served piping hot',
    ],
    seoKeywords: [
      'best veg starters and crispy in Wardha',
      'Chaurang Restaurant Sevagram Wardha',
      'best pure veg restaurant in Sevagram Wardha',
      'pure veg family restaurant near Sewagram Police Station',
    ],
  },
  'Tawa Paratha & Schezwan Rice': {
    id: 'chip_breads_rice',
    text: 'fresh hot Tawa Paratha and flavourful Schezwan Fried Rice',
    must: /tawa paratha|paratha|schezwan|fried rice|rice|roti/i,
    forbid: /modak|thali|misal|puran poli/i,
    strictRule: 'Focus strictly on Tawa Paratha, Rotis and Schezwan Fried Rice from the menu. Do NOT mention non-menu items.',
    personas: [
      'a diner in Wardha who loved the soft, freshly made Tawa Parathas and flavourful Schezwan Fried Rice, simple and natural tone',
    ],
    buyerLines: [
      'You ordered hot Tawa Parathas and Schezwan Fried Rice here.',
    ],
    openers: [
      'start with enjoying hot Tawa Parathas and Schezwan Fried Rice at Chaurang Restaurant',
      'start with how fresh and soft the Tawa Parathas were served right off the tawa',
    ],
    middleFlows: [
      'mention how well the soft, layered Tawa Parathas and aromatic Schezwan Fried Rice rounded out the meal',
    ],
    seoKeywords: [
      'Schezwan Fried Rice and veg starters in Sevagram',
      'Paneer Angara and Tawa Paratha in Wardha',
      'Chaurang Restaurant Sevagram Wardha',
    ],
  },
  'Bamboo & Pure-Veg Ambience': {
    id: 'chip_ambience',
    text: 'rustic bamboo-crafted entrance and clean, peaceful 100% pure-vegetarian family dining atmosphere',
    must: /bamboo|pure veg|pure-veg|vegetarian|ambience|ambiance|decor|clean|family|peaceful|vibe|entrance/i,
  },
  'Affordable & Polite Service': {
    id: 'chip_service_value',
    text: 'pocket-friendly pricing, generous portions and warm, polite staff service',
    must: /price|pricing|affordable|budget|pocket|reasonable|value|worth|portion|staff|service|polite|friendly/i,
  },
  'Sevagram Wardha': {
    id: 'chip_location',
    text: 'easy-to-reach location near Sewagram Police Station on Wardha–Sevagram Road, MIDC, Wardha',
    must: /wardha|sevagram|sewagram|midc|police station|maharashtra|location|road|spot/i,
  },
};

const ALL_TOPICS = [
  'location', 'paneer_specials', 'veg_handi_mains', 'vidarbha_kaju_mushroom',
  'starters_chinese', 'breads_rice', 'bamboo_pure_veg_vibe',
  'pricing_hospitality', 'repeat',
];

// Neutral supporting topics safe to pair with ANY dish chip (never introduces another dish category)
const SUPPORTING_TOPICS = [
  'location', 'bamboo_pure_veg_vibe', 'pricing_hospitality', 'repeat',
];

// Socio-Economic Class Matrix (Wardha, Sevagram, MIDC, Nagpur highway & pure-veg family diners)
const PERSONAS = [
  { id: 'wardha_veg_family', cls: 'upper', text: 'a pure-vegetarian family from Wardha dining out for dinner at Chaurang Restaurant in Sevagram, warm and appreciative of the bamboo decor and authentic food' },
  { id: 'sevagram_local', cls: 'mass', text: 'a local resident from Sevagram / MIDC Wardha, speaks plain and natural, short sentences, a little loose grammar is fine' },
  { id: 'vidarbha_foodie', cls: 'middle', text: 'a Vidarbha foodie who loves spicy Paneer Waradi, Paneer Saoji and Sev Bhaji with hot Tawa Parathas, enthusiastic and genuine tone' },
  { id: 'ashram_visitor', cls: 'upper', text: 'a visitor exploring Sevagram Wardha looking for a clean 100% pure-veg restaurant near Sewagram Police Station, relieved and pleased with the food and hygiene' },
  { id: 'friends_dinner', cls: 'middle', text: 'a group of friends sharing Paneer Tichi, Veg Crispy, Veg Diwani Handi and Schezwan Fried Rice, upbeat and casual tone' },
  { id: 'blunt', cls: 'mass', text: 'a straightforward no-nonsense diner, few words, says only what tasted good and felt worth the money' },
  { id: 'regular_diner', cls: 'middle', text: 'a regular guest who visits Chaurang Restaurant on Wardha–Sevagram Road for consistent pure-veg taste and polite service' },
];

const WRITING_STYLES = [
  'neat spelling and proper grammar',
  'casual WhatsApp-style typing, relaxed',
  'all small letters, casual typing, no capital letters',
  'simple and direct everyday typing',
];

const HINGLISH_LEVELS = [
  'mostly Hindi words, only a few English words like pure veg, Paneer Waradi, Paneer Saoji, Veg Crispy, Tawa Paratha, bamboo decor, family',
  'half Hindi, half English words',
  'Hindi grammar but many common English words mixed in',
];

const OPENERS = [
  'start with the dish you ordered (Paneer Waradi, Paneer Saoji, Paneer Angara, Veg Diwani Handi, Sev Bhaji, Kaju Masala or Veg Crispy)',
  'start with noticing the charming bamboo-crafted pure-veg setup on Wardha–Sevagram Road near Sewagram Police Station',
  'start with how fresh and authentic the Vidarbha spices tasted in the gravy',
  'start with dining here with family for a peaceful pure-veg dinner in Sevagram, Wardha',
  'start with the pocket-friendly pricing and warm, attentive service',
  'start in the middle of a thought, casually',
  'start with trying their starters like Paneer Tichi and Veg Lollipop before the main course',
  'start with your plain verdict in your own words',
];

const MIDDLE_FLOWS = [
  'mention how flavourful the Paneer Waradi, Paneer Saoji and smoky Paneer Angara tasted with soft fresh paneer',
  'highlight the generous Veg Diwani Handi, Veg Khajana, Sev Bhaji and Kaju Masala paired with hot Tawa Parathas',
  'describe how crisp and well-seasoned the Paneer Tichi, Veg Lollipop and Veg Crispy starters were',
  'talk about the clean 100% pure-vegetarian bamboo-themed ambiance that feels welcoming for families',
  'focus on the convenient location near Sewagram Police Station in MIDC Sevagram, quick service and budget-friendly value',
];

const ENDINGS = [
  'end with a small heartfelt thanks to the Chaurang Restaurant team',
  'end by saying you would recommend Chaurang Restaurant to pure-veg lovers in Wardha',
  'end by saying you will definitely visit Sevagram again for dinner here',
  'end with a short plain remark about leaving full and satisfied',
  'end with one line about it being a dependable pure-veg restaurant on Wardha–Sevagram Road',
  'just stop naturally after your last point, no wrap-up line',
];

const BUYER_LINES = [
  'You ordered Paneer Waradi, Paneer Angara and hot Tawa Parathas.',
  'You had Veg Diwani Handi, Sev Bhaji and Kaju Masala with family.',
  'You started with Paneer Tichi and Veg Crispy followed by Veg Khajana.',
  'You tried Paneer Saoji, Veg Kadhi and Schezwan Fried Rice here.',
  'You visited for a pure-veg family dinner near Sewagram Police Station.',
];

// 3 length-varied tone samples per language (short, medium, long feel ke liye)
const EXAMPLES = {
  ENGLISH: [
    'Loved the spicy Paneer Waradi and hot Tawa Parathas at Chaurang Restaurant in Sevagram.',
    'Stopped near Sewagram Police Station in Wardha for Veg Diwani Handi, Paneer Angara and Veg Crispy, great pure-veg taste, cozy bamboo decor and very reasonable prices.',
    'Visited Chaurang Restaurant on Wardha–Sevagram Road in MIDC Sevagram with my family for dinner and loved the rustic bamboo-themed pure-veg setup right away. We ordered Paneer Tichi and Veg Crispy to start, followed by Paneer Waradi, Sev Bhaji and soft Tawa Parathas. Every dish came out piping hot with authentic Vidarbha spices without feeling overly oily. Polite staff, generous portions and a really pleasant pure-vegetarian dining spot in Wardha.',
  ],
  HINGLISH: [
    'sevagram wardha me paneer waradi aur tawa paratha ka taste ekdum zabardast mila.',
    'sewagram police station ke paas Chaurang Restaurant me Paneer Angara, Veg Diwani Handi aur Veg Crispy khaya, pure veg khana bahut tasty hai aur bamboo decor bhi achha laga.',
    'wardha sevagram road par midc area me family ke saath dinner ke liye Chaurang Restaurant gaye the aur pure-veg ambience kaafi sukoon bhara laga. Shuruat me Paneer Tichi aur Veg Lollipop mangwaya aur main course me Paneer Saoji, Kaju Masala aur garam Tawa Paratha liya. Masala ka swad ekdum authentic Vidarbha style tha, quantity bhi achhi thi aur service jaldi mil gayi, Wardha me pure veg ke liye best jagah hai.',
  ],
};

/* =====================================================================
   ENGINE  (Master Length Rotation + Single-Keyword Selection + Strict Alignment)
   ===================================================================== */
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const chance = (p) => Math.random() < p;
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
const countWords = (t) => t.trim().split(/\s+/).filter(Boolean).length;

function pickWeighted(items) {
  const total = items.reduce((s, i) => s + i.w, 0);
  let r = Math.random() * total;
  for (const i of items) {
    if ((r -= i.w) <= 0) return i;
  }
  return items[0];
}

function pickModel(recentModels) {
  const flat = [];
  for (const sr of MODEL_SERIES) {
    const total = sr.variants.reduce((a, v) => a + v[1], 0);
    for (const [name, vw] of sr.variants) {
      if (recentModels.includes(name)) continue;
      flat.push({ name, series: sr.n, w: sr.w * (vw / total) });
    }
  }
  return pickWeighted(flat.length ? flat : [{ name: MODEL_SERIES[0].variants[0][0], series: MODEL_SERIES[0].n, w: 1 }]);
}

/* ---- Master Dynamic Length System (1 to 8 Lines · Forced Tier Rotation) ---- */
const LENGTHS = [
  {
    w: 11,
    lines: 1,
    bucket: 'short',
    min: 9,
    max: 15,
    rule: 'STRICTLY ONE short line (1 crisp sentence, 10 to 15 words total). Be super brief and direct.',
  },
  {
    w: 20,
    lines: 2,
    bucket: 'short',
    min: 16,
    max: 24,
    rule: 'STRICTLY TWO short lines (1 to 2 crisp sentences, 17 to 23 words total). Keep it short and punchy.',
  },
  {
    w: 15,
    lines: 3,
    bucket: 'medium',
    min: 26,
    max: 35,
    rule: 'THREE lines (2 natural sentences, 27 to 34 words total).',
  },
  {
    w: 16,
    lines: 4,
    bucket: 'medium',
    min: 37,
    max: 47,
    rule: 'FOUR lines (3 sentences, 38 to 46 words total).',
  },
  {
    w: 11,
    lines: 5,
    bucket: 'medium',
    min: 49,
    max: 60,
    rule: 'FIVE lines (3 to 4 sentences, 50 to 59 words total).',
  },
  {
    w: 12,
    lines: 6,
    bucket: 'long',
    min: 62,
    max: 74,
    rule: 'SIX detailed lines (4 sentences, 63 to 73 words total). Share concrete details about the pure-veg dishes ordered, spice flavour, bamboo ambiance and value.',
  },
  {
    w: 9,
    lines: 7,
    bucket: 'long',
    min: 75,
    max: 88,
    rule: 'SEVEN detailed lines (4 to 5 sentences, 76 to 87 words total). Tell the full dining experience on Wardha–Sevagram Road from the bamboo entrance to the dishes, taste, portions and service.',
  },
  {
    w: 6,
    lines: 8,
    bucket: 'long',
    min: 89,
    max: 105,
    rule: 'EIGHT rich lines (5 to 6 sentences, 90 to 103 words total). Write a thorough heartfelt dining story covering visiting Sevagram Wardha, the pure-veg bamboo setting, exact dishes tried, spice balance, service speed and budget-friendly value.',
  },
];

const SERVER_LENGTHS = [];

function chooseLength(recent, minLines = 1) {
  const history = recent.length ? recent : SERVER_LENGTHS;
  const lastEntries = history.filter((r) => r && r.lines).slice(-3);
  const lastLines = lastEntries.map((r) => r.lines);
  const lastBucket = lastEntries.length
    ? lastEntries[lastEntries.length - 1].bucket ||
      (lastEntries[lastEntries.length - 1].lines <= 2
        ? 'short'
        : lastEntries[lastEntries.length - 1].lines <= 5
          ? 'medium'
          : 'long')
    : null;
  const recentBuckets = lastEntries.slice(-2).map(
    (r) => r.bucket || (r.lines <= 2 ? 'short' : r.lines <= 5 ? 'medium' : 'long')
  );

  let pool = LENGTHS.filter((x) => x.lines >= minLines);

  if (lastBucket) {
    const diffBucket = pool.filter((x) => x.bucket !== lastBucket);
    if (diffBucket.length) pool = diffBucket;
  }

  if (recentBuckets.length === 2 && recentBuckets[0] !== recentBuckets[1]) {
    const thirdBucket = pool.filter((x) => !recentBuckets.includes(x.bucket));
    if (thirdBucket.length && chance(0.82)) {
      pool = thirdBucket;
    }
  }

  const freshLines = pool.filter((x) => !lastLines.includes(x.lines));
  if (freshLines.length) pool = freshLines;

  return pickWeighted(pool);
}

function choosePersona(recent) {
  const lastVoices = recent.map((r) => r.voice).filter(Boolean).slice(-12);
  const lastClass = recent.map((r) => r.cls).filter(Boolean).slice(-2);

  let pool = PERSONAS.filter((v) => !lastVoices.includes(v.id));
  if (lastClass.length === 2 && lastClass[0] === lastClass[1]) {
    const diffClass = pool.filter((v) => v.cls !== lastClass[1]);
    if (diffClass.length) pool = diffClass;
  }
  return pick(pool.length ? pool : PERSONAS);
}

function chooseTopic(recent) {
  const last = recent.map((r) => r.topic).filter(Boolean).slice(-12);
  const pool = ALL_TOPICS.filter((t) => !last.includes(t));
  return TOPICS[pick(pool.length ? pool : ALL_TOPICS)];
}

// Single-keyword selection only: sirf chuna hua 1 keyword hi process hoga
function chosenChips(body) {
  const labels = Array.isArray(body.selectedChips) ? body.selectedChips : [];
  const valid = labels.filter((l) => typeof l === 'string' && CHIPS[l]).slice(0, 1);
  return valid.map((l) => ({ label: l, ...CHIPS[l] }));
}

function chooseFrom(list, key, recent, n = 8) {
  const last = recent.map((r) => r[key]).filter((v) => v !== undefined && v !== null).slice(-n);
  const pool = list.filter((x) => !last.includes(x));
  return pick(pool.length ? pool : list);
}

const SERVER_KWS = [];

function chooseKeyword(recent, allowedList = SEO_KEYWORDS) {
  let used = recent.map((r) => r.seo).filter(Boolean).slice(-15);
  if (!used.length) used = SERVER_KWS.slice(-15);
  const pool = allowedList.filter((k) => !used.includes(k));
  return pick(pool.length ? pool : allowedList);
}

const BANNED_OPENINGS = [
  'Great', 'Best', 'Amazing', 'Excellent', 'Highly recommend', 'Bhai', 'Superb', 'Awesome', 'The staff here',
  'Outstanding', 'Fantastic', 'Wonderful', 'Perfect', 'Must visit', 'Trust me',
];

const AI_PHRASES = /seamless|hassle[- ]free|top[- ]notch|look no further|go-to|game[- ]changer|one[- ]stop|unparalleled|exceptional|impeccable|commendable|must[- ]visit|highly recommended|hands down|truly|delighted|kudos|—|–/i;

const DANGLING = new Set([
  'to', 'aur', 'ki', 'ke', 'ka', 'se', 'me', 'mein', 'par', 'pe', 'ko', 'toh',
  'and', 'but', 'the', 'a', 'an', 'of', 'in', 'on', 'for', 'with', 'at', 'that',
  'so', 'if', 'or', 'because', 'jo', 'jab', 'agar', 'lekin', 'ya', 'jaise', 'kyunki',
]);

const HINDI_WORDS = new Set([
  'hai', 'hain', 'nahi', 'nahin', 'bahut', 'bohot', 'bhot', 'mera', 'meri', 'mere', 'mujhe', 'hume',
  'aur', 'ki', 'ke', 'ka', 'ko', 'se', 'par', 'pe', 'tha', 'thi', 'kiya', 'mila', 'mil', 'gaya', 'gayi',
  'liya', 'wala', 'wale', 'jo', 'kaafi', 'accha', 'acha', 'achha', 'sach', 'yahan', 'yaha', 'kar', 'karke', 'raha',
  'rahe', 'rahi', 'laga', 'lagi', 'bilkul', 'ekdum', 'sab', 'kuch', 'koi', 'phir', 'fir', 'bhi', 'toh', 'lekin',
  'isliye', 'abhi', 'dekh', 'dekha', 'diya', 'dikhaya', 'samjhaya', 'sahi', 'khana', 'jagah', 'aap', 'aapne',
  'paise', 'kam', 'jyada', 'zyada', 'badhiya', 'mast', 'yaar', 'mein', 'yeh', 'ye', 'woh', 'wo', 'ne', 'hu', 'hun', 'tak', 'wahan', 'sabse',
]);

const KW_STOP_WORDS = new Set([
  'chaurang', 'restaurant', 'sevagram', 'sewagram', 'wardha', 'midc', 'road', 'maharashtra',
  'pure', 'veg', 'vegetarian', 'paneer', 'best', 'near', 'in', 'and', 'for',
]);

/* ------------------ Memory & 120-Review Anti-Repetition ------------------ */
const HISTORY = [];
const HITS = new Map();

const openingOf = (text) => text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean).slice(0, 3).join(' ');
const wordSet = (t) =>
  new Set(
    t
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !KW_STOP_WORDS.has(w))
  );

function tooSimilar(text, recentOpenings) {
  const open = openingOf(text);
  if (recentOpenings.includes(open)) return true;
  const ws = wordSet(text);
  for (const h of HISTORY) {
    if (h.open === open) return true;
    if (ws.size < 7 || h.ws.size < 7) continue;
    let inter = 0;
    for (const w of ws) if (h.ws.has(w)) inter++;
    const union = ws.size + h.ws.size - inter || 1;
    if (inter / union > 0.36) return true;
  }
  return false;
}

function remember(text) {
  HISTORY.push({ open: openingOf(text), ws: wordSet(text) });
  while (HISTORY.length > HISTORY_SIZE) HISTORY.shift();
}

function rateLimited(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const arr = (HITS.get(ip) || []).filter((t) => now - t < 5 * 60 * 1000);
  arr.push(now);
  HITS.set(ip, arr);
  if (HITS.size > 2000) {
    for (const [k, v] of HITS) if (!v.some((t) => now - t < 5 * 60 * 1000)) HITS.delete(k);
  }
  return arr.length > 35;
}

/* ------------------ Auto-Repair & Cleaning Pipeline ------------------ */
function scrubRobotic(text) {
  const startedUpper = /^[A-Z]/.test(text);
  let t = text
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\btruly\s+/gi, '')
    .replace(/\bseamless(ly)?\b/gi, (m, ly) => (ly ? 'smoothly' : 'smooth'))
    .replace(/\bhassle[- ]free\b/gi, 'easy')
    .replace(/\btop[- ]notch\b/gi, 'very good')
    .replace(/\bexceptional(ly)?\b/gi, (m, ly) => (ly ? 'very' : 'very good'))
    .replace(/\bimpeccabl(e|y)\b/gi, (m, e) => (e === 'y' ? 'very well' : 'very good'))
    .replace(/\bcommendable\b/gi, 'good')
    .replace(/\bunparalleled\b/gi, 'very good')
    .replace(/\bgo-to\b/gi, 'favourite')
    .replace(/\bgame[- ]changer\b/gi, 'big plus')
    .replace(/\bone[- ]stop\b/gi, 'complete')
    .replace(/\bmust[- ]visit\b/gi, 'worth visiting')
    .replace(/\bhighly recommended\b/gi, 'recommended')
    .replace(/\bhands down,?\s*/gi, '')
    .replace(/\bdelighted\b/gi, 'happy')
    .replace(/\bkudos( to)?\b/gi, (m, to) => (to ? 'thanks to' : 'thanks'));
  t = t.replace(/\s{2,}/g, ' ').replace(/\s+([.,])/g, '$1').trim();
  if (startedUpper && /^[a-z]/.test(t)) t = t[0].toUpperCase() + t.slice(1);
  return t;
}

function cleanReview(text, useFullStop) {
  let t = text
    .replace(/[*#]/g, '')
    .replace(/^["'`\s]+|["'`\s]+$/g, '')
    .replace(/\s*\n+\s*/g, ' ')
    .replace(/[—–]/g, ', ');

  if (useFullStop) {
    t = t
      .replace(/!+/g, '.')
      .replace(/\.{2,}|…/g, '.')
      .replace(/\s+([.,])/g, '$1')
      .replace(/\.(?=[A-Za-z])/g, '. ')
      .replace(/\.\s*\./g, '.')
      .replace(/,\s*\./g, '.');
  } else {
    t = t
      .replace(/!+/g, ',')
      .replace(/\.{2,}|…/g, ' ')
      .replace(/\.\s+/g, ', ')
      .replace(/\.+$/g, '');
  }

  return t
    .replace(/,\s*,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function fixCutOff(text) {
  let parts = text.trim().replace(/[,\-\s]+$/g, '').split(/\s+/);
  while (parts.length > 5) {
    const last = parts[parts.length - 1].toLowerCase().replace(/[^a-z]/g, '');
    if (!DANGLING.has(last)) break;
    parts.pop();
    parts = parts.join(' ').replace(/[,\-\s]+$/g, '').split(/\s+/);
  }
  return parts.join(' ');
}

function trimToLimit(text, maxWords, stillOk) {
  const m = text.match(/^([\s\S]*?)([\s\uFE0F\u200D\p{Extended_Pictographic}]*)$/u);
  const core = m ? m[1].trim() : text;
  const tail = m ? m[2].trim() : '';
  const sentences = core.split(/(?<=[.,])\s+/).filter(Boolean);

  while (countWords(sentences.join(' ')) > maxWords && sentences.length > 2) {
    let removed = false;
    for (let i = sentences.length - 1; i >= 1; i--) {
      const test = sentences.filter((_, j) => j !== i).join(' ');
      if (!stillOk(test)) continue;
      sentences.splice(i, 1);
      removed = true;
      break;
    }
    if (!removed) break;
  }
  const out = sentences.join(' ');
  return tail ? `${out} ${tail}` : out;
}

function finalizeReview(text, useFullStop) {
  const m = text.match(/^([\s\S]*?)([\s\p{Extended_Pictographic}\uFE0F\u200D]*)$/u);
  let core = (m ? m[1] : text).replace(/[,;:\-\s]+$/g, '').trim();
  const tail = (m ? m[2] : '').replace(/\s+/g, '');

  if (useFullStop) {
    if (!/\.$/.test(core)) core += '.';
  } else {
    core = core.replace(/\.+$/g, '').trim();
  }
  return tail ? `${core} ${tail}` : core;
}

function looksCutOff(text) {
  const last = text.split(/\s+/).pop().toLowerCase().replace(/[^a-z]/g, '');
  return DANGLING.has(last) || /[,\-]$/.test(text.trim());
}

function hindiCount(text) {
  return text.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((w) => HINDI_WORDS.has(w)).length;
}

function languageOk(text, language, words) {
  const h = hindiCount(text);
  if (language === 'HINGLISH') return h >= Math.max(2, Math.floor(words * 0.18));
  return h <= 2;
}

function startsBanned(text) {
  const t = text.trim().toLowerCase();
  return BANNED_OPENINGS.some((b) => t.startsWith(b.toLowerCase()));
}

/* ------------------ Compressed Prompt Builder (Menu-Locked + Length-Aware) ------------------ */
function buildPrompt(body, recent) {
  const language = body.language === 'HINGLISH' ? 'HINGLISH' : 'ENGLISH';
  const businessName = String(body.businessName || 'Chaurang Restaurant').slice(0, 120);
  const category = String(body.category || 'PURE-VEGETARIAN FAMILY RESTAURANT IN SEVAGRAM, WARDHA').slice(0, 200);
  const description = String(
    body.description ||
      'Pure-vegetarian family restaurant with rustic bamboo-crafted decor on Wardha - Sevagram Rd, near Sewagram Police Station, MIDC, Sevagram, Wardha, Maharashtra, known for Paneer Angara, Paneer Waradi, Paneer Saoji, Veg Khajana, Veg Diwani Handi, Veg Bauli Handi, Sev Bhaji, Kaju Masala, Mushroom Masala, Paneer Tichi, Veg Lollipop, Veg Crispy, Schezwan Fried Rice and hot Tawa Paratha.'
  ).slice(0, 600);
  const city = String(body.city || 'Sevagram, Wardha, Maharashtra').slice(0, 120);

  const recentModels = recent.map((r) => r.model).filter(Boolean).slice(-6);
  const chips = chosenChips(body);
  const activeChip = chips[0] || null;
  const isDishChip = Boolean(activeChip && activeChip.strictRule);

  const length = chooseLength(recent, 1);
  const isShort = length.bucket === 'short';
  const isLong = length.bucket === 'long';

  const picked = !isDishChip && !isShort && chance(0.58) ? pickModel(recentModels) : null;
  const model = picked ? picked.name : null;

  const persona = isDishChip
    ? { id: `chip_${activeChip.id}`, cls: 'upper', text: pick(activeChip.personas) }
    : choosePersona(recent);

  const primaryTopic = activeChip
    ? { id: activeChip.id, text: activeChip.text, must: activeChip.must, forbid: activeChip.forbid || null }
    : chooseTopic(recent);
  const extraChips = [];

  let bonusTopic = null;
  let secondBonusTopic = null;
  if (length.lines >= 4 && (isLong || chance(0.65))) {
    const bonusPool = isDishChip ? SUPPORTING_TOPICS : ALL_TOPICS;
    const recentTopics = recent.map((r) => r.topic).filter(Boolean).slice(-12);
    const freshPool = bonusPool.filter((t) => t !== primaryTopic.id && !recentTopics.includes(t));
    const candidateKey = pick(freshPool.length ? freshPool : bonusPool.filter((t) => t !== primaryTopic.id));
    if (candidateKey && TOPICS[candidateKey]) bonusTopic = TOPICS[candidateKey];

    if (isLong) {
      const secondPool = SUPPORTING_TOPICS.filter(
        (t) => t !== primaryTopic.id && (!bonusTopic || t !== bonusTopic.id)
      );
      const secondKey = pick(secondPool);
      if (secondKey && TOPICS[secondKey]) secondBonusTopic = TOPICS[secondKey];
    }
  }

  const opener = isDishChip
    ? pick(activeChip.openers)
    : chooseFrom(OPENERS, 'opener', recent, 9);
  const middleFlow = isDishChip
    ? pick(activeChip.middleFlows)
    : chooseFrom(MIDDLE_FLOWS, 'mid', recent, 5);
  const ending = chooseFrom(ENDINGS, 'ending', recent, 5);

  const hasSpellingSlip = chance(0.10);
  const style = hasSpellingSlip
    ? 'casual WhatsApp typing with 1 or 2 natural human spelling slips (like real diners typing fast on phone)'
    : pick(WRITING_STYLES);
  const useFullStop = chance(0.80);
  const hinglishLevel = pick(HINGLISH_LEVELS);
  const buyerLine = isShort
    ? ''
    : isDishChip
      ? pick(activeChip.buyerLines) + ' '
      : length.lines >= 3 && chance(0.5)
        ? pick(BUYER_LINES) + ' '
        : '';

  const mentionName = length.lines >= 3 && chance(0.45);
  const mentionStaff = false;
  const useEmoji = chance(0.08);

  const includeSeo = length.lines >= 2;
  const seo = chooseKeyword(recent, isDishChip ? activeChip.seoKeywords : SEO_KEYWORDS);
  const kwPlacement = pick(KEYWORD_PLACEMENTS);

  const languageBlock =
    language === 'HINGLISH'
      ? `LANGUAGE: HINGLISH = Hindi sentences typed in Roman/English letters like a Wardha / Vidarbha diner on WhatsApp. Level: ${hinglishLevel}. Hindi grammar (hai, tha, kiya, mila, nahi, bahut, aur, ke liye). Dish/menu/SEO words can stay in English. Never write a full English sentence. No Devanagari.`
      : `LANGUAGE: Simple natural Indian English. Do not use Hindi words.`;

  const examples = shuffle(EXAMPLES[language]).map((e) => `- ${e}`).join('\n');

  const punctuationRule = useFullStop
    ? `- FULL STOPS: End every sentence with a full stop (.) and end the review with a full stop (.). No exclamation marks or dashes.`
    : `- NO FULL STOPS: Do NOT use a full stop (.) anywhere. Use commas, "aur"/"and", or natural flow.`;

  const prompt = `${languageBlock}

You are ${persona.text}. ${buyerLine}You dined at this ${SHOP_WORD} for ${isDishChip ? activeChip.text : PRODUCT_WORD} and are writing a Google Maps review.
Business: ${businessName} (${city}) | ${category}
About: ${description}

Tone samples (feel only, never copy words/structure):
${examples}

THIS REVIEW:
- TARGET LENGTH (CRITICAL — DO NOT IGNORE): ${length.rule} You MUST stay strictly within ${length.min} to ${length.max} words.
- Main topic: ${primaryTopic.text}.
${isDishChip ? `- STRICT MENU BOUNDARY: ${activeChip.strictRule}` : ''}
${bonusTopic ? `- Also weave in a natural mention of ${bonusTopic.text}.` : '- Keep it focused strictly on the main topic.'}
${secondBonusTopic ? `- Since this is a longer review, also naturally touch on ${secondBonusTopic.text}.` : ''}
- Style: ${style}.
- Opening: ${opener}.
${length.lines >= 4 ? `- Middle flow: ${middleFlow}.` : ''}
${length.lines >= 3 ? `- Ending: ${ending}.` : '- Stop immediately after the short point — no extra wrap-up sentence.'}
${includeSeo ? `- SEO KEYWORD (MANDATORY): Naturally include the phrase "${seo}" ${kwPlacement}.` : '- Keep it ultra-brief; no need to force a long keyword phrase.'}
${mentionName ? `- Mention "Chaurang Restaurant" or "Chaurang" once naturally.` : '- Do not repeat the full restaurant name.'}
${model ? `- You may mention ${model}.` : ''}
${mentionStaff ? `- Mention "${OWNER_NAME}" once naturally.` : '- Do not name any person.'}
${useEmoji ? '- One emoji at the very end is allowed.' : '- No emojis.'}

RULES:
- ONE single paragraph. No line breaks, bullets, or title.
${punctuationRule}
- Never start with: ${BANNED_OPENINGS.join(', ')}.
- Sound like a real human diner praising from the heart, not an ad. No hashtags, slogans, keyword stuffing, or heavy marketing words.
- STRICT 100% PURE-VEG & SEVAGRAM WARDHA MENU ACCURACY: Only mention verified pure-veg items from this Sevagram, Wardha menu (Paneer Angara, Paneer Waradi, Paneer Saoji, Veg Khajana, Veg Diwani Handi, Veg Bauli Handi, Veg Chatpata, Kaju Masala, Kaju Curry, Mushroom Masala, Mix Veg, Veg Khima Kasturi, Veg Kofta Curry, Veg Anda Curry, Veg Kolhapuri, Veg Kadhi, Methi Matar Masala, Sev Bhaji / Shev Bhaji, Tomato Chutney, Paneer Tichi, Veg Lollipop, Veg Crispy, Schezwan Fried Rice, Tawa Paratha). NEVER mention chicken, mutton, fish, biryani, Dadar Mumbai, modaks, puran poli, or misal pav.
- No fake facts: no other restaurant names, no exact rupee menu prices (like ₹340 or ₹290), no fake discount percentages.
- Complete thought only. Output ONLY the review text.`;

  return { prompt, length, persona, topic: primaryTopic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop };
}

async function callGemini(apiKey, payload, signal) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    }
  );
  const data = await res.json();
  return { res, data };
}

/* ------------------ Single-Shot Attempt + Auto-Repair ------------------ */
async function attempt(apiKey, body, recent, signal, strict = true) {
  const built = buildPrompt(body, recent);
  const { prompt, length, persona, topic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop } = built;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: `Write the review for ${body.businessName || 'Chaurang Restaurant'} now.` }] }],
    systemInstruction: { parts: [{ text: prompt }] },
    generationConfig: {
      temperature: 1.0,
      topP: 0.95,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
    },
  };

  try {
    const { res, data } = await callGemini(apiKey, payload, signal);
    if (!res.ok) return { ok: false, error: data?.error?.message || 'Gemini API request failed.' };

    const candidate = data.candidates?.[0];
    const parts = candidate?.content?.parts || [];
    const raw = parts.filter((p) => !p.thought).map((p) => p.text || '').join('');
    const usage = data.usageMetadata;

    if (!raw.trim()) return { ok: false, error: 'Empty response from Gemini.' };
    if (candidate?.finishReason === 'MAX_TOKENS') return { ok: false, error: 'Response was cut off.' };

    let review = scrubRobotic(raw);
    review = fixCutOff(cleanReview(review, useFullStop));
    if (looksCutOff(review)) return { ok: false, error: 'Review ended mid-sentence.' };

    const stillOk = (t) => topic.must.test(t) && extraChips.every((c) => c.must.test(t));

    let words = countWords(review);
    if (words > length.max + 4) {
      review = trimToLimit(review, length.max + 2, stillOk);
      words = countWords(review);
    }

    review = finalizeReview(review, useFullStop);
    words = countWords(review);

    const maxPad = length.bucket === 'short' ? (strict ? 3 : 6) : (strict ? 7 : 14);
    const minFactor = length.bucket === 'long' ? (strict ? 0.82 : 0.72) : (strict ? 0.78 : 0.68);
    const maxAllowed = length.max + maxPad;
    const minAllowed = Math.max(7, Math.floor(length.min * minFactor));

    if (words > maxAllowed) return { ok: false, error: 'Review too long for target length.' };
    if (words < minAllowed) return { ok: false, error: 'Review too short for target length.' };
    if (/[\u0900-\u097F]/.test(review)) return { ok: false, error: 'Devanagari used.' };
    if (AI_PHRASES.test(review)) return { ok: false, error: 'Robotic phrase used.' };
    if (startsBanned(review)) return { ok: false, error: 'Banned opening used.' };
    if (!languageOk(review, language, words)) return { ok: false, error: 'Wrong language style.' };
    if (!topic.must.test(review)) return { ok: false, error: 'Review missed the selected topic.' };
    if (topic.forbid && topic.forbid.test(review)) return { ok: false, error: 'Review mentioned an unrelated dish.' };
    if (/\b(chicken|mutton|fish|pork|beef|biryani|dadar|mumbai|modak|puran poli|misal pav)\b/i.test(review)) {
      return { ok: false, error: 'Mentioned non-veg or unrelated location item.' };
    }
    if (extraChips.some((c) => !c.must.test(review))) return { ok: false, error: 'Review missed a selected keyword.' };

    const recentOpenings = recent.map((r) => r.open).filter(Boolean);
    if (tooSimilar(review, recentOpenings)) return { ok: false, error: 'Too similar to an earlier review.' };

    return {
      ok: true,
      review,
      usage,
      meta: {
        lines: length.lines,
        bucket: length.bucket,
        voice: persona.id,
        cls: persona.cls,
        topic: topic.id,
        opener,
        mid: middleFlow,
        ending,
        seo,
        model: model || null,
        open: openingOf(review),
      },
    };
  } catch (e) {
    return {
      ok: false,
      error: e?.name === 'AbortError' ? 'Request timed out.' : e?.message || 'Request failed.',
    };
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'API Key not configured.' }, { status: 500 });
    }
    if (rateLimited(request)) {
      return NextResponse.json({ error: 'Too many requests. Please wait a minute.' }, { status: 429 });
    }

    const recent = (Array.isArray(body.recentLengths) ? body.recentLengths : [])
      .filter((r) => r && typeof r === 'object')
      .slice(-RECENT_WINDOW);

    let lastError = 'Failed to generate review draft.';

    for (let round = 0; round < MAX_ROUNDS; round++) {
      const strict = round === 0;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CALL_TIMEOUT_MS);

      const result = await attempt(apiKey, body, recent, controller.signal, strict);
      clearTimeout(timer);

      if (result.ok) {
        remember(result.review);
        SERVER_KWS.push(result.meta.seo);
        while (SERVER_KWS.length > SEO_KEYWORDS.length) SERVER_KWS.shift();
        SERVER_LENGTHS.push({ lines: result.meta.lines, bucket: result.meta.bucket });
        while (SERVER_LENGTHS.length > RECENT_WINDOW) SERVER_LENGTHS.shift();

        if (result.usage) {
          console.log(
            `[API Cost] ${MODEL} | In: ${result.usage.promptTokenCount} | Out: ${result.usage.candidatesTokenCount} | Total: ${result.usage.totalTokenCount}`
          );
        }
        return NextResponse.json({ review: result.review, meta: result.meta });
      }
      lastError = result.error;
    }

    throw new Error(lastError);
  } catch (error) {
    console.error('API Review Generation Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate review draft.' },
      { status: 500 }
    );
  }
}
