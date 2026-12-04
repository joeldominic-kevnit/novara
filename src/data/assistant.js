/**
 * Novara guided assistant — knowledge base.
 *
 * Runs entirely in the browser: no AI service, no API keys, no running cost.
 * Every answer below is written from the site's own pages, so the assistant
 * never says anything the website doesn't. Edit freely:
 *
 *   say      paragraphs of the reply (plain text)
 *   links    [{ label, href }] shown as buttons under the reply
 *   options  quick replies: [label, nodeId]  (nodeId may also be an action:
 *            'whatsapp', or 'lead:<Market>' to start the search for a market)
 *   keywords words/phrases that route a typed question to this topic
 *   weight   optional (default 1): favours specific topics over general ones
 */

/** WhatsApp number in international format, digits only (India +91). */
export const WHATSAPP_NUMBER = '917624998211';
export const WHATSAPP_DISPLAY = '+91 76249 98211';
export const EMAIL = 'novararealestateholding@gmail.com';

const DISCLAIMER =
  'This is general information, not legal, tax or financial advice. Property values and rental income can go down as well as up, and no return is guaranteed.';

const MENU = ['Main menu', 'start'];
const START_OPTIONS = [
  ['Start my property search', 'lead'],
  ['Explore our markets', 'markets'],
  ['How buying works', 'howbuy'],
  ['Chat on WhatsApp', 'whatsapp'],
];
const TEAM = ['Talk to our team', 'team'];

export const NODES = {
  start: {
    say: [
      'Hello, and welcome to Novara Real Estate. I’m Novara’s virtual assistant.',
      'I can help you explore property in Dubai, Bangalore and South Africa, explain how buying works, and connect you with our team. What would you like to do?',
    ],
    options: [
      ['Start my property search', 'lead'],
      ['Explore our markets', 'markets'],
      ['How buying works', 'howbuy'],
      ['Why Invest in Dubai (PDF)', 'pdf'],
      ['Chat on WhatsApp', 'whatsapp'],
    ],
  },

  markets: {
    say: ['Which market would you like to explore?'],
    options: [
      ['Dubai', 'dubai'],
      ['Bangalore', 'bangalore'],
      ['South Africa', 'southafrica'],
      ['Compare the three', 'compare'],
    ],
    keywords: ['market', 'markets', 'where', 'locations', 'countries', 'cities'],
  },

  /* ------------------------------------------------------------ Dubai -- */
  dubai: {
    say: [
      'Dubai is a global city open to international buyers. The market spans city apartments, beachfront villas, ready homes and off-plan developments sold ahead of construction.',
      'Communities we focus on include Downtown Dubai, Business Bay, Dubai Marina, Palm Jumeirah, Dubai Hills Estate and Jumeirah Village Circle. Our Dubai office is in Business Bay.',
    ],
    links: [{ label: 'Dubai Real Estate', href: '/dubai/' }],
    options: [
      ['How buying works in Dubai', 'buy-dubai'],
      ['Property types', 'types-dubai'],
      ['Why Invest in Dubai (PDF)', 'pdf'],
      ['Search in Dubai', 'lead:Dubai'],
    ],
    keywords: ['dubai', 'uae', 'emirates', 'downtown', 'business bay', 'marina', 'palm', 'jumeirah', 'dubai hills', 'jvc'],
  },
  'types-dubai': {
    say: [
      'In Dubai we source four kinds of property:',
      '• Off-plan — buy before completion, usually on a staged payment plan.\n• Ready — completed homes you can view, move into or let straight away.\n• Luxury — branded residences, penthouses, waterfront and island villas.\n• Commercial — offices, retail units and commercial floors.',
    ],
    links: [{ label: 'Dubai property types', href: '/dubai/#property-types' }],
    options: [['Off-plan explained', 'offplan'], ['Search in Dubai', 'lead:Dubai'], MENU],
  },
  'buy-dubai': {
    say: [
      'How buying in Dubai works, in brief:',
      '• Foreign nationals can buy freehold property in areas designated by the Government of Dubai.\n• Sales are registered with the Dubai Land Department (DLD), which issues the title deed.\n• Off-plan projects are registered with RERA, and buyer payments go into a regulated project escrow account.\n• Budget for registration fees, agency fees and annual service charges on top of the price.\n• Mortgages are available to residents and, in some cases, non-residents, subject to each lender’s criteria.',
      DISCLAIMER,
    ],
    links: [{ label: 'Dubai ownership framework', href: '/dubai/#framework-title' }],
    options: [['Residence visas', 'visa'], ['Search in Dubai', 'lead:Dubai'], TEAM],
    keywords: ['freehold', 'dld', 'land department', 'title deed', 'escrow', 'foreigner dubai', 'buy in dubai', 'buying in dubai'],
  },
  visa: {
    weight: 2,
    say: [
      'Owning property in Dubai can support eligibility for certain UAE residence visas, subject to criteria set by the authorities — and those criteria can change.',
      'We recommend confirming the current requirements with the official authorities or a qualified adviser before relying on a visa outcome.',
    ],
    options: [['How buying works in Dubai', 'buy-dubai'], TEAM, MENU],
    keywords: ['visa', 'golden visa', 'residence', 'residency'],
  },

  /* -------------------------------------------------------- Bangalore -- */
  bangalore: {
    say: [
      'Bangalore (Bengaluru) is one of India’s leading centres for technology, research and start-ups. Its property market ranges from apartment communities on the technology corridors to villas, plotted layouts and commercial space.',
      'Neighbourhoods we focus on include Whitefield, Sarjapur Road, Electronic City, Hebbal, North Bangalore and Koramangala, where our Bangalore office is.',
    ],
    links: [{ label: 'Bangalore Real Estate', href: '/bangalore/' }],
    options: [
      ['How buying works in Bangalore', 'buy-bangalore'],
      ['Buying as an NRI', 'nri'],
      ['Property types', 'types-bangalore'],
      ['Search in Bangalore', 'lead:Bangalore'],
    ],
    keywords: ['bangalore', 'bengaluru', 'india', 'karnataka', 'whitefield', 'sarjapur', 'electronic city', 'hebbal', 'koramangala', 'north bangalore'],
  },
  'types-bangalore': {
    say: [
      'In Bangalore we source:',
      '• Apartments and gated communities near the employment corridors.\n• Villas, row houses and plots in approved layouts.\n• Under-construction projects registered with K-RERA.\n• Commercial space — offices, retail and commercial units.',
    ],
    links: [{ label: 'Bangalore property types', href: '/bangalore/#property-types' }],
    options: [['Search in Bangalore', 'lead:Bangalore'], ['Essential checks', 'buy-bangalore'], MENU],
  },
  'buy-bangalore': {
    say: [
      'Essential checks when buying in Bangalore:',
      '• Confirm the project’s K-RERA registration.\n• Verify clear title and get an encumbrance certificate through an independent lawyer.\n• Check building plan sanctions, layout approvals and, for completed buildings, occupancy documents.\n• Confirm Khata status and that property taxes are paid.\n• Budget for stamp duty, registration charges, taxes and maintenance deposits.',
      DISCLAIMER,
    ],
    links: [{ label: 'Bangalore checklist', href: '/bangalore/#checks-title' }],
    options: [['Buying as an NRI', 'nri'], ['Search in Bangalore', 'lead:Bangalore'], TEAM],
    keywords: ['rera', 'k-rera', 'khata', 'encumbrance', 'title', 'stamp duty', 'buy in bangalore', 'buying in bangalore'],
  },
  nri: {
    weight: 4,
    say: [
      'Non-Resident Indians (NRIs) and Overseas Citizens of India (OCIs) can generally buy residential and commercial property in India, subject to FEMA regulations.',
      'They generally cannot buy agricultural land, plantation property or farmhouses without specific approval. Please seek advice on FEMA and tax rules for your situation.',
      DISCLAIMER,
    ],
    options: [['Search in Bangalore', 'lead:Bangalore'], TEAM, MENU],
    keywords: ['nri', 'oci', 'fema', 'non resident indian', 'non-resident indian', 'overseas citizen'],
  },

  /* ----------------------------------------------------- South Africa -- */
  southafrica: {
    say: [
      'In South Africa we focus on two cities: Johannesburg, the country’s business capital, and Cape Town, with its coastline beneath Table Mountain.',
      'Key areas include Sandton, Rosebank and Waterfall in Johannesburg, and the Atlantic Seaboard, City Bowl & V&A Waterfront and the Southern Suburbs in Cape Town. Our South Africa office is in Sunninghill, Sandton.',
    ],
    links: [{ label: 'South Africa Real Estate', href: '/south-africa/' }],
    options: [
      ['How buying works in South Africa', 'buy-sa'],
      ['Johannesburg or Cape Town?', 'sa-cities'],
      ['Search in South Africa', 'lead:South Africa'],
      MENU,
    ],
    keywords: ['south africa', 'johannesburg', 'joburg', 'jozi', 'sandton', 'rosebank', 'waterfall', 'midrand', 'cape town', 'atlantic seaboard', 'camps bay', 'sea point', 'constantia', 'rand'],
  },
  'sa-cities': {
    say: [
      'Johannesburg suits buyers looking for city apartments, family homes and secure estates close to the financial district of Sandton, the stock exchange and corporate headquarters.',
      'Cape Town suits buyers drawn to sea-facing apartments, homes in the City Bowl and established family suburbs, in a strong lifestyle and tourism market.',
    ],
    links: [{ label: 'Johannesburg & Cape Town', href: '/south-africa/#cities' }],
    options: [['How buying works in South Africa', 'buy-sa'], ['Search in South Africa', 'lead:South Africa'], MENU],
  },
  'buy-sa': {
    say: [
      'How buying in South Africa works, in brief:',
      '• Non-residents can generally buy and hold property, registered in the national Deeds Registry.\n• Every transfer is handled by a conveyancing attorney and registered at the Deeds Office.\n• Work with agents who hold a valid Fidelity Fund Certificate from the PPRA.\n• Budget for transfer duty (or VAT on many new developments) plus conveyancing fees.\n• Non-residents should bring funds in through an authorised bank and keep the records, so sale proceeds can later be taken out.\n• Local mortgage finance for non-residents is usually limited, and buyers complete FICA identity checks.',
      DISCLAIMER,
    ],
    links: [{ label: 'South Africa essential checks', href: '/south-africa/#checks-title' }],
    options: [['Search in South Africa', 'lead:South Africa'], TEAM, MENU],
    keywords: ['conveyancer', 'deeds', 'transfer duty', 'ppra', 'fica', 'sectional title', 'levies', 'buy in south africa', 'buying in south africa'],
  },

  /* ---------------------------------------------------------- General -- */
  compare: {
    weight: 2,
    say: [
      '• Dubai — a global destination for international buyers: freehold areas, waterfront living, ready and off-plan homes.\n• Bangalore — a city shaped by technology and talent: apartments, villas, plots and commercial space.\n• South Africa — Johannesburg’s business districts and Cape Town’s coastline, priced in rand.',
      'Many clients look at more than one market. Our team can help you weigh them side by side.',
    ],
    options: [['Dubai', 'dubai'], ['Bangalore', 'bangalore'], ['South Africa', 'southafrica'], ['Start my property search', 'lead']],
    keywords: ['compare', 'comparison', 'which is better', 'best market', 'difference'],
  },
  howbuy: {
    say: ['Buying works differently in each market. Which one are you considering?'],
    options: [
      ['Dubai', 'buy-dubai'],
      ['Bangalore', 'buy-bangalore'],
      ['South Africa', 'buy-sa'],
      ['Off-plan explained', 'offplan'],
    ],
    keywords: ['how to buy', 'how do i buy', 'process', 'procedure', 'steps', 'documents', 'legal', 'foreigner', 'foreign national', 'can i buy'],
  },
  offplan: {
    weight: 2,
    say: [
      'Off-plan means buying a property before it is built, usually through staged payments tied to construction.',
      'In Dubai, off-plan projects are registered with RERA and payments go into a project escrow account. In Bangalore, new projects register with K-RERA. In every market we review the developer, the registration, the payment schedule and the handover timeline — including the risk of delays.',
      DISCLAIMER,
    ],
    options: [['Search off-plan in Dubai', 'lead:Dubai'], TEAM, MENU],
    keywords: ['off plan', 'off-plan', 'offplan', 'under construction', 'new launch', 'payment plan', 'developer'],
  },
  costs: {
    weight: 2,
    say: [
      'Beyond the purchase price, budget for:',
      '• Dubai — Dubai Land Department registration fees, agency fees and annual service charges.\n• Bangalore — stamp duty, registration charges, applicable taxes and maintenance deposits.\n• South Africa — transfer duty or VAT, conveyancing and bond registration fees.',
      'Fees change, so we prepare a current cost outline for each option you consider.',
    ],
    options: [TEAM, ['Start my property search', 'lead'], MENU],
    keywords: ['cost', 'costs', 'fee', 'fees', 'tax', 'charges', 'service charge', 'commission'],
  },
  returns: {
    say: [
      'We don’t publish or promise returns, rental yields or appreciation — property values and rental income can go down as well as up.',
      'What we do is help you compare options on equal terms: location, costs, tenancy demand, developer track record and your timeline. Our team can talk you through a specific property.',
    ],
    links: [{ label: 'Our investment approach', href: '/investment-opportunities/' }],
    options: [TEAM, ['Start my property search', 'lead'], MENU],
    keywords: ['return', 'returns', 'roi', 'yield', 'rental income', 'profit', 'appreciation', 'investment', 'invest'],
  },
  price: {
    say: [
      'Availability and prices change quickly, so we don’t publish listings that may already be sold. Tell us your market, property type and budget, and our team will share suitable options that are genuinely available.',
    ],
    links: [{ label: 'Browse property categories', href: '/properties/' }],
    options: [['Start my property search', 'lead'], ['Chat on WhatsApp', 'whatsapp'], MENU],
    keywords: ['price', 'prices', 'listing', 'listings', 'available', 'availability', 'how much', 'cheap', 'budget', 'apartment', 'villa', 'plot', 'penthouse', 'property for sale'],
  },
  pdf: {
    weight: 2,
    say: ['Here is our guide “Why Invest in Dubai” (PDF). It opens in a new tab.'],
    links: [{ label: 'Open the Dubai guide (PDF)', href: '/Why_Invest_in_Dubai_Novara.pdf', newTab: true }],
    options: [['Explore Dubai', 'dubai'], ['Search in Dubai', 'lead:Dubai'], MENU],
    keywords: ['pdf', 'brochure', 'guide', 'why invest', 'download'],
  },
  about: {
    say: [
      'Novara Real Estate is a property brokerage and investment advisory brand helping individuals, families and investors find opportunities in Dubai, Bangalore and South Africa — with personalised guidance and transparent dealings.',
    ],
    links: [{ label: 'About Novara', href: '/about/' }],
    options: [['Explore our markets', 'markets'], TEAM, MENU],
    keywords: ['about', 'who are you', 'novara', 'company', 'who is'],
  },
  offices: {
    weight: 2,
    say: [
      'Our offices:',
      '• Dubai — Novara Hub Realestate LLC, Ontario Tower C-1802, Business Bay, Dubai, UAE.\n• Bangalore — Viraat Villa, 6th Cross, 6th Block, Koramangala, Bangalore 560095.\n• South Africa — 14 Eglin Road, Sunninghill, Sandton, Johannesburg 2191.',
      `Email: ${EMAIL} · WhatsApp: ${WHATSAPP_DISPLAY}`,
    ],
    links: [{ label: 'Contact page', href: '/contact/' }],
    options: [['Chat on WhatsApp', 'whatsapp'], ['Start my property search', 'lead'], MENU],
    keywords: ['office', 'offices', 'address', 'located', 'location of office', 'visit', 'contact', 'phone', 'email', 'call', 'number'],
  },
  team: {
    say: [
      'Our team will be glad to help. You can message us on WhatsApp now, or send a detailed enquiry and we’ll arrange a consultation.',
    ],
    links: [{ label: 'Send an enquiry', href: '/contact/#enquiry' }],
    options: [['Chat on WhatsApp', 'whatsapp'], ['Our offices', 'offices'], MENU],
    keywords: ['agent', 'human', 'person', 'talk', 'speak', 'consultation', 'meeting', 'appointment', 'help', 'whatsapp'],
  },
  thanks: {
    say: ['You’re welcome! Is there anything else I can help with?'],
    options: [['Start my property search', 'lead'], ['Chat on WhatsApp', 'whatsapp'], MENU],
    keywords: ['thanks', 'thank you', 'great', 'ok', 'okay', 'cool'],
  },
  hello: {
    say: ['Hello! How can I help you today?'],
    options: START_OPTIONS,
    keywords: ['hi', 'hello', 'hey', 'good morning', 'good afternoon', 'good evening', 'salaam', 'namaste'],
  },
  fallback: {
    say: [
      'I’m a guided assistant, so I may not have an answer for that one. Our team can help directly — or pick a topic below.',
    ],
    options: [['Chat on WhatsApp', 'whatsapp'], ['Explore our markets', 'markets'], ['How buying works', 'howbuy'], ['Start my property search', 'lead']],
  },
};

/* ------------------------------------------------- guided property search --
   Values match the enquiry form exactly, so the answers pre-fill it. */
export const LEAD_STEPS = [
  {
    key: 'location',
    ask: 'Great — let’s find the right fit. Which market are you interested in?',
    choices: ['Dubai', 'Bangalore', 'South Africa', 'Not sure yet'],
  },
  {
    key: 'purpose',
    ask: 'What is the purpose of the purchase?',
    choices: ['Investment', 'Personal Use', 'Rental Income'],
  },
  {
    key: 'requirement',
    ask: 'What type of property are you looking for?',
    choices: ['Apartment', 'Villa / Townhouse', 'Luxury Residence', 'Off-Plan Property', 'Plot / Land', 'Commercial Property', 'Not sure yet'],
  },
  {
    key: 'budget',
    ask: 'And roughly what budget do you have in mind?',
    choices: ['Under USD 250,000', 'USD 250,000 – 500,000', 'USD 500,000 – 1,000,000', 'USD 1,000,000 – 3,000,000', 'Above USD 3,000,000', 'Prefer to discuss'],
  },
];

/* -------------------------------------------- phrases used by the engine -- */
export const UI = {
  fields: { location: 'Market', purpose: 'Purpose', requirement: 'Property type', budget: 'Budget' },
  briefTitle: 'Thank you — here’s your brief:',
  briefNext:
    'Send it to our team on WhatsApp for a quick reply, or use the enquiry form (already filled in with your answers) to request a consultation.',
  sendWhatsApp: 'Send on WhatsApp',
  completeForm: 'Complete the enquiry form',
  afterBrief: [['Main menu', 'start'], ['How buying works', 'howbuy']],
  waLeadIntro: 'Hello Novara Real Estate, I found you on your website and would like to discuss a property.',
  waGeneral: 'Hello Novara Real Estate, I found you on your website and have a question about property.',
  waOpening: 'Opening WhatsApp — our team will reply as soon as they can. Anything else I can help with meanwhile?',
  afterWhatsApp: [['Main menu', 'start']],
  typing: 'Assistant is typing',
};

/* ------------------------------------- typed-question routing helpers -- */
/** A market + intent in one question jumps straight to that market's topic. */
export const MATCH = {
  markets: {
    dubai: ['dubai', 'uae', 'emirates'],
    bangalore: ['bangalore', 'bengaluru', 'india', 'karnataka'],
    sa: ['south africa', 'johannesburg', 'joburg', 'cape town', 'sandton'],
  },
  buy: ['buy', 'buying', 'purchase', 'process', 'legal', 'rules', 'law', 'foreigner', 'foreigners', 'documents', 'checks', 'own', 'ownership'],
  types: ['types', 'type', 'kinds', 'options', 'categories'],
};
