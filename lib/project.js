export const project = {
  name: 'Arbor Grove',
  slug: 'arbor-grove',
  builder: 'Royal Pine Homes',
  operator: 'Team Arora',
  brokerage: 'RE/MAX Real Estate Centre Inc., Brokerage',
  phone: '416-910-8923',
  phoneHref: 'tel:+14169108923',
  published: '2026-12-01',
};

const portal = 'https://royalpinehomes.com/broker-portal-arbor-grove';
export const sources = {
  builder: 'https://royalpinehomes.com/register-arbor-grove.html',
  floorPlans: portal + '/floorplans.html',
  dualFront: portal + '/pdfs/ROYA-ARB-P-HND-19211-DUAL_FRONT-8-nocrop-1.pdf',
  backToBack: portal + '/pdfs/ROYA-ARB-P-HND-19211-BACK_TO_BACK-F-12.pdf',
  sitePlan: portal + '/pdfs/ROYA-ARB-P-SP-HND-19211-PH1-Nov2026_F-web1.pdf',
  priceReference: 'https://arborgrovetownhomes.com/price-list',
  communityCentre: 'https://www.brampton.ca/en/residents/Recreation/Community-Centres/Pages/Gore-Meadows.aspx',
  team: 'https://www.teamarora.com/',
  map: 'https://www.google.com/maps/search/?api=1&query=Castlemore+Road+and+The+Gore+Road+Brampton',
};

export const collections = [
  {
    id: 'back-to-back',
    name: 'Back-to-back townhomes',
    label: '21′ · Three storeys',
    size: '1,600–1,840 sq. ft.',
    description: 'Five floor plans in interior, end and corner configurations. Compare how each plan uses the ground floor and where the main living level opens to the outdoors.',
    image: '/images/back-to-back.webp',
    alt: 'Royal Pine rendering of the 21-foot back-to-back townhomes at Arbor Grove',
    pdf: sources.backToBack,
    models: [
      ['The Creekstone', 'B2B-01', '1,600', 2],
      ['The Creekstone End', 'B2B-01 End', '1,645', 4],
      ['The Brookside End', 'B2B-02 End', '1,645', 6],
      ['The Brookside Corner', 'B2B-02 Corner', '1,760', 8],
      ['The Woodland Corner', 'B2B-03', '1,840', 10],
    ],
  },
  {
    id: 'dual-front',
    name: 'Dual-front townhomes',
    label: '18′ & 24′ · Three storeys',
    size: '1,950–2,150 sq. ft.',
    description: 'Four designs with larger published floor areas. The Meadowlands and Trailside are 18-foot plans. The Valleygreen end and Evergreen corner are marked 24 feet in the builder’s plans.',
    image: '/images/dual-front.webp',
    alt: 'Royal Pine rendering of a dual-front townhome streetscape at Arbor Grove',
    pdf: sources.dualFront,
    models: [
      ['The Meadowlands', '18-01', '1,950', 2],
      ['The Trailside', '18-02', '1,975', 4],
      ['The Valleygreen End', '18-03', '2,075', 6],
      ['The Evergreen Corner', '18-04', '2,150', 8],
    ],
  },
];

export const faqs = [
  ['Where is Arbor Grove in Brampton?', 'Arbor Grove is in northeast Brampton’s Castlemore area, in the vicinity of The Gore Road and Castlemore Road. Royal Pine’s Phase 1 site plan shows Bendella Road and Bogart Place along the West Humber River corridor.'],
  ['Who is building Arbor Grove?', 'Royal Pine Homes is the builder. Team Arora operates this independent buyer information and registration website.'],
  ['Are the Arbor Grove townhomes freehold?', 'Royal Pine Homes describes Arbor Grove as a freehold townhome community. Ask for the specific lot’s agreement and schedules to confirm any shared maintenance obligations or charges.'],
  ['How large are the townhomes?', 'Royal Pine’s plan packages show 1,600–1,840 sq. ft. for the 21-foot back-to-back collection and 1,950–2,150 sq. ft. for the dual-front collection. The dual-front brochure includes some open area in its published floor areas.'],
  ['Can I see the floor plans and ask for pricing?', 'Yes. The two Royal Pine floor-plan packages are linked above. Use the registration form to ask Team Arora for the current price list, available lots, and deposit terms.'],
];

export let siteUrl;
try {
  const url = new URL(process.env.SITE_URL || '');
  if (url.protocol === 'https:' && !url.username && !url.password && url.pathname === '/' && !url.search && !url.hash) {
    siteUrl = url.origin;
  }
} catch {
  // Local builds can run before a public domain is assigned.
}
