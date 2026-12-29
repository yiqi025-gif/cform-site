window.CF = window.CF || {};
CF.site = {
  url: 'https://cformdrs.com', name: 'C FORM', full: 'C FORM — Design Research Studio', tagline: 'Curiosity takes form',
  location: 'London, UK', instagram: 'https://www.instagram.com/c.form.drs/',
  statement: 'Design is a way of seeing the connections between culture, materials, people and everyday life. We turn those connections into practice, research and exchange.',
  meta: { title: 'C FORM — Commercial Interior Design Studio London', description: 'C FORM is an independent London design and research studio for retail, restaurant, hospitality and wellness spaces, from design to delivery.' },
  notices: [],
  archiveNote: 'The archive includes research directions, questions, field notes and proposals.',
  sections: {
    practice: {
      label: 'Design', meta: { title: 'Selected Interior Design Projects — C FORM', description: 'Selected retail, hospitality and cultural spaces by C FORM. Explore the ideas and design behind each project.' }, ground: '#8b9c8f', lead: 'Design as a way of investigating the real world. Spaces, materials, and the conditions of everyday life.',
      groups: { projects: 'Selected Projects' },
      teaser: 'Selected projects.', note: 'Captions say when a picture is a design visualisation, a proposal or a drawing rather than a photograph of the work.'
    },
    services: { label: 'Services', quiet: true, meta: { title: 'Interior Design Services: Design to Delivery — C FORM', description: 'Retail, restaurant, hospitality and wellness interiors by C FORM, London, from concept and technical drawings to bespoke joinery and support on site.' } },
    studies: { label: 'Research', meta: { title: 'Design Research: Commerce, Culture & Everyday Life — C FORM', description: 'Original field studies, observations and design research exploring relationships between commerce, culture, people and physical spaces.' }, heading: 'Questions before outcomes', description: 'Studies, experiments, observations and works in progress that inform our design practice.', note: 'Questions that cross disciplinary boundaries. Reading, making, conversations and observations from everyday life.' },
    exchange: { hidden: true, label: 'Exchange', description: 'Learning through encounters with other people, places and cultures. Ideas become experiences through meaningful exchange.', note: 'Proposed programmes and collaborations are presented as ideas in development, not confirmed events.' },
    about: { label: 'About', meta: { title: 'About C FORM & Danna Yu — London Design Studio', description: 'Meet C FORM and its founder Danna Yu, a BIID Registered Interior Designer and RCA graduate working across design and research.' } }
  },
  services: {
    say: 'From design to delivery.',
    lead: ['C FORM designs commercial interiors and sees them through to opening. We can join at the first idea, or take on a design that already exists and make it buildable.', 'Design and delivery are planned together, so the idea is not lost between the drawing and the room.'],
    steps: [
      ['Brief and feasibility', 'Site visits and test layouts. What will fit, and what the space will need.'],
      ['Concept', 'The idea, the plan, the materials and the light, shown in drawings and visualisations.'],
      ['Design development', 'Every surface, fitting and junction worked out. Materials, lighting and furniture chosen.'],
      ['Technical drawings', 'The drawings a contractor needs to price and build, coordinated with the landlord and any other consultants.'],
      ['Bespoke joinery', 'Counters, displays, shelving and furniture made for one place. We detail them with the makers and see them through to installation.'],
      ['On site', 'Site visits during construction, answers when questions come up, and a careful look at everything before opening.']
    ],
    joinery: ['A counter, a display wall, a table people gather round: joinery is where a brand is touched, so we design it as closely as the room itself.', 'For Anya Beauty, now in construction, the joinery is being made off site to shorten the time each shop has to close.'],
    contact: ['Tell us where the space is, how large it is, what stage you have reached and when you hope to open.'],
    kinds: [
      { id: 'retail-interior-design', label: 'Retail', short: 'Shops, boutiques, concessions and showrooms.', cover: 'simply-this',
        meta: { title: 'Retail Interior Design London — C FORM', description: 'Independent London retail design studio. Shops, boutiques, flagships and concessions, from concept and bespoke joinery to delivery on site.' },
        say: 'Retail interior design, from the first idea to opening day.',
        lead: ['Someone at the door of a shop should understand what is sold, how to look at it and where to go next. We begin with the product: how it is made, held, tried and used. The plan, the joinery and the light follow from that.', 'You may have a full brand book, or only a product and a lease. Either is a place to start.'],
        list: ['First shops and boutiques', 'Flagship and concept stores', 'Concessions and counters', 'Showrooms'],
        works: ['simply-this', 'bonbon-pottery', 'greylock'], study: 'unnecessary-new-york',
        service: 'Retail interior design', how: ['We test the plan with real product and stock quantities, then design the displays, counter and lighting as one piece of work. The joinery is detailed with its makers and checked on site before opening.'] },
      { id: 'hospitality-interior-design', label: 'Restaurants and hospitality', short: 'Restaurants, cafés, tea shops, bars and food counters.', cover: 'biang-noodle',
        meta: { title: 'Restaurant & Hospitality Interior Design London — C FORM', description: 'Interior design for restaurants, cafés, tea shops, bars and hospitality spaces in London, from concept and design development to support on site.' },
        say: 'Restaurant, café and hospitality interiors, planned around how people gather.',
        lead: ['A small food space is a kitchen, a queue and a brand in the same few square metres. The counter usually decides whether it works: where people order, where they wait, what they can see being made. We draw that first.', 'Our food and tea projects in London run from 20 to 45 m². For Molan Tea we took the brand’s own design and developed it for construction in the UK.'],
        list: ['Restaurants and dining rooms', 'Cafés, tea and coffee shops', 'Bars and lounges', 'Food counters and kiosks'],
        works: ['molan-tea', 'yumtea', 'biang-noodle'], study: 'unnecessary-new-york',
        service: 'Restaurant and hospitality interior design', how: ['The layout follows the order of work: preparation, cooking, service, clearing. Once it runs well on plan, we develop materials, counter and lighting, and prepare the drawings that the landlord and the contractor need.'] },
      { id: 'wellness-and-beauty-design', label: 'Wellness and beauty', short: 'Salons, skincare stores, treatment rooms and wellness spaces.', cover: 'qingyu-formae',
        meta: { title: 'Wellness & Beauty Interior Design London — C FORM', description: 'Interiors for beauty salons, skincare stores, treatment rooms and wellness spaces, from concept and bespoke joinery to delivery on site.' },
        say: 'Wellness and beauty interiors, planned from arrival to leaving.',
        lead: ['People come to these spaces to slow down, and they notice more: the warmth of the light, the height of a basin, whether they can be overheard. We plan the visit step by step, from arrival to treatment to leaving.', 'Qingyu Formae brings Chinese medicine into everyday life. Anya Beauty, now in construction, gives two London salons new interiors and joinery.'],
        list: ['Beauty and nail salons', 'Skincare and product stores', 'Treatment rooms', 'Wellness spaces'],
        works: ['qingyu-formae', 'anya-beauty', 'simply-this'], study: 'heritage-in-contemporary-life',
        service: 'Wellness and beauty interior design', how: ['Treatment stations, storage and water points are fixed early, because everything else depends on them. For a business that is already trading, we plan the work around the days it has to close.'] },
      { id: 'pop-up-and-exhibition-design', label: 'Pop-ups and exhibitions', short: 'Pop-up shops, installations and cultural exhibitions.', cover: 'greylock',
        meta: { title: 'Pop-up Shop & Exhibition Design London — C FORM', description: 'Pop-up shops, brand installations and exhibitions designed and delivered by C FORM, an independent design and research studio in London.' },
        say: 'Pop-up shops and exhibitions, clear at a glance.',
        lead: ['A pop-up has one job and little time. It has to go up quickly, make sense to people walking past and come apart again. We keep the idea single and the construction simple, and put the effort where people stand, touch and look.', 'Greylock set a drinkware brand in a writer’s workspace of 15 m². For BAZAAR from China we curated the exhibition as well as designing it.'],
        list: ['Pop-up shops', 'Brand installations', 'Exhibitions'],
        works: ['greylock', 'bazaar-from-china'], study: 'cultural-translation-beyond-symbolism',
        service: 'Pop-up shop and exhibition design', how: ['We design the structure in parts that can be made in advance and put together on site. Displays, graphics and lighting are drawn at the same time, so that there is little left to decide during installation.'] }
    ],
    homes: ['SE23 Residence, a complete refurbishment of a home in South East London, was finished in 2024.', 'se23-residence']
  },
  about: {
    intro: 'An independent design research studio founded on the belief that everything is connected.',
    sections: [
      { label: 'Studio', title: 'Curiosity takes form.', body: ['C FORM works across design practice, research and exchange. We approach design as a way of understanding the relationships between people, culture, place, materials and everyday life.', 'We are interested in what happens when the boundaries between disciplines become less fixed. A project can become a research question; a conversation can become a publication; an observation can grow into a new way of making or experiencing the world.'] },
      { label: 'Philosophy', title: 'Our philosophy', lead: ['Think like a research studio.', 'Design like an architectural practice.', 'Communicate like an independent magazine.'], body: ['Rather than deciding in advance what form our work must take, we allow research and curiosity to shape the outcome.'] },
      { label: 'Founder', title: 'Danna Yu', body: ["Danna is a BIID Registered Interior Designer, with a master's degree in Interior Design from the Royal College of Art. Based in London, she brings professional practice and a cross-cultural perspective to the studio's research.", 'Her work is informed by an interest in the connections between design, art, food, materials and place, and by a belief in the value of learning directly from others.'], list: ['BIID Registered Interior Designer', 'Royal College of Art — MA Interior Design', 'RCA Practice Mentor'] },
      { label: 'Services', title: 'From design to delivery', body: ['We design commercial interiors and see them through: concept, design development, technical drawings, bespoke joinery and support on site.'], services: true },
      { label: 'Contact', title: 'Working together', id: 'contact', body: ['For design commissions, creative collaborations, educational exchange and research enquiries.'], link: { href: 'https://www.instagram.com/c.form.drs/', text: '@c.form.drs on Instagram' } }
    ],
    outline: [['Name', 'C FORM'], ['Founder', 'Danna Yu'], ['Studio', 'Design Research Studio'], ['Location', 'London, United Kingdom']]
  }
};
