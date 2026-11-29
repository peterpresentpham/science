/**
 * Hiểu lầm hay sự thật: những câu hay nghe về miễn dịch. Lời và giải thích nằm trong
 * `biology.myths.items.<id>`; ở đây chỉ giữ đáp án và nguồn để kiểm chứng.
 */

export type Myth = {
  id: string;
  /** true: câu nói đúng; false: hiểu lầm */
  verdict: boolean;
  source: { title: string; href: string };
};

export const MYTHS: readonly Myth[] = [
  {
    id: 'antibiotics',
    verdict: false,
    source: {
      title: 'WHO: Antimicrobial resistance (fact sheet)',
      href: 'https://www.who.int/news-room/fact-sheets/detail/antimicrobial-resistance',
    },
  },
  {
    id: 'fever',
    verdict: true,
    source: {
      title:
        'Evans, Repasky & Fisher (2015), Nat Rev Immunol: Fever and the thermal regulation of immunity',
      href: 'https://doi.org/10.1038/nri3843',
    },
  },
  {
    id: 'autism',
    verdict: false,
    source: {
      title:
        'Taylor, Swerdfeger & Eslick (2014), Vaccine: Vaccines are not associated with autism, a meta-analysis',
      href: 'https://doi.org/10.1016/j.vaccine.2014.04.085',
    },
  },
  {
    id: 'pus',
    verdict: true,
    source: { title: 'Wikipedia: Pus', href: 'https://en.wikipedia.org/wiki/Pus' },
  },
  {
    id: 'overload',
    verdict: false,
    source: {
      title:
        'Offit et al. (2002), Pediatrics: Addressing parents’ concerns: do multiple vaccines overwhelm or weaken the infant’s immune system?',
      href: 'https://doi.org/10.1542/peds.109.1.124',
    },
  },
  {
    id: 'memory',
    verdict: true,
    source: {
      title:
        'Hammarlund et al. (2003), Nature Medicine: Duration of antiviral immunity after smallpox vaccination',
      href: 'https://doi.org/10.1038/nm917',
    },
  },
  {
    id: 'naturalBetter',
    verdict: false,
    source: {
      title: 'WHO: Vaccines and immunization: What is vaccination?',
      href: 'https://www.who.int/news-room/questions-and-answers/item/vaccines-and-immunization-what-is-vaccination',
    },
  },
  {
    id: 'mother',
    verdict: true,
    source: {
      title: 'Wikipedia: Passive immunity',
      href: 'https://en.wikipedia.org/wiki/Passive_immunity',
    },
  },
  {
    id: 'vitaminC',
    verdict: false,
    source: {
      title:
        'Hemilä & Chalker (2013), Cochrane: Vitamin C for preventing and treating the common cold',
      href: 'https://doi.org/10.1002/14651858.CD000980.pub4',
    },
  },
  {
    id: 'cancer',
    verdict: true,
    source: {
      title: 'The Nobel Prize in Physiology or Medicine 2018: Press release',
      href: 'https://www.nobelprize.org/prizes/medicine/2018/press-release/',
    },
  },
  {
    id: 'allergyWeak',
    verdict: false,
    source: { title: 'Wikipedia: Allergy', href: 'https://en.wikipedia.org/wiki/Allergy' },
  },
  {
    id: 'brain',
    verdict: true,
    source: { title: 'Wikipedia: Microglia', href: 'https://en.wikipedia.org/wiki/Microglia' },
  },
];
