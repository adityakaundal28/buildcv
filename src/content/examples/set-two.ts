import { example, type CvExample } from "./types";

export const setTwo: CvExample[] = [
  example({
    slug: "administrator",
    role: "Administrator",
    intro:
      "An office administrator's CV showing the scale of what they keep running: people supported, invoices processed and systems maintained.",
    tips: [
      "Quantify the routine: calls, invoices, diaries, people supported.",
      "Name the software you use every day.",
      "Include one improvement you made to a process.",
    ],
    templateId: "ledger",
    name: "Rachel Donnelly",
    headline: "Office Administrator",
    location: "Belfast",
    phone: "07700 900109",
    summary:
      "Office administrator with seven years supporting professional-services teams of up to 30. Runs diaries, invoicing and supplier accounts, and introduced a document system the whole office now relies on.",
    jobs: [
      [
        "Office Administrator",
        "Lagan Surveyors",
        "Belfast",
        "Feb 2019",
        "Present",
        [
          "Manage diaries, travel and expenses for 4 directors and 26 staff.",
          "Process around 180 purchase invoices a month with payment runs on time.",
          "Moved 12 years of paper project files to SharePoint, halving retrieval time.",
          "First point of contact for 60 calls and visitors a day.",
        ],
      ],
      [
        "Receptionist and Admin Assistant",
        "Foyle Dental Group",
        "Belfast",
        "Sep 2016",
        "Jan 2019",
        [
          "Booked and confirmed 90 patient appointments a day across 5 dentists.",
          "Reduced missed appointments by 20% with reminder texts.",
          "Ordered clinical and office supplies within a £1,500 monthly budget.",
        ],
      ],
    ],
    education: [["NVQ Level 3 Business Administration", "Belfast Metropolitan College", "2015", "2016"]],
    skills: ["Microsoft 365", "SharePoint", "Sage 50", "Diary management", "Invoicing", "Minute taking", "Supplier liaison"],
  }),
  example({
    slug: "accountant",
    role: "Accountant",
    intro:
      "A part-qualified to newly qualified accountant's CV: qualification status first, then month-end, reporting and audit work with figures.",
    tips: [
      "State your qualification body and stage (ACCA, ACA, CIMA) at the top.",
      "Give the size of what you account for: turnover, entities, cost centres.",
      "Mention systems (Xero, Sage, SAP) and Excel skills specifically.",
    ],
    templateId: "marlow",
    name: "Imran Sheikh",
    headline: "ACCA Qualified Accountant",
    location: "Glasgow",
    phone: "07700 900110",
    link: "linkedin.com/in/imran-sheikh-example",
    summary:
      "ACCA-qualified accountant with six years in practice and industry. Produces monthly management accounts for a £38m group, and shortened month-end close from eight working days to five.",
    jobs: [
      [
        "Management Accountant",
        "Clydebank Foods Group",
        "Glasgow",
        "Mar 2021",
        "Present",
        [
          "Prepare monthly management accounts for 4 entities with combined turnover of £38m.",
          "Shortened month-end close from 8 working days to 5 by automating accruals.",
          "Built a margin report that identified £210,000 of under-recovered freight costs.",
          "Lead the year-end audit file; the last 2 audits closed with no adjustments.",
        ],
      ],
      [
        "Accounts Senior",
        "Kelvin & Rowe Chartered Accountants",
        "Glasgow",
        "Sep 2018",
        "Feb 2021",
        [
          "Prepared year-end accounts and tax computations for a portfolio of 45 clients.",
          "Supervised 2 trainees and reviewed their working papers.",
          "Moved 30 clients from spreadsheets to Xero.",
        ],
      ],
    ],
    education: [
      ["ACCA Member (first-time passes)", "Association of Chartered Certified Accountants", "2018", "2021"],
      ["BAcc (Hons) Accountancy, 2:1", "University of Glasgow", "2014", "2018"],
    ],
    skills: ["Management accounts", "Month-end close", "Xero", "Sage 200", "Advanced Excel", "VAT returns", "Audit preparation", "Budgeting"],
  }),
  example({
    slug: "marketing-executive",
    role: "Marketing executive",
    intro:
      "A marketing CV where every campaign has a channel, a budget and a result, so the reader sees commercial impact instead of a list of tools.",
    tips: [
      "Lead bullets with the result: leads, revenue, sign-ups, cost per acquisition.",
      "Give budgets you managed, even small ones.",
      "List platforms (GA4, HubSpot, Meta Ads) as skills in the advert's wording.",
    ],
    templateId: "harbour",
    name: "Chloe Whitfield",
    headline: "Digital Marketing Executive",
    location: "Brighton",
    phone: "07700 900111",
    link: "linkedin.com/in/chloe-whitfield-example",
    summary:
      "Digital marketing executive with four years in B2B software. Runs email, paid social and SEO for a 20-person scale-up, and doubled marketing-sourced leads in 18 months on a flat budget.",
    jobs: [
      [
        "Digital Marketing Executive",
        "Tidewater Software",
        "Brighton",
        "Aug 2022",
        "Present",
        [
          "Doubled marketing-sourced leads from 90 to 185 a month in 18 months.",
          "Manage a £9,000 monthly paid budget and cut cost per lead from £62 to £38.",
          "Grew organic traffic by 74% by rewriting 40 product and guide pages.",
          "Send a fortnightly newsletter to 12,000 subscribers with a 41% open rate.",
        ],
      ],
      [
        "Marketing Assistant",
        "Southdown Events",
        "Brighton",
        "Jul 2020",
        "Jul 2022",
        [
          "Scheduled and reported on 25 social posts a week across 4 channels.",
          "Grew Instagram followers from 3,200 to 11,500.",
          "Built email journeys that sold 30% of tickets for 6 events.",
        ],
      ],
    ],
    education: [["BA (Hons) Marketing, 2:1", "University of Sussex", "2017", "2020"]],
    skills: ["SEO", "Google Analytics 4", "Google Ads", "Meta Ads", "HubSpot", "Email marketing", "Copywriting", "A/B testing"],
    certifications: [["Google Ads Search Certification", "Google", "2024"]],
  }),
  example({
    slug: "sales-executive",
    role: "Sales executive",
    intro:
      "A sales CV that puts quota attainment first, followed by pipeline, deal size and the accounts won.",
    tips: [
      "Show target versus achieved for each year; it is the first thing a sales manager looks for.",
      "Give average deal size and sales cycle so your experience can be compared.",
      "Name your CRM and prospecting tools.",
    ],
    templateId: "banner",
    name: "Marcus Bell",
    headline: "Sales Executive",
    location: "Reading",
    phone: "07700 900112",
    summary:
      "B2B sales executive with five years selling telecoms and SaaS to small and mid-sized businesses. Over target in four of the last five years, with 118% of quota in 2024.",
    jobs: [
      [
        "Sales Executive",
        "Corvid Cloud Telephony",
        "Reading",
        "Jan 2022",
        "Present",
        [
          "Achieved 118% of a £640,000 annual quota in 2024 and 106% in 2023.",
          "Closed 74 new accounts with an average contract value of £9,200.",
          "Build pipeline through 50 outbound calls a day and partner referrals.",
          "Ranked 2nd of 14 executives for new business in 2024.",
        ],
      ],
      [
        "Business Development Representative",
        "Thames Valley Mobile",
        "Slough",
        "Mar 2019",
        "Dec 2021",
        [
          "Booked an average of 22 qualified meetings a month against a target of 16.",
          "Promoted from inbound to outbound team within 10 months.",
          "Wrote the call script later adopted by the 9-person team.",
        ],
      ],
    ],
    education: [["A-levels: Business (B), Psychology (B), PE (C)", "Reading College", "2016", "2018"]],
    skills: ["New business", "Cold calling", "Negotiation", "Salesforce", "LinkedIn Sales Navigator", "Pipeline forecasting", "Account management"],
  }),
  example({
    slug: "warehouse-operative",
    role: "Warehouse operative",
    intro:
      "A warehouse CV that makes pick rates, accuracy, licences and safety record easy to find.",
    tips: [
      "List licences (counterbalance, reach) with expiry years.",
      "Give pick rates and accuracy as numbers.",
      "A clean safety record is worth a bullet of its own.",
    ],
    templateId: "compact",
    name: "Daniel Reyes",
    headline: "Warehouse Supervisor",
    location: "Derby",
    phone: "07700 900113",
    summary:
      "Warehouse supervisor with seven years in distribution, the last three leading a shift of 12. Holds counterbalance and reach licences, and has worked four years without a reportable incident.",
    jobs: [
      [
        "Warehouse Supervisor",
        "Calder Freight",
        "Derby",
        "Mar 2021",
        "Present",
        [
          "Supervise 12 pickers and packers across two shifts.",
          "Run weekly stock checks and trace every discrepancy to its source.",
          "Met dispatch targets in 11 of the last 12 months.",
          "Trained 20 new starters in manual handling and scanner use.",
        ],
      ],
      [
        "Warehouse Operative",
        "Trentside Distribution",
        "Derby",
        "Jun 2017",
        "Feb 2021",
        [
          "Picked around 160 lines an hour at 99.6% accuracy using RF scanners.",
          "Loaded and unloaded up to 14 trailers a shift by counterbalance forklift.",
          "Worked 4 years with no reportable safety incidents.",
        ],
      ],
    ],
    education: [["5 GCSEs including Maths and English", "Derby Moor Academy", "2010", "2015"]],
    skills: ["Counterbalance forklift", "Reach truck", "RF scanning", "Stock control", "Manual handling", "Shift planning"],
    certifications: [
      ["Counterbalance Forklift Licence (RTITB)", "RTITB", "2023"],
      ["Reach Truck Licence (RTITB)", "RTITB", "2023"],
    ],
  }),
  example({
    slug: "care-assistant",
    role: "Care assistant",
    intro:
      "A care assistant's CV that pairs compassion with evidence: residents supported, qualifications held and records kept.",
    tips: [
      "Give the setting and number of residents or clients you support.",
      "List care qualifications and mandatory training with dates.",
      "Mention DBS status in one line.",
    ],
    templateId: "quiet",
    name: "Margaret Osei",
    headline: "Senior Care Assistant",
    location: "Plymouth",
    phone: "07700 900114",
    summary:
      "Senior care assistant with six years in residential dementia care. Supports 10 residents a shift, administers medication, and mentors new carers. Holds NVQ Level 3 and an enhanced DBS on the update service.",
    jobs: [
      [
        "Senior Care Assistant",
        "Hoe View Care Home",
        "Plymouth",
        "Apr 2021",
        "Present",
        [
          "Support 10 residents a shift with personal care, meals and mobility in a 42-bed home.",
          "Administer and record medication for a wing of 14 residents.",
          "Write and review care plans for 6 key residents each month.",
          "Mentored 8 new carers through their Care Certificate.",
        ],
      ],
      [
        "Care Assistant",
        "Tamar Home Care",
        "Plymouth",
        "Feb 2018",
        "Mar 2021",
        [
          "Visited up to 12 clients a day to help with washing, dressing and meals.",
          "Recorded every visit accurately in the electronic care system.",
          "Recognised twice as carer of the month from client feedback.",
        ],
      ],
    ],
    education: [["NVQ Level 3 Health and Social Care", "City College Plymouth", "2019", "2020"]],
    skills: ["Dementia care", "Medication administration", "Care planning", "Moving and handling", "Safeguarding", "End-of-life care"],
    certifications: [
      ["Care Certificate", "Skills for Care", "2018"],
      ["Emergency First Aid at Work", "St John Ambulance", "2024"],
    ],
  }),
  example({
    slug: "graphic-designer",
    role: "Graphic designer",
    intro:
      "A designer's CV kept deliberately plain so it passes application systems, with the portfolio link doing the visual work.",
    tips: [
      "Put your portfolio link in the header; it matters more than the CV's styling.",
      "Describe the brief, your role and the outcome for 2 or 3 key projects.",
      "Avoid skill bars and graphics. They cannot be read by application systems.",
    ],
    templateId: "margin",
    name: "Elena Novak",
    headline: "Graphic Designer",
    location: "Edinburgh",
    phone: "07700 900115",
    link: "elenanovak-example.design",
    summary:
      "Graphic designer with five years across branding, packaging and digital for food and drink clients. Led the rebrand of a regional brewery whose new packaging lifted supermarket sales by 23%.",
    jobs: [
      [
        "Graphic Designer",
        "Saltmarsh Studio",
        "Edinburgh",
        "Jun 2021",
        "Present",
        [
          "Led the rebrand of a regional brewery across 14 products; supermarket sales rose 23%.",
          "Design packaging, print and social assets for 9 retained clients.",
          "Present concepts directly to clients and manage 2 rounds of revisions per project.",
          "Built a shared component library in Figma that cut artwork time by a third.",
        ],
      ],
      [
        "Junior Designer",
        "Forth Print & Design",
        "Edinburgh",
        "Aug 2019",
        "May 2021",
        [
          "Produced print-ready artwork for around 30 jobs a week.",
          "Designed a 48-page annual report for a housing charity.",
          "Reduced reprints by checking every file against a preflight list.",
        ],
      ],
    ],
    education: [["BA (Hons) Graphic Design, First Class", "Edinburgh Napier University", "2015", "2019"]],
    skills: ["Branding", "Packaging design", "Adobe Illustrator", "Adobe InDesign", "Adobe Photoshop", "Figma", "Print production", "Typography"],
  }),
  example({
    slug: "data-analyst",
    role: "Data analyst",
    intro:
      "A data analyst's CV that names the tools, the question each analysis answered and the decision it led to.",
    tips: [
      "Pair each tool with something you did with it.",
      "Say what decision your analysis changed and what that was worth.",
      "Keep technical skills in one scannable list.",
    ],
    templateId: "slate",
    name: "Wei Chen",
    headline: "Data Analyst",
    location: "London",
    phone: "07700 900116",
    link: "linkedin.com/in/wei-chen-example",
    summary:
      "Data analyst with four years in e-commerce, working in SQL, Python and Power BI. Built the pricing dashboard used by 30 buyers, and an analysis of delivery promises that raised conversion by 4%.",
    jobs: [
      [
        "Data Analyst",
        "Hatchway Home",
        "London",
        "Oct 2021",
        "Present",
        [
          "Built a Power BI pricing dashboard used daily by 30 buyers and merchandisers.",
          "Analysed 2 million orders to show faster delivery promises raised conversion by 4%.",
          "Automated 11 weekly reports in Python, saving the team 15 hours a week.",
          "Designed and read out 20 A/B tests with the product team.",
        ],
      ],
      [
        "Junior Analyst",
        "Brightline Insurance",
        "Croydon",
        "Sep 2020",
        "Sep 2021",
        [
          "Wrote SQL to extract and check claims data for monthly reporting.",
          "Found a duplicate-claims pattern that recovered £48,000.",
        ],
      ],
    ],
    education: [["BSc (Hons) Mathematics and Statistics, 2:1", "University of Warwick", "2017", "2020"]],
    skills: ["SQL", "Python", "pandas", "Power BI", "Excel", "A/B testing", "Statistics", "dbt", "Data visualisation"],
  }),
];
