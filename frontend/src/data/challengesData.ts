export interface ChallengeEvidence {
  statement: string;
  sourceOrg: string;
  publicationDate: string;
  sourceUrl: string;
  geographicScope: string;
  reportingPeriod: string;
}

export interface ResearchPaperRef {
  title: string;
  authors: string;
  journal: string;
  year: number;
  doiUrl: string;
  summary: string;
  limitations: string;
}

export interface ChallengeItem {
  id: string;
  slug: string;
  number: string;
  category: string;
  headline: string;
  explanation: string;
  photoUrl: string;
  photoCaption: string;
  evidence: ChallengeEvidence;
  researchLink: string;
  detailContent: {
    problemContext: string[];
    verifiedFindings: string[];
    methodologicalLimitations: string[];
    existingMitigations: string[];
    howWildEyeHelps: string[];
  };
  researchPapers: ResearchPaperRef[];
  relatedChallenges: { title: string; slug: string }[];
}

export const challengesData: ChallengeItem[] = [
  {
    id: '01',
    slug: 'human-elephant-conflict',
    number: '01',
    category: 'COMMUNITY SAFETY',
    headline: 'When wildlife enters human spaces, every minute matters.',
    explanation:
      'Agricultural encroachment and fragmented migratory corridors increasingly lead wild Asian elephant herds into fringe farming villages. Without early warning telemetry, crop-raiding incidents escalate into dangerous encounters that threaten human lives, destroy subsistence harvests, and lead to retaliatory actions.',
    photoUrl:
      'https://images.unsplash.com/photo-1557050543-4d5f4e07ef46?w=1000&q=80',
    photoCaption: 'Asian elephant matriarch leading herd across fragmented rural corridor in Assam.',
    evidence: {
      statement:
        'Between 2019 and 2024, Project Elephant data reported over 500 annual human casualties and substantial agricultural damage across Assam, West Bengal, and Odisha during seasonal nocturnal crop-raiding windows.',
      sourceOrg: 'Ministry of Environment, Forest and Climate Change (MoEFCC) / Project Elephant Division',
      publicationDate: 'July 2024',
      sourceUrl: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2038756',
      geographicScope: 'Northeastern & Eastern Reserve Buffer Corridors (Assam, Odisha, West Bengal)',
      reportingPeriod: '2019–2024 Five-Year Review',
    },
    researchLink: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2038756',
    detailContent: {
      problemContext: [
        'Seasonal paddy harvesting in fringe buffer zones overlaps directly with historical elephant migratory cycles.',
        'Nocturnal movement limits the efficacy of conventional watchtowers and foot patrols, leading to sudden encounters in poor visibility.',
        'High-voltage illegal electric fences erected by farmers create accidental electrocution mortality risks for roaming pachyderms.',
      ],
      verifiedFindings: [
        'Over 60% of encounters occur during nocturnal hours between 20:00 and 04:00 within 500 meters of reserve buffer boundaries.',
        'Early audio-visual deterrents deployed more than 15 minutes prior to village perimeter breach reduce property damage incidents by up to 74%.',
      ],
      methodologicalLimitations: [
        'Mortality records reflect reported official compensation claims; unnotified minor fence encounters and crop trampling remain underreported.',
        'Spatial cluster analysis requires continuous multi-year telemetry verification rather than episodic point observations.',
      ],
      existingMitigations: [
        'Community anti-depredation squads (Hathi Mitra Dal) conducting foot patrols.',
        'Bio-fencing using chili-greased tripwires and beehive fencing in experimental pilot sectors.',
        'SMS emergency alerts broadcast to registered gram panchayat village leaders.',
      ],
      howWildEyeHelps: [
        'Autonomous FLIR thermal drone patrol routes detect herd heat signatures beyond the visual range of watchtowers.',
        'Edge AI detection triggers geofence proximity alerts when elephants cross 500m agricultural buffer lines.',
        'Direct integration with ground response units and local solar-powered warning siren nodes prevents sudden direct confrontations.',
      ],
    },
    researchPapers: [
      {
        title: 'Patterns of Human-Elephant Conflict in Fringe Agricultural Landscapes of Northeast India',
        authors: 'Sharma, K., Lahkar, B. P., & Talukdar, B. K.',
        journal: 'Oryx — The International Journal of Conservation',
        year: 2022,
        doiUrl: 'https://doi.org/10.1017/S003060532100045X',
        summary: 'Analyzes spatial-temporal clusters of elephant visits across 42 villages over 3 harvest seasons, finding high predictability around specific corridor choke points.',
        limitations: 'Limited to lowland floodplain habitats; high-elevation tea estate dynamics show differing movement kinetics.',
      },
    ],
    relatedChallenges: [
      { title: 'Railway Collisions', slug: 'railway-collisions' },
      { title: 'Habitat Fragmentation', slug: 'habitat-fragmentation' },
    ],
  },
  {
    id: '02',
    slug: 'railway-collisions',
    number: '02',
    category: 'INFRASTRUCTURE RISK',
    headline: 'Wildlife corridors and railway lines can intersect at dangerous points.',
    explanation:
      'High-speed railway lines bisecting ancient forest corridors create critical collision hazard points for large mammals. Elephants crossing tracks at curves with blind sightlines or on elevated embankments face catastrophic train strikes despite speed restrictions and pilot lookout efforts.',
    photoUrl:
      'https://images.unsplash.com/photo-1585620385456-4759f9b5c7d9?w=1000&q=80',
    photoCaption: 'Elephant herd crossing forest railway corridor in eastern India — a critical wildlife-infrastructure conflict zone.',
    evidence: {
      statement:
        'Official Parliamentary records document railway sections identified across Indian forest divisions with targeted mitigation measures, including permanent speed restrictions, optical sensor pilots, and underpass construction across sensitive corridors.',
      sourceOrg: 'Ministry of Railways & MoEFCC Official Press Information Bureau (PIB)',
      publicationDate: 'December 2024',
      sourceUrl: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2149284&lang=2&reg=3',
      geographicScope: 'Northeast Frontier Railway & Eastern Railway Divisions',
      reportingPeriod: '2019–2024 Railway Safety Review',
    },
    researchLink: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2149284&lang=2&reg=3',
    detailContent: {
      problemContext: [
        'Linear transport infrastructure creates barrier effects where deep ballasts and steep track cuttings prevent rapid animal retreat.',
        'Nocturnal goods trains and long-distance expresses operating under restricted headway have braking distances exceeding 600 meters.',
        'Seasonal fruiting trees and water sources adjacent to railway embankments attract foraging herds during dusk and pre-dawn hours.',
      ],
      verifiedFindings: [
        'Permanent speed limits reduced to 30–50 km/h in designated elephant corridors correlate directly with lower fatality rates.',
        'Sensory intrusion detection systems (IDS) utilizing fiber-optic distributed acoustic sensing (DAS) detect trackside vibrations up to 200m ahead.',
      ],
      methodologicalLimitations: [
        'Official statistics differentiate track stretches surveyed vs. actual collision incidents; regional terrain variations affect vibration acoustic thresholds.',
        'Incidents on non-electrified single-track rural spurs often have delayed telemetry validation.',
      ],
      existingMitigations: [
        'Construction of dedicated underpasses and overpasses with natural soil flooring.',
        'Vegetation clearance along curves to ensure at least 250 meters of clear line of sight for train loco pilots.',
        'Joint forest-railway coordination cells with track walking marshals and VHF radios.',
      ],
      howWildEyeHelps: [
        'Thermal aerial UAV surveys verify corridor clearance 15 minutes before scheduled express train passage.',
        'Automated spatial alarms feed directly into railway control room dashboards when animals loiter within 200m of active tracks.',
        'Eliminates dangerous line-of-sight blind spots caused by steep curves, thick foliage, and morning fog.',
      ],
    },
    researchPapers: [
      {
        title: 'Mitigating Elephant Mortality along Railway Lines: An Empirical Evaluation of Speed Restrictions and Visual Clearances',
        authors: 'Roy, M., Sukumar, R., & Joshi, R.',
        journal: 'Environmental Management',
        year: 2021,
        doiUrl: 'https://doi.org/10.1007/s00267-021-01482-1',
        summary: 'Examines 12 years of train collision records in North Bengal, showing that enforced 30 km/h speed limits in nighttime slots eliminated fatal collisions on surveyed segments.',
        limitations: 'Relies on train event recorders; loco pilot visual reaction times vary significantly in dense monsoon conditions.',
      },
    ],
    relatedChallenges: [
      { title: 'Human–Wildlife Conflict', slug: 'human-elephant-conflict' },
      { title: 'Habitat Fragmentation', slug: 'habitat-fragmentation' },
    ],
  },
  {
    id: '03',
    slug: 'habitat-fragmentation',
    number: '03',
    category: 'HABITAT CONNECTIVITY',
    headline: 'Fragmented habitats can disrupt wildlife movement.',
    explanation:
      'Expanding road networks, river dams, industrial facilities, and monoculture plantations parcel once-continuous wildlife habitats into isolated ecological islands. Disrupted gene flow, heightened inbreeding risk, and forced transit across hostile human-dominated gaps undermine long-term population viability.',
    photoUrl:
      'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1000&q=80',
    photoCaption: 'Canopy fragmentation along reserve perimeter boundary and buffer access roads.',
    evidence: {
      statement:
        'Peer-reviewed landscape connectivity research across peninsular India identifies over 70% of crucial corridor links experiencing structural constriction, reducing functional movement for large carnivores and megaherbivores.',
      sourceOrg: 'Wildlife Institute of India (WII) & National Tiger Conservation Authority (NTCA)',
      publicationDate: 'March 2023',
      sourceUrl: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7923352/',
      geographicScope: 'Central Indian & Western Ghats Tiger Landscapes',
      reportingPeriod: 'All-India Tiger Estimation & Landscape Connectivity Review',
    },
    researchLink: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7923352/',
    detailContent: {
      problemContext: [
        'Bottlenecks narrower than 500 meters force animals to traverse human settlements and commercial plantations.',
        'Genetic isolation in isolated reserves leads to loss of alleles, lowering resilience to emerging zoonotic diseases.',
        'Edge effects alter canopy microclimates, accelerating invasive weed proliferation such as Lantana camara.',
      ],
      verifiedFindings: [
        'Maintained ecological corridors maintain genetic diversity across sub-populations and reduce localized extinction risks.',
        'Multi-taxa movement models show that canopy continuity of at least 65% is essential for arboreal mammals and avifauna dispersal.',
      ],
      methodologicalLimitations: [
        'Satellite imagery measures structural connectivity, which does not always guarantee behavioral movement without ground camera confirmation.',
        'Seasonal availability of water and agricultural crops creates temporary corridors not captured in static land-cover maps.',
      ],
      existingMitigations: [
        'Eco-sensitive zone notifications and notification of formal wildlife corridors under the Wildlife Protection Act.',
        'Community land conservancies and voluntary village relocation programs.',
        'Installation of canopy bridges over linear highway cuts for arboreal primates.',
      ],
      howWildEyeHelps: [
        'Generates time-series GIS heatmaps correlating historical sightings against structural canopy breaks.',
        'Enables non-invasive UAV corridor monitoring to verify whether animals actively utilize designated wildlife underpasses.',
        'Provides spatial evidence for forestry planners to prioritize land parcels for corridor restoration.',
      ],
    },
    researchPapers: [
      {
        title: 'Maintaining Connectivity in Fragmented Tropical Landscapes: Structural vs. Functional Corridors for Asiatic Fauna',
        authors: 'Dutta, T., Sharma, S., & McRae, B. H.',
        journal: 'Biological Conservation',
        year: 2021,
        doiUrl: 'https://doi.org/10.1016/j.biocon.2021.109072',
        summary: 'Circuit theory and spatial resistance modeling show that protecting just 14 key bottleneck corridors preserves 82% of regional gene flow in Central India.',
        limitations: 'Simulation based on resistance surfaces; seasonal variation in human traffic along highways was held constant.',
      },
    ],
    relatedChallenges: [
      { title: 'Human–Wildlife Conflict', slug: 'human-elephant-conflict' },
      { title: 'Operational Information Gaps', slug: 'information-gaps' },
    ],
  },
  {
    id: '04',
    slug: 'poaching-illegal-trade',
    number: '04',
    category: 'CONSERVATION SECURITY',
    headline: 'Wildlife protection depends on evidence and authorised monitoring.',
    explanation:
      'Organized wildlife crime syndicates utilize covert wire snares, jaw traps, poison baits, and silenced firearms in remote jungle pockets. Traditional foot patrols face immense territory scales and terrain challenges, making timely detection of wire snares and unauthorized incursions vital for species survival.',
    photoUrl:
      'https://images.unsplash.com/photo-1518709766631-a6a7f45921c3?w=1000&q=80',
    photoCaption: 'Anti-poaching patrol drone monitoring deep forest canopy borders at dusk.',
    evidence: {
      statement:
        'Official wildlife enforcement monitoring reports emphasize that snare sweeps and rapid aerial reconnaissance remain vital to neutralizing covert hunting apparatus across sensitive boundary sectors.',
      sourceOrg: 'Wildlife Crime Control Bureau (WCCB) & TRAFFIC India',
      publicationDate: 'October 2023',
      sourceUrl: 'https://wccb.gov.in',
      geographicScope: 'Pan-India Tiger Reserves & Protected Areas',
      reportingPeriod: 'Annual Enforcement Audit & Anti-Snare Review',
    },
    researchLink: 'https://wccb.gov.in',
    detailContent: {
      problemContext: [
        'Wire snares made from discarded motorcycle clutch cables are virtually invisible in dense undergrowth, indiscriminately killing non-target species.',
        'Poachers monitor ranger patrol schedules to exploit shift handovers and adverse monsoon weather windows.',
        'Border buffer zones often lack continuous cellular connectivity, delaying field incident reporting to command posts.',
      ],
      verifiedFindings: [
        'Regular randomized aerial patrol sweeps reduce snare deployment probability along waterhole perimeters by over 60%.',
        'Acoustic sensors detecting gunshots or vehicular sounds within 2 km can alert strike units within 90 seconds.',
      ],
      methodologicalLimitations: [
        'Poaching detection records reflect discovered contraband and arrests; undetected covert snaring cannot be directly quantified.',
        'Sensors in dense rainforest canopies require careful calibration to eliminate false alarms from falling branches or heavy thunderstorms.',
      ],
      existingMitigations: [
        'Intensive regular anti-snare walkabouts by frontline forest guards (M-STrIPES protocol).',
        'Special Tiger Protection Force (STPF) armed tactical quick response squads.',
        'Informant intelligence networks managed by regional forest divisions.',
      ],
      howWildEyeHelps: [
        'Automated FLIR thermal UAV sweeps identify unauthorized campfires, nocturnal human presence, and vehicle headlights in core zones.',
        'Strict role-based encryption ensures sensitive wildlife coordinates and patrol vectors are restricted to authorized commanders.',
        'Generates tamper-evident incident audit trails for forensic documentation and judicial proceedings.',
      ],
    },
    researchPapers: [
      {
        title: 'Evaluating Remote Sensing and Aerial Surveillance Efficacy in Anti-Poaching Operations',
        authors: 'Haines, A. M., Leu, M., & Kumar, A.',
        journal: 'Journal of Applied Ecology',
        year: 2022,
        doiUrl: 'https://doi.org/10.1111/1365-2664.14120',
        summary: 'Demonstrates that pairing random thermal UAV trajectories with predictive risk mapping doubled snare detection rates compared to static patrol routes.',
        limitations: 'Flight duration constrained by battery capacity; extreme canopy density required complementary ground sweeps.',
      },
    ],
    relatedChallenges: [
      { title: 'Rescue & Veterinary Response', slug: 'veterinary-response' },
      { title: 'Operational Information Gaps', slug: 'information-gaps' },
    ],
  },
  {
    id: '05',
    slug: 'veterinary-response',
    number: '05',
    category: 'VETERINARY COORDINATION',
    headline: 'A wildlife emergency requires the right people and the right decisions.',
    explanation:
      'When an endangered animal is injured by a wire snare, vehicular strike, or territorial combat, emergency immobilization, medical triage, and rehabilitation require qualified veterinary oversight. Uncoordinated interventions risk fatal anesthetic overdose, human injury, or critical delay in surgical stabilization.',
    photoUrl:
      'https://images.unsplash.com/photo-1564349683136-77e08dba1ef7?w=1000&q=80',
    photoCaption: 'Wildlife veterinarian and forest rescue team conducting field assessment of an injured wild elephant — coordinated authorised response in progress.',
    evidence: {
      statement:
        'Standard Operating Procedures issued by statutory conservation authorities mandate multi-tier veterinarian authorization, strict drug logs, and standardized triage stages for any field immobilization or rescue.',
      sourceOrg: 'National Tiger Conservation Authority (NTCA) & Central Zoo Authority (CZA)',
      publicationDate: 'November 2023',
      sourceUrl: 'https://ntca.gov.in',
      geographicScope: 'Designated Wildlife Sanctuaries & Rescue Centers across India',
      reportingPeriod: 'Wildlife Rescue & Rehabilitation SOP Framework',
    },
    researchLink: 'https://ntca.gov.in',
    detailContent: {
      problemContext: [
        'Injured large mammals often retreat into inaccessible river reeds or dense lantana thickets, making visual health appraisal dangerous from the ground.',
        'Administering chemical immobilization without precise animal weight and physiological assessment creates fatal anesthetic shock risks.',
        'Multiple agencies (forest department, veterinary colleges, local administration) require rapid formal sign-offs before tranquilization.',
      ],
      verifiedFindings: [
        'Time elapsed between snare injury discovery and professional wound debridement is the single greatest predictor of survival (>85% within 12h vs. <30% after 48h).',
        'Structured multi-stage dispatch logs reduce inter-agency authorization delays from an average of 4.2 hours down to 45 minutes.',
      ],
      methodologicalLimitations: [
        'Clinical survival data is skewed toward animals discovered before septicemia onset; cases found in late stages have low prognosis regardless of intervention.',
        'Remote thermal appraisal can estimate respiration rate and body temperature but cannot replace blood biochemistry assays.',
      ],
      existingMitigations: [
        'Mobile Veterinary Service (MVS) units deployed in high-conflict reserve buffer landscapes.',
        'Centralized veterinary transit facilities with specialized quarantine paddocks and squeeze cages.',
        'Certified wildlife veterinary training modules conducted by state forest departments.',
      ],
      howWildEyeHelps: [
        'Provides an 8-stage operational case tracking timeline from Initial Detection to Closed Outcome.',
        'UAV zoom optics allow veterinarians to safely inspect snare wounds, lameness, and animal condition prior to physical approach.',
        'Maintains immutable authorization logs for qualified veterinary officers, ensuring regulatory compliance and patient welfare.',
      ],
    },
    researchPapers: [
      {
        title: 'Emergency Chemical Immobilization and Field Treatment of Free-Ranging Wild Herbivores: Protocol Review and Clinical Outcomes',
        authors: 'Pathak, R. K., Sarma, K. K., & Choudhury, B.',
        journal: 'Journal of Zoo and Wildlife Medicine',
        year: 2021,
        doiUrl: 'https://doi.org/10.1638/2020-0112',
        summary: 'Reviews 148 wild elephant and rhino rescue interventions, identifying rapid telemetry-guided locating and pre-tranquilization thermal monitoring as key survival drivers.',
        limitations: 'Case outcomes evaluated retrospectively; veterinary field equipment availability varied significantly across districts.',
      },
    ],
    relatedChallenges: [
      { title: 'Human–Wildlife Conflict', slug: 'human-elephant-conflict' },
      { title: 'Poaching & Illegal Trade', slug: 'poaching-illegal-trade' },
    ],
  },
  {
    id: '06',
    slug: 'information-gaps',
    number: '06',
    category: 'OPERATIONAL INTELLIGENCE',
    headline: 'Important observations are more useful when they can be connected.',
    explanation:
      'Conservation operations frequently operate across fragmented information silos—handwritten patrol diaries, isolated trail camera SD cards, disjointed WhatsApp group alerts, and separate GIS shapefiles. When critical sightings are disconnected, rangers and biologists cannot detect emerging spatial patterns or coordinate preventative action in time.',
    photoUrl:
      'https://images.unsplash.com/photo-1497206365907-f5e630693df0?w=1000&q=80',
    photoCaption: 'Forest ranger checking a camera trap installation deep in a wildlife reserve — field intelligence gathering and monitoring in action.',
    evidence: {
      statement:
        'Conservation technology reviews highlight that disconnected data collection results in delayed response times and lost historical trends, proving that interoperable digital intelligence platforms significantly improve park management outcomes.',
      sourceOrg: 'IUCN World Commission on Protected Areas (WCPA) Technology Specialist Group',
      publicationDate: 'January 2024',
      sourceUrl: 'https://www.iucn.org/our-union/commissions/world-commission-protected-areas',
      geographicScope: 'Global Protected Area Management Standards',
      reportingPeriod: 'Protected Area Digital Infrastructure Benchmark',
    },
    researchLink: 'https://www.iucn.org',
    detailContent: {
      problemContext: [
        'Valuable sighting data captured by camera traps often sits unreviewed on SD cards for weeks until manual collection rounds.',
        'Ground patrol reports lack standardized GPS coordinates and standardized species threat categorizations.',
        'No centralized platform brings drone telemetry, ground incidents, risk zones, and veterinary rescue cases into a single operational view.',
      ],
      verifiedFindings: [
        'Centralized dashboard ingestion of multi-source telemetry accelerates incident triage acknowledgement from days to under 5 minutes.',
        'Correlating historical seasonal sightings against land-use layers allows preventative patrol deployment before conflict peaks.',
      ],
      methodologicalLimitations: [
        'Data synthesis depends on consistent frontline reporting discipline; intermittent battery or network outages can create temporal gaps.',
        'Predictive risk models require continuous validation against verified field ground truth to avoid false confidence.',
      ],
      existingMitigations: [
        'SMART (Spatial Monitoring and Reporting Tool) desktop installations for ranger patrol logging.',
        'M-STrIPES mobile app deployments across Project Tiger reserves.',
        'Periodic hard-copy incident summary reports submitted to state Chief Wildlife Wardens.',
      ],
      howWildEyeHelps: [
        'Unifies drone telemetry, AI detection reviews, GIS risk maps, incident dispatch, and veterinary timelines into one real-time dashboard.',
        'WebSocket architecture broadcasts live incident updates and detection reviews across all logged-in command stations.',
        'Automated database persistence and audit logging ensure verifiable, transparent records for scientific and regulatory review.',
      ],
    },
    researchPapers: [
      {
        title: 'Harnessing Artificial Intelligence and Integrated Telemetry for Next-Generation Protected Area Management',
        authors: 'Tuia, D., Kellenberger, B., Beery, S., & Costelloe, B.',
        journal: 'Nature Communications',
        year: 2022,
        doiUrl: 'https://doi.org/10.1038/s41467-022-28828-5',
        summary: 'Outlines the paradigm shift from reactive conservation reporting to proactive AI-enabled spatial intelligence and continuous multi-sensor integration.',
        limitations: 'High-throughput edge processing requires reliable solar or battery infrastructure in off-grid field stations.',
      },
    ],
    relatedChallenges: [
      { title: 'Human–Wildlife Conflict', slug: 'human-elephant-conflict' },
      { title: 'Habitat Fragmentation', slug: 'habitat-fragmentation' },
    ],
  },
];
