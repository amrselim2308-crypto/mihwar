import { LibraryCatalogItem } from './types';

export const LIB01_META = {
  publisher: 'mihwar ed',
  brandEn: 'MIHWAR',
  brandAr: 'مِحور',
  libraryCode: 'AI-TO',
  libraryNumber: '01',
  libraryTitle: 'AI-Powered Technical Office',
  bookTitle: 'AI-Powered Technical Office — Student Book',
  subtitle:
    'Practical Technical-Office Engineering Workflows, Verification Disciplines, and Controlled AI Integration for MEP, Landscape, and Irrigation Projects',
  author: 'Eng. Amr Selim',
  authorAr: 'م. عمرو سليم',
  docId: 'AS-AI-TO-01-EN-REV00',
  edition: 'Edition 1.0',
  revision: 'REV00',
  language: 'English Edition',
  philosophy:
    'AI assists the engineer. Engineering judgment remains with the engineer.',
  philosophyAr:
    'الذكاء الاصطناعي أداة مساعدة للمهندس، أما الحكم الهندسي والمسؤولية فيبقيان للمهندس.',
  pdfUrl: '/books/AS-AI-TO-01-EN-REV00.pdf',
  htmlUrl: '/books/AS-AI-TO-01-EN-REV00.html',
};

export const LIBRARIES_CATALOG: LibraryCatalogItem[] = [
  {
    id: 'lib-01',
    code: 'AI-TO',
    number: '01',
    titleEn: 'AI-Powered Technical Office',
    titleAr: 'المكتب الفني المدعوم بالذكاء الاصطناعي',
    folderName: '01_AI_POWERED_TECHNICAL_OFFICE',
    deliverablesSummary:
      '10 Modules · 30 Full Lessons · Student Book (≥90 pp) · Instructor Guide · Workbook · Slide Outlines',
    status: 'published',
    docIdEn: 'AS-AI-TO-01-EN-REV00',
    pdfUrlEn: '/books/AS-AI-TO-01-EN-REV00.pdf',
    htmlUrlEn: '/books/AS-AI-TO-01-EN-REV00.html',
  },
  {
    id: 'lib-02',
    code: 'PL',
    number: '02',
    titleEn: 'Engineering AI Prompt Library',
    titleAr: 'مكتبة أوامر الذكاء الاصطناعي الهندسية',
    folderName: '02_ENGINEERING_AI_PROMPT_LIBRARY',
    deliverablesSummary: '18 Collections · ≥10 Structured Prompts Each · Failure Cases & Verification Notes',
    status: 'planned',
  },
  {
    id: 'lib-03',
    code: 'BOQ',
    number: '03',
    titleEn: 'BOQ Review Toolkit',
    titleAr: 'عدة مراجعة جداول الكميات',
    folderName: '03_BOQ_REVIEW_TOOLKIT',
    deliverablesSummary: 'Core Book · Practice Workbook · Field Checklist Guide · Excel Tool Specs',
    status: 'planned',
  },
  {
    id: 'lib-04',
    code: 'SD',
    number: '04',
    titleEn: 'Shop Drawing Toolkit',
    titleAr: 'عدة الرسومات التنفيذية',
    folderName: '04_SHOP_DRAWING_TOOLKIT',
    deliverablesSummary: 'Core Book · Practice Workbook · MEP/Landscape/Irrigation Content Lists & Checklists',
    status: 'planned',
  },
  {
    id: 'lib-05',
    code: 'UC',
    number: '05',
    titleEn: 'Utility Coordination Toolkit',
    titleAr: 'عدة تنسيق المرافق والبنية التحتية',
    folderName: '05_UTILITY_COORDINATION_TOOLKIT',
    deliverablesSummary: 'Core Book · Register Templates · Clash & NOC Tracking Guide',
    status: 'planned',
  },
  {
    id: 'lib-06',
    code: 'LE',
    number: '06',
    titleEn: 'Landscape Engineering Toolkit',
    titleAr: 'عدة هندسة تنسيق المواقع',
    folderName: '06_LANDSCAPE_ENGINEERING_TOOLKIT',
    deliverablesSummary: 'Core Book · Practice Workbook · Hardscape/Softscape QC Checklists',
    status: 'planned',
  },
  {
    id: 'lib-07',
    code: 'IE',
    number: '07',
    titleEn: 'Irrigation Engineering Toolkit',
    titleAr: 'عدة هندسة شبكات الري',
    folderName: '07_IRRIGATION_ENGINEERING_TOOLKIT',
    deliverablesSummary: 'Core Book · Calculation Workbook Specs · Commissioning Checklists',
    status: 'planned',
  },
  {
    id: 'lib-08',
    code: 'TS',
    number: '08',
    titleEn: 'Technical Submittals',
    titleAr: 'الاعتمادات الفنية والمواد',
    folderName: '08_TECHNICAL_SUBMITTALS',
    deliverablesSummary: 'Core Book · Compliance Matrix Templates · Review Cycle Checklists',
    status: 'planned',
  },
  {
    id: 'lib-09',
    code: 'TOH',
    number: '09',
    titleEn: 'Technical Office Handbook',
    titleAr: 'المرجع الشامل للمكتب الفني',
    folderName: '09_TECHNICAL_OFFICE_HANDBOOK',
    deliverablesSummary: 'Comprehensive 80+ Page Technical Office Operations & Career Manual',
    status: 'planned',
  },
  {
    id: 'lib-10',
    code: 'KIT',
    number: '10',
    titleEn: 'AI Technical Office Starter Kit',
    titleAr: 'حقيبة البدء السريع للمكتب الفني',
    folderName: '10_AI_TECHNICAL_OFFICE_STARTER_KIT',
    deliverablesSummary: '7-Day Launch Plan · 20 Starter Prompts · Confidentiality Rules & Cheat Sheets',
    status: 'planned',
  },
];

export const LIB01_COPYRIGHT_DISCLAIMER = {
  title: 'Copyright, Engineering Disclaimer & Data Transparency Notice',
  paragraphs: [
    '© mihwar ed — Mihwar Publishing Platform (منصة مِحور). Authored by Eng. Amr Selim. Document ID: AS-AI-TO-01-EN-REV00. All rights reserved.',
    'Core Philosophy: AI assists the engineer. Engineering judgment remains with the engineer.',
    'Engineering Disclaimer: This Student Book contains illustrative workflows, hypothetical training scenarios, symbolic parameters, and structured prompt templates prepared strictly for professional education and internal technical-office training. It is NOT a project specification, design calculation package, authority guideline, or construction document.',
    'Mandatory Project Verification: Every engineering threshold, material grade, clearance dimension, pipe/duct sizing rule, testing pressure, submittal code, and contractual clause must be verified against the signed Contract Documents, Project Specifications, Approved Drawings, Manufacturer Datasheets, and Local Authority Requirements [REQUIRES VERIFICATION] before issue or site execution.',
    'Confidentiality & Data Protection: All project identifiers used in this book (Project A, Client X, Consultant Y, Authority Z) are synthetic training placeholders. No confidential client drawings, proprietary project pricing, or restricted authority records are reproduced herein.',
  ],
};

export const LIB01_HOW_TO_USE = {
  title: 'How to Use This Student Book',
  intro:
    'This manual is structured for junior-to-mid technical-office engineers, site engineers transitioning indoors, and fresh graduates entering MEP, landscape, and irrigation teams across Gulf, Egypt, and MENA infrastructure developments.',
  pillars: [
    {
      label: '1. Read Why Before How',
      detail:
        'Each of the 30 lessons opens with a realistic hypothetical technical-office incident before introducing workflows or AI prompts. Understand the operational failure mode first so you never automate a bad habit.',
    },
    {
      label: '2. Respect Every Data Stamp',
      detail:
        'Every worked example, diagram, and table carries an explicit stamp (HYPOTHETICAL TRAINING DATA, ILLUSTRATIVE ASSUMPTION, PRELIMINARY CALCULATION, or ILLUSTRATIVE – NOT FOR CONSTRUCTION). Treat unverified numbers as training placeholders only.',
    },
    {
      label: '3. Practice Without AI Before Prompting',
      detail:
        'Follow the manual step-by-step workflow and solve the Spot-the-Error challenge yourself before reading the AI-Assisted section. An engineer who cannot verify an answer manually cannot safely delegate drafting to an AI tool.',
    },
    {
      label: '4. Complete the Field Checklist & Self-Check Quiz',
      detail:
        'Every lesson closes with a tickable verification checklist, a practical exercise (model answer at the back), and a 5-question self-check quiz so you can apply the method directly on Monday morning.',
    },
  ],
};

export const LIB01_LEARNING_PATH = [
  {
    phase: 'Phase I — Foundations & Prompt Engineering (Modules 1–2 · Lessons 01–06)',
    focus:
      'Establish engineering judgment boundaries, hallucination controls, structured prompt architecture, and confidentiality hygiene.',
  },
  {
    phase: 'Phase II — Specifications & BOQ Intelligence (Modules 3–4 · Lessons 07–12)',
    focus:
      'Extract obligations from technical specifications, detect scope gaps, audit BOQ quantities against drawings, and flag variation traps.',
  },
  {
    phase: 'Phase III — Drawings & Utility Coordination (Modules 5–6 · Lessons 13–18)',
    focus:
      'Structure shop-drawing compliance reviews, resolve MEP/landscape/irrigation interfaces, and maintain traceable utility clash and NOC logs.',
  },
  {
    phase: 'Phase IV — Submittals & Formal Communication (Modules 7–8 · Lessons 19–24)',
    focus:
      'Build airtight compliance matrices, analyze consultant rejection codes, and draft crisp RFIs, MOMs, and contractual notices.',
  },
  {
    phase: 'Phase V — Quality Gates & Team Governance (Modules 9–10 · Lessons 25–30)',
    focus:
      'Verify every AI output systematically, eliminate false certainty, standardize team SOPs, and scale safe workflows across the technical office.',
  },
];

export const LIB01_GLOSSARY_EN_AR: {
  en: string;
  ar: string;
  definition: string;
}[] = [
  {
    en: 'Bill of Quantities (BOQ)',
    ar: 'جدول الكميات',
    definition:
      'Contractual schedule itemizing measured work items, units, quantities, and rates for pricing and interim valuation.',
  },
  {
    en: 'Shop Drawing',
    ar: 'الرسومات التنفيذية (شوب دروينج)',
    definition:
      'Detailed contractor-prepared installation drawing coordinated with site levels, equipment submittals, and other trades.',
  },
  {
    en: 'Request for Information (RFI)',
    ar: 'طلب استفسار فني',
    definition:
      'Formal tracked query submitted by the contractor to clarify conflicts, omissions, or ambiguities in contract documents.',
  },
  {
    en: 'Material Approval Request (MAR / MAS)',
    ar: 'طلب اعتماد مواد',
    definition:
      'Formal submittal demonstrating proposed product compliance with project specifications and vendor requirements.',
  },
  {
    en: 'Method Statement (MS)',
    ar: 'بيان طريقة التنفيذ',
    definition:
      'Step-by-step sequence detailing installation, testing, safety, QA/QC hold points, and supervision.',
  },
  {
    en: 'Compliance Matrix',
    ar: 'مصفوفة المطابقة الفنية',
    definition:
      'Clause-by-clause table comparing specified contract requirements against proposed product or drawing performance.',
  },
  {
    en: 'No Objection Certificate (NOC)',
    ar: 'شهادة عدم ممانعة',
    definition:
      'Written clearance issued by statutory utility or municipal authorities permitting excavation or crossing works.',
  },
  {
    en: 'Clash Detection Log',
    ar: 'سجل التعارضات الهندسية',
    definition:
      'Controlled register tracking spatial or functional conflicts between MEP, utility, structural, and landscape elements.',
  },
  {
    en: 'Provisional Sum',
    ar: 'مبلغ احتياطي مشروط',
    definition:
      'Contract allowance reserved for work whose scope or quantity is not fully defined at tender stage.',
  },
  {
    en: 'As-Built Drawing',
    ar: 'رسومات ما تم تنفيذه فعلياً',
    definition:
      'Final verified drawing capturing exact installed coordinates, elevations, pipe sizes, and field modifications.',
  },
  {
    en: 'Minutes of Meeting (MOM)',
    ar: 'محضر اجتماع فني',
    definition:
      'Action-oriented record capturing technical decisions, responsible parties, and target dates without altering contract authority.',
  },
  {
    en: 'Transmittal',
    ar: 'إرسالية تسليم مستندات',
    definition:
      'Controlled cover record establishing submission date, revision code, document list, and recipient acknowledgment.',
  },
  {
    en: 'Hydrostatic Pressure Test',
    ar: 'اختبار الضغط الهيدروستاتيكي',
    definition:
      'Pressurized leak and strength test conducted on closed piping networks per project specification [REQUIRES VERIFICATION].',
  },
  {
    en: 'Hydrozoning',
    ar: 'تقسيم مناطق الري حسب الاحتياج المائي',
    definition:
      'Grouping landscape plant types with similar water demand, exposure, and soil infiltration onto separate irrigation valves.',
  },
  {
    en: 'Infiltration / Invert Level (IL)',
    ar: 'منسوب قاع الماسورة',
    definition:
      'Internal bottom elevation of a gravity pipe or drainage channel critical for slope and utility crossing clearance.',
  },
  {
    en: 'Inspection & Test Plan (ITP)',
    ar: 'خطة الفحص والاختبار',
    definition:
      'Quality assurance schedule defining witness points, hold points, acceptance criteria, and responsible sign-offs.',
  },
  {
    en: 'Variation Order (VO)',
    ar: 'أمر تغييري تعاقدي',
    definition:
      'Formal contractual instruction modifying scope, quantity, specification, or time subject to contract notice clauses.',
  },
  {
    en: 'AI Hallucination',
    ar: 'هلوسة الذكاء الاصطناعي (معلومات مختلقة)',
    definition:
      'Confident generation of non-existent standards, clause numbers, product ratings, or fabricated calculations by a language model.',
  },
];

export const LIB01_TEMPLATES: {
  id: string;
  title: string;
  purpose: string;
  columnsOrFields: string[];
}[] = [
  {
    id: 'TPL-01',
    title: 'Master Prompt Brief Card (R-C-I-K-O-V Framework)',
    purpose: 'Standardized structure for safe, auditable technical-office AI prompting.',
    columnsOrFields: [
      'Role (Engineer / Discipline)',
      'Context (Project Stage, Trade, Authority Framework)',
      'Input (Exact Verified Excerpt / Table)',
      'Constraints (Zero Invention, Symbolic Values, Tag Uncertainties)',
      'Output Format (Structured Table / Checklist)',
      'Verification Plan (What the Engineer Checks Before Use)',
    ],
  },
  {
    id: 'TPL-02',
    title: 'Specification Obligation Extraction Register',
    purpose: 'Tracks specification clauses across tender, procurement, and submittal teams.',
    columnsOrFields: [
      'Spec Section',
      'Trade',
      'Requirement Summary',
      'Symbolic/Actual Parameter',
      'Submittal Needed',
      'Test / ITP Hold Point',
      'Verification Status [REQUIRES VERIFICATION]',
    ],
  },
  {
    id: 'TPL-03',
    title: 'BOQ vs. Drawing Cross-Check Log',
    purpose: 'Identifies omissions, unit mismatches, and quantity variances prior to tender close or IPC.',
    columnsOrFields: [
      'BOQ Item Ref',
      'Description & Unit',
      'BOQ Qty',
      'Drawing Takeoff Qty',
      'Variance',
      'Root Cause Category',
      'Action (RFI / Rate Impact / Clarification)',
    ],
  },
  {
    id: 'TPL-04',
    title: 'Utility Coordination & Clash Tracking Register',
    purpose: 'Maintains auditable tracking of crossing conflicts without misreporting unconfirmed points.',
    columnsOrFields: [
      'Point ID',
      'Grid / Chainage',
      'Service A (IL / Top)',
      'Service B (IL / Top)',
      'Status (Potential Point / Confirmed Clash)',
      'Proposed Solution',
      'Authority NOC Ref',
      'Owner & Target Date',
    ],
  },
  {
    id: 'TPL-05',
    title: 'Technical Submittal Compliance Matrix',
    purpose: 'Prevents Code C/D rejections by proving clause-by-clause technical conformity.',
    columnsOrFields: [
      'Spec Clause Ref',
      'Specified Requirement',
      'Proposed Material / System Data',
      'Compliance (Comply / Deviate / Clarify)',
      'Supporting Page / Test Ref',
      'Engineer Sign-Off',
    ],
  },
];

export const LIB01_REFERENCES: {
  organization: string;
  domain: string;
  verificationNote: string;
}[] = [
  {
    organization: 'ASHRAE (American Society of Heating, Refrigerating and Air-Conditioning Engineers)',
    domain: 'HVAC load calculations, ventilation, psychrometrics, and commissioning frameworks',
    verificationNote: '[REQUIRES VERIFICATION] — Verify exact edition and edition year stated in Project A Mechanical Specifications.',
  },
  {
    organization: 'NFPA (National Fire Protection Association)',
    domain: 'Fire protection, sprinkler, standpipe, and life-safety coordination references',
    verificationNote: '[REQUIRES VERIFICATION] — Verify applicable standard number and Civil Defense authority amendments.',
  },
  {
    organization: 'ISO 19650 Series',
    domain: 'BIM & technical-office document control, CDE naming, and revision status codes',
    verificationNote: '[REQUIRES VERIFICATION] — Verify against Project A BIM Execution Plan (BEP) and Consultant Y CAD/BIM standards.',
  },
  {
    organization: 'ASTM / BS / EN Standards',
    domain: 'Piping materials, soil testing, concrete, aggregates, and geotextile testing frameworks',
    verificationNote: '[REQUIRES VERIFICATION] — Never quote clause numbers from memory; verify exact standard designations in Specifications.',
  },
  {
    organization: 'CSI MasterFormat / POMI / CESMM Principles',
    domain: 'Specification division numbering and standard methods of BOQ measurement',
    verificationNote: '[REQUIRES VERIFICATION] — Verify whether Project A Contract uses POMI, CESMM, NRM2, or custom preamble rules.',
  },
  {
    organization: 'Local Municipal, Water, Power, Telecom & Transport Authorities',
    domain: 'Utility corridor clearances, cover depths, trench reinstatement, and NOC procedures',
    verificationNote: '[REQUIRES VERIFICATION] — Verify current authority standard drawings and NOC conditions prior to any trenching or crossing.',
  },
];

export const LIB01_LIMITS_OF_BOOK = {
  title: 'Limits of This Book',
  intro:
    'Every engineering reference gains credibility by declaring plainly what it covers and what lies outside its boundaries.',
  limits: [
    {
      heading: '1. Not a Replacement for Contract Specifications or Codes',
      detail:
        'Nothing in this book overrides the signed Contract Documents, Employer Requirements, Project Specifications, IFC Drawings, or statutory authority regulations. All regulatory or standard references require primary-source verification.',
    },
    {
      heading: '2. Hypothetical Numbers and Symbolic Parameters Only',
      detail:
        'All dimensions, pressures, flow rates, BOQ quantities, and clash counts in worked examples are synthetic training values marked HYPOTHETICAL TRAINING DATA or PRELIMINARY CALCULATION. They must never be copied into real tenders, submittals, or site instructions.',
    },
    {
      heading: '3. Illustrative Diagrams Are Not For Construction',
      detail:
        'All schematics and cross-sections carry the stamp ILLUSTRATIVE – NOT FOR CONSTRUCTION. Actual clearances, pipe bedding, thrust blocks, valve chamber details, and rebar layouts must be taken from approved IFC and shop drawings.',
    },
    {
      heading: '4. Rapid Evolution of AI Software Tools',
      detail:
        'Commercial AI interfaces, context limits, and file-parsing capabilities change frequently. The durable skills taught here—structured prompting, source grounding, independent engineering verification, and confidentiality discipline—remain valid regardless of software vendor.',
    },
    {
      heading: '5. Non-Delegable Professional Liability',
      detail:
        'An AI language model cannot sign a transmittal, witness a pressure test, hold a statutory license, or bear contractual liability. AI assists the engineer. Engineering judgment remains with the engineer.',
    },
  ],
};
