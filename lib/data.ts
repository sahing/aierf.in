export interface Course {
  id: string;
  title: string;
  category: string;
  duration: string;
  eligibility: string;
  description: string;
  careerProspects: string[];
  popularInstitutions?: string;
  isFeatured?: boolean;
  isActive: boolean;
}

export interface StudentQuery {
  id: string;
  name: string;
  mobile: string;
  email: string;
  courseInterested: string;
  currentQualification: string;
  serviceNeeded: 'Counselling' | 'Education Loan' | 'Scholarship' | 'Admission Support' | 'Student Credit Card' | 'Passport & Visa' | 'Job Placement';
  message: string;
  status: 'New' | 'Under Review' | 'Contacted' | 'Approved' | 'Closed' | 'Resolved';
  createdAt: string;
  counselorNotes?: string;
  reminderSentAt?: string;
  reminderCount?: number;
}

export interface JobPosting {
  id: string;
  title: string;
  companyName: string;
  category: string;
  jobType: string; // 'Full-time' | 'Part-time' | 'Contract' | 'Work From Home'
  location: string;
  salaryRange: string;
  experience: string;
  openings: number;
  description: string;
  requirements: string;
  isUrgent: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface ServiceDetail {
  id: string;
  title: string;
  iconName: string;
  description: string;
  features: string[];
}

export const INITIAL_JOBS: JobPosting[] = [
  {
    id: 'job-1',
    title: 'Senior ICU & Ward Staff Nurse (Female/Male)',
    companyName: 'Apollo Super Speciality Hospital / Multi-Speciality Clinics',
    category: 'Healthcare',
    jobType: 'Full-time',
    location: 'Kolkata & Siliguri, West Bengal',
    salaryRange: '₹18,000 - ₹35,000 / month',
    experience: '1 - 4 Years (B.Sc / GNM Nursing)',
    openings: 15,
    description: 'Urgent requirement for GNM / B.Sc registered nurses for ICU, OT, and general wards in leading NMC & WBNC approved hospital chains.',
    requirements: 'WBNC / State Nursing Council Registration mandatory, basic BLS/ACLS training, shift flexibility.',
    isUrgent: true,
    isActive: true,
    createdAt: '2026-08-15T09:00:00Z',
  },
  {
    id: 'job-2',
    title: 'Educational Counsellor & Telecaller Executive',
    companyName: 'Career Lift Consultancy Head Office',
    category: 'Education & Counselling',
    jobType: 'Full-time',
    location: 'Amdanga / Barasat, West Bengal',
    salaryRange: '₹12,000 - ₹25,000 / month + Incentives',
    experience: '0 - 2 Years (Freshers Welcome)',
    openings: 8,
    description: 'Guide aspiring students for college admissions, course selection, and WBSCC education loan applications. Provide high-quality voice support.',
    requirements: 'Fluent Bengali and Hindi communication, basic computer proficiency, customer-centric attitude.',
    isUrgent: true,
    isActive: true,
    createdAt: '2026-08-16T10:30:00Z',
  },
  {
    id: 'job-3',
    title: 'Customer Support Executive (BPO / Voice & Non-Voice)',
    companyName: 'Tech Mahindra / Wipro BPO Solutions',
    category: 'Customer Service',
    jobType: 'Full-time',
    location: 'Salt Lake Sector V, Kolkata',
    salaryRange: '₹16,000 - ₹30,000 / month',
    experience: '0 - 3 Years',
    openings: 30,
    description: 'Inbound and outbound voice and chat support for telecom, banking, and e-commerce clients. Day & night shift positions available.',
    requirements: '10+2 or Graduate in any stream, good verbal communication skills, active listening.',
    isUrgent: true,
    isActive: true,
    createdAt: '2026-08-18T14:10:00Z',
  },
  {
    id: 'job-4',
    title: 'Full Stack React & Node.js Developer',
    companyName: 'Leading IT Product & SaaS Firm',
    category: 'IT & Software',
    jobType: 'Full-time / Hybrid',
    location: 'Kolkata / Remote',
    salaryRange: '₹35,000 - ₹70,000 / month',
    experience: '2 - 5 Years',
    openings: 5,
    description: 'Building scalable web applications, REST APIs, and microservices using Next.js, Node.js, and SQL/MongoDB databases.',
    requirements: 'Proficiency in TypeScript, React, Next.js, SQL/PostgreSQL, Git, REST API integration.',
    isUrgent: true,
    isActive: true,
    createdAt: '2026-08-19T11:00:00Z',
  },
  {
    id: 'job-5',
    title: 'Hospitality & Guest Relations Executive',
    companyName: '5-Star Luxury Resort & Hotel Group',
    category: 'Hospitality',
    jobType: 'Full-time',
    location: 'Kolkata & Digha',
    salaryRange: '₹15,000 - ₹26,000 / month + Free Food & Accommodation',
    experience: '1 - 3 Years (Diploma / Degree in Hotel Management)',
    openings: 10,
    description: 'Front desk management, guest reception, room allocation, and delivering high-class hospitality services.',
    requirements: 'Pleasing personality, strong communication in English and Hindi, hospitality background.',
    isUrgent: false,
    isActive: true,
    createdAt: '2026-08-20T08:45:00Z',
  },
  {
    id: 'job-6',
    title: 'Accounts & GST Tally Prime Executive',
    companyName: 'Commercial Logistics & Trade Enterprise',
    category: 'Finance & Accounts',
    jobType: 'Full-time',
    location: 'Barasat / Madhyamgram, West Bengal',
    salaryRange: '₹16,000 - ₹28,000 / month',
    experience: '1 - 3 Years (B.Com)',
    openings: 4,
    description: 'Day-to-day book-keeping, invoicing, Tally Prime entries, GST filing, and bank reconciliation.',
    requirements: 'B.Com graduate with sound knowledge of Tally Prime, MS Excel, and GST returns.',
    isUrgent: false,
    isActive: true,
    createdAt: '2026-08-20T15:20:00Z',
  },
  {
    id: 'job-7',
    title: 'Medical Lab Technician (DMLT / BMLT)',
    companyName: 'Pathkind Diagnostics & Dr. Lal PathLabs',
    category: 'Healthcare',
    jobType: 'Full-time',
    location: 'Kolkata & North 24 Parganas',
    salaryRange: '₹14,000 - ₹24,000 / month',
    experience: '1 - 3 Years (DMLT / BMLT)',
    openings: 8,
    description: 'Blood sample collection, hematology testing, pathology report generation, and lab equipment maintenance.',
    requirements: 'DMLT / BMLT registration, proficiency in blood draw procedures and automated analyzers.',
    isUrgent: true,
    isActive: true,
    createdAt: '2026-08-21T06:00:00Z',
  },
  {
    id: 'job-8',
    title: 'Retail Store Manager & Fashion Sales Executive',
    companyName: 'Reliance Trends & Pantaloons Retail',
    category: 'Customer Service',
    jobType: 'Full-time',
    location: 'Barasat & Kolkata Malls',
    salaryRange: '₹13,000 - ₹22,000 / month + Sales Bonus',
    experience: '0 - 3 Years (10+2 / Graduate)',
    openings: 12,
    description: 'Assisting retail customers, inventory stocking, cashiering, and maintaining visual store aesthetics.',
    requirements: 'Energetic personality, active customer service mindset, willingness to work in retail store hours.',
    isUrgent: false,
    isActive: true,
    createdAt: '2026-08-21T07:15:00Z',
  },
  {
    id: 'job-9',
    title: 'Pharmacist & Medical Store Sales Executive',
    companyName: 'Apollo Pharmacy & MedPlus Chains',
    category: 'Healthcare',
    jobType: 'Full-time',
    location: 'Kolkata & Suburban West Bengal',
    salaryRange: '₹15,000 - ₹25,000 / month',
    experience: '0 - 2 Years (D.Pharm / B.Pharm)',
    openings: 6,
    description: 'Dispensing prescription medicines, customer counseling, stock management, and POS billing.',
    requirements: 'State Pharmacy Council Registered Pharmacist licence mandatory.',
    isUrgent: true,
    isActive: true,
    createdAt: '2026-08-21T08:00:00Z',
  },
  {
    id: 'job-10',
    title: 'Data Entry & Back Office Operations Assistant',
    companyName: 'Global Administrative Services',
    category: 'Customer Service',
    jobType: 'Full-time',
    location: 'Salt Lake / Barasat',
    salaryRange: '₹12,000 - ₹18,000 / month',
    experience: '0 - 1 Year (Freshers Welcome)',
    openings: 10,
    description: 'Digitizing physical documents, MS Excel data management, email correspondence, and database updates.',
    requirements: 'Minimum 30 WPM typing speed, MS Office (Word/Excel) knowledge.',
    isUrgent: false,
    isActive: true,
    createdAt: '2026-08-21T08:20:00Z',
  }
];

export const INITIAL_COURSES: Course[] = [
  {
    id: 'c-1',
    title: 'MBBS (Bachelor of Medicine, Bachelor of Surgery)',
    category: 'Medical',
    duration: '5.5 Years (Incl. Internship)',
    eligibility: '10+2 with Physics, Chemistry, Biology (Min 50%) & NEET Qualified',
    description: 'Premier medical degree preparing compassionate doctors with clinical mastery and direct admission guidance in top NMC-recognized institutions.',
    careerProspects: ['Doctor', 'Surgeon', 'Medical Researcher', 'Hospital Administrator', 'Civil Medical Officer'],
    popularInstitutions: 'Top Govt & Private Medical Colleges in India & Abroad',
    isFeatured: true,
    isActive: true,
  },
  {
    id: 'c-2',
    title: 'B.Sc Nursing & GNM Nursing',
    category: 'Nursing',
    duration: '3 to 4 Years',
    eligibility: '10+2 with Science (PCB) or Any Stream for GNM (Min 45%)',
    description: 'High-demand healthcare program providing hands-on hospital training, state nursing council registration, and 100% job placement support.',
    careerProspects: ['Registered Nurse', 'Nursing Officer', 'Clinical Instructor', 'ICU Specialist', 'Healthcare Supervisor'],
    popularInstitutions: 'INC & WBNC Approved Nursing Colleges',
    isFeatured: true,
    isActive: true,
  },
  {
    id: 'c-3',
    title: 'B.Tech Computer Science & AI/ML',
    category: 'Engineering',
    duration: '4 Years',
    eligibility: '10+2 with Physics, Mathematics & Chemistry (Min 45%)',
    description: 'Cutting-edge engineering program covering software engineering, artificial intelligence, cloud computing, and modern web tech.',
    careerProspects: ['Software Developer', 'AI/ML Engineer', 'Data Scientist', 'Cloud Architect', 'Tech Entrepreneur'],
    popularInstitutions: 'AICTE & UGC Recognized Universities',
    isFeatured: true,
    isActive: true,
  },
  {
    id: 'c-4',
    title: 'B.Pharm & D.Pharm (Pharmacy)',
    category: 'Pharmacy',
    duration: '2 to 4 Years',
    eligibility: '10+2 with Physics, Chemistry, Biology/Mathematics',
    description: 'Comprehensive pharmaceutical science course leading to PCI registered pharmacist licensure, drug manufacturing, and retail pharmacy.',
    careerProspects: ['Registered Pharmacist', 'Drug Inspector', 'Pharma Quality Control', 'Medical Representative'],
    popularInstitutions: 'PCI Approved Pharmacy Colleges',
    isFeatured: true,
    isActive: true,
  },
  {
    id: 'c-5',
    title: 'BBA & MBA (Management & Hospital Management)',
    category: 'Management',
    duration: '2 to 3 Years',
    eligibility: '10+2 for BBA / Graduation in Any Stream for MBA',
    description: 'Leadership and business administration program with specialized streams in Hospital Management, HR, Finance, and Marketing.',
    careerProspects: ['Hospital Manager', 'Business Analyst', 'HR Manager', 'Marketing Executive', 'Entrepreneur'],
    popularInstitutions: 'Top B-Schools & AICTE Approved Institutes',
    isFeatured: true,
    isActive: true,
  },
  {
    id: 'c-6',
    title: 'LL.B & BA LL.B (Law)',
    category: 'Law',
    duration: '3 to 5 Years',
    eligibility: '10+2 for 5-yr Integrated / Graduation for 3-yr LL.B',
    description: 'Bar Council of India approved legal education program offering constitutional law, corporate jurisprudence, and litigation practice.',
    careerProspects: ['Advocate', 'Legal Advisor', 'Judicial Officer', 'Corporate Legal Consultant', 'Cyber Law Expert'],
    popularInstitutions: 'BCI Approved Law Colleges',
    isFeatured: true,
    isActive: true,
  },
  {
    id: 'c-7',
    title: 'BMLT & Paramedical Sciences',
    category: 'Paramedical',
    duration: '3 Years + Internship',
    eligibility: '10+2 with Science (PCB)',
    description: 'Bachelor in Medical Laboratory Technology, Operation Theatre Technology, and Diagnostic Radiology with intensive clinical internship.',
    careerProspects: ['Lab Technologist', 'Radiology Technician', 'OT Specialist', 'Pathology Lab Manager'],
    popularInstitutions: 'State Medical Faculty Approved Centers',
    isFeatured: false,
    isActive: true,
  },
  {
    id: 'c-8',
    title: 'BCA & MCA (Computer Applications)',
    category: 'IT',
    duration: '2 to 3 Years',
    eligibility: '10+2 with Mathematics or Computer Science',
    description: 'Industry-driven IT degree specializing in full-stack software development, database administration, and mobile application engineering.',
    careerProspects: ['Full Stack Developer', 'System Analyst', 'Database Administrator', 'Web Application Engineer'],
    popularInstitutions: 'UGC Recognized Universities',
    isFeatured: false,
    isActive: true,
  },
  {
    id: 'c-9',
    title: 'B.Sc & M.Sc Pure & Applied Science',
    category: 'Science',
    duration: '3 to 2 Years',
    eligibility: '10+2 in Science stream',
    description: 'In-depth scientific education in Physics, Chemistry, Biotechnology, Microbiology, and Mathematics preparing for research and academia.',
    careerProspects: ['Research Scientist', 'Lab Analyst', 'Professor', 'Quality Assurance Manager'],
    popularInstitutions: 'UGC & State Universities',
    isFeatured: false,
    isActive: true,
  },
  {
    id: 'c-10',
    title: 'B.Com & M.Com (Commerce & Finance)',
    category: 'Commerce',
    duration: '3 to 2 Years',
    eligibility: '10+2 in Commerce or Science',
    description: 'Core financial, accounting, taxation, and auditing curriculum for careers in banking, corporate finance, and Chartered Accountancy preparation.',
    careerProspects: ['Accountant', 'Financial Auditor', 'Tax Consultant', 'Banking Executive'],
    popularInstitutions: 'NAAC Accredited Colleges',
    isFeatured: false,
    isActive: true,
  }
];

export const INITIAL_QUERIES: StudentQuery[] = [
  {
    id: 'q-101',
    name: 'Subhajit Biswas',
    mobile: '+91 98321 45678',
    email: 'subhajit.biswas@example.com',
    courseInterested: 'B.Sc Nursing',
    currentQualification: '10+2 Science (WBCHSE) - 82%',
    serviceNeeded: 'Scholarship',
    message: 'I want to apply for B.Sc Nursing under Aikyashree / Swami Vivekananda Scholarship. Kindly guide me through the college selection and documentation process.',
    status: 'Under Review',
    createdAt: '2026-08-05T10:30:00Z',
    counselorNotes: 'Candidate is eligible for SVMCM. Scheduled call for college verification.'
  },
  {
    id: 'q-102',
    name: 'Priya Sharma',
    mobile: '+91 81005 98765',
    email: 'priya.sharma@example.com',
    courseInterested: 'B.Tech Computer Science',
    currentQualification: '10+2 PCM - 88%',
    serviceNeeded: 'Student Credit Card',
    message: 'Looking for assistance with West Bengal Student Credit Card loan application for B.Tech admission.',
    status: 'New',
    createdAt: '2026-08-06T09:15:00Z'
  },
  {
    id: 'q-105',
    name: 'Rajesh Mondal',
    mobile: '+91 98765 12340',
    email: 'rajesh.mondal@example.com',
    courseInterested: 'MBBS Medical Admission',
    currentQualification: '10+2 Science (PCB) - 86%',
    serviceNeeded: 'Counselling',
    message: 'Urgent counselling requested for NMC recognized medical college seat matrix and fee structure in West Bengal and Karnataka.',
    status: 'New',
    createdAt: '2026-08-02T10:00:00Z'
  },
  {
    id: 'q-103',
    name: 'Anirban Das',
    mobile: '+91 70034 11223',
    email: 'anirban.das@example.com',
    courseInterested: 'MBBS Medical',
    currentQualification: 'NEET 2026 Qualified',
    serviceNeeded: 'Education Loan',
    message: 'Need complete guidance for nationalized bank education loan for MBBS admission with low interest rate and easy EMI grace period.',
    status: 'Contacted',
    createdAt: '2026-08-04T14:20:00Z',
    counselorNotes: 'Provided bank checklist and co-applicant eligibility guidelines.'
  },
  {
    id: 'q-104',
    name: 'Mehena Khatun',
    mobile: '+91 91234 56789',
    email: 'mehena.khatun@example.com',
    courseInterested: 'MBA Hospital Management',
    currentQualification: 'B.Sc Graduate - 74%',
    serviceNeeded: 'Admission Support',
    message: 'Requesting admission counselling for top Hospital Management colleges in Kolkata and West Bengal with placement guarantee.',
    status: 'Approved',
    createdAt: '2026-08-02T11:00:00Z',
    counselorNotes: 'Admission process completed at partner institute. Documentation verified.'
  }
];

export const STATS_DATA = [
  { value: '13+', label: 'Years of Educational Guidance', description: 'Empowering students since 2012' },
  { value: '5000+', label: 'Students Guided', description: 'Successful careers launched across India' },
  { value: '100+', label: 'Partner Institutions', description: 'Top NMC, INC, AICTE & UGC approved colleges' },
  { value: 'Govt Regd', label: 'Welfare Organization', description: 'Registered under Govt guidelines' },
  { value: '100%', label: 'Loan & Scholarship Support', description: 'End-to-end documentation assistance' },
  { value: '24/7', label: 'Counsellor Availability', description: 'Personalized student-friendly support' }
];

export const TRUST_FACTORS = [
  'Government Registered Welfare Organization',
  'Established & Trusted Since 2012',
  'Transparent & Ethical Guidance Process',
  'Student-Friendly Dedicated Support',
  'Personalized 1-on-1 Career Counselling',
  'Complete Education Loan Assistance',
  'Government & Private Scholarship Experts',
  'Long-Term Career Planning & Mentorship',
  'Admission Support in Top Universities',
  'Legal & Official Documentation Assistance'
];

export const PROCESS_STEPS = [
  {
    step: 'Step 1',
    title: 'Career Counselling',
    description: 'We interact closely with you to understand your aptitude, academic strengths, budget, and long-term career aspirations.',
    icon: 'UserCheck'
  },
  {
    step: 'Step 2',
    title: 'Choose the Right Course',
    description: 'Receive expert recommendations on approved courses, colleges, and streams that fit your profile perfectly.',
    icon: 'BookOpenCheck'
  },
  {
    step: 'Step 3',
    title: 'Scholarship & Loan Support',
    description: 'Get comprehensive financial planning, Student Credit Card assistance, and step-by-step loan documentation.',
    icon: 'BadgePercent'
  },
  {
    step: 'Step 4',
    title: 'Admission Assistance',
    description: 'Complete your university admission smoothly with hassle-free verification, seat allocation, and ongoing guidance.',
    icon: 'GraduationCap'
  }
];

export const STUDENT_BENEFITS = [
  { title: 'Free Initial Career Guidance', desc: 'Complimentary preliminary career assessment for every aspiring student and parent.', icon: 'Sparkles' },
  { title: 'Expert Career Counsellors', desc: 'Decade-plus experienced advisors with deep insights into modern job market trends.', icon: 'Award' },
  { title: 'Scholarship Assistance', desc: 'Expert aid in applying for Central, State (SVMCM/Aikyashree), Merit, and Private grants.', icon: 'Landmark' },
  { title: 'Education Loan Support', desc: 'Complete coordination with nationalized banks, private banks, and NBFCs.', icon: 'CreditCard' },
  { title: 'Student Credit Card Guidance', desc: 'Specialized support for West Bengal Student Credit Card and government schemes.', icon: 'ShieldCheck' },
  { title: 'Direct Admission Support', desc: 'Guaranteed guidance for transparent admissions in verified, recognized institutes.', icon: 'Building2' },
  { title: 'Documentation Help', desc: 'Meticulous verification of academic certificates, income proofs, and bank paperwork.', icon: 'FileText' },
  { title: 'Visa & Passport Assistance', desc: 'Dedicated guidance for students aspiring to pursue higher education overseas.', icon: 'Globe' },
  { title: 'Long-Term Career Planning', desc: 'Post-admission support, career roadmapping, and interview skill preparation.', icon: 'Compass' }
];

export const SCHOLARSHIP_CATEGORIES = [
  { name: 'Central Government Scholarships', details: 'National Scholarship Portal (NSP), Post-Matric, PM Scholarship Scheme.' },
  { name: 'State Government Scholarships', details: 'West Bengal Swami Vivekananda Merit-cum-Means (SVMCM), Oasis, Aikyashree.' },
  { name: 'Minority & Community Scholarships', details: 'Dedicated financial aid schemes for minority and backward class students.' },
  { name: 'Merit & Need-Based Grants', details: 'Financial rewards for top academic achievers and economically weaker sections.' },
  { name: 'Private & Corporate Scholarships', details: 'Foundation grants from CSR initiatives, trusts, and industrial houses.' },
  { name: 'Institutional & International Aid', details: 'University fee waivers, tuition discounts, and overseas study grants.' }
];

export const POPULAR_CAREER_PATHS = [
  { title: 'Doctor & Surgeon', stream: 'Medical', icon: 'Stethoscope', growth: 'High Demand', description: 'Diagnosis, surgery, healthcare leadership, and specialized clinical practice.' },
  { title: 'Software Engineer & AI Architect', stream: 'Engineering / IT', icon: 'Code', growth: 'Ultra High Growth', description: 'Developing web/mobile apps, AI models, cloud infrastructures, and cybersecurity.' },
  { title: 'Registered Nursing Officer', stream: 'Nursing', icon: 'HeartPulse', growth: 'Global Opportunities', description: 'Patient care, clinical management, hospital operations, and overseas healthcare.' },
  { title: 'Legal Advocate & Magistrate', stream: 'Law', icon: 'Scale', growth: 'Prestigious & Stable', description: 'Court litigation, corporate legal advising, constitutional law, and judiciary.' },
  { title: 'Hospital Manager & Administrator', stream: 'Management', icon: 'Building', growth: 'Rapid Expansion', description: 'Managing hospital healthcare systems, patient care workflow, and operations.' },
  { title: 'Scientist & Researcher', stream: 'Science / Research', icon: 'Microscope', growth: 'Academic & R&D', description: 'Scientific discoveries, pharmaceutical testing, biotechnology, and publishing.' },
  { title: 'Civil Servant & Public Policy Specialist', stream: 'Arts / Science / Commerce', icon: 'Landmark', growth: 'High Status', description: 'Government administration, district governance, and policy execution.' },
  { title: 'Teacher & Academic Professor', stream: 'Education / Arts', icon: 'BookOpen', growth: 'Evergreen Career', description: 'Secondary & higher education, research, mentoring next-generation scholars.' }
];

export const FAQ_ITEMS = [
  {
    question: 'Who can apply for scholarship assistance?',
    answer: 'Any eligible student pursuing or planning to pursue higher education (10+2, Diploma, Graduation, Post-Graduation) can receive guidance. Eligibility depends on academic percentage, family income, and specific government or private scheme guidelines.'
  },
  {
    question: 'Do you provide education loans directly?',
    answer: 'We assist students in the loan application process and coordinate with financial institutions (Nationalized Banks, Private Banks, and NBFCs). We do not directly disburse loans, but we ensure all documentation and credit requirements meet bank standards.'
  },
  {
    question: 'Do you help with university admissions?',
    answer: 'Yes! We provide direct admission guidance for Medical (MBBS/BAMS), Nursing (B.Sc/GNM), Engineering, Management (MBA/BBA), Law, Arts, Science, Commerce, Pharmacy, Paramedical, and other professional degree programs in top recognized colleges.'
  },
  {
    question: 'Can you help with West Bengal Student Credit Card applications?',
    answer: 'Yes. We provide complete step-by-step assistance for the West Bengal Student Credit Card Scheme, including portal registration, document upload, institutional bonafide certificates, and bank tracking.'
  },
  {
    question: 'Do you support overseas education and visa procedures?',
    answer: 'Yes. We assist students aiming for foreign universities with university selection, passport documentation, visa guidance, SOP writing, financial proofing, and embassy interview preparation.'
  },
  {
    question: 'Where is the main Consultancy office located?',
    answer: 'Our main office is located at Rahana 2 No. More, Amdanga, North 24 Parganas, West Bengal, India. You can visit us Monday to Saturday (10:00 AM – 6:00 PM) or schedule a consultation via call/WhatsApp.'
  }
];

export const TESTIMONIALS = [
  {
    name: 'Suman Roy',
    course: 'B.Sc Nursing Student',
    rating: 5,
    quote: 'The counselling team helped me choose the right nursing college and guided me through the scholarship application smoothly. Their support during documentation was invaluable!'
  },
  {
    name: 'Amina Khatun',
    course: 'MBBS Student',
    rating: 5,
    quote: 'They made the education loan process much easier for my family. Without their step-by-step loan guidance and bank coordination, my dream of studying medicine would have been delayed.'
  },
  {
    name: 'Rahul Ghosh',
    course: 'B.Tech Computer Science',
    rating: 5,
    quote: 'Excellent guidance from admission to final documentation. They assisted with the WB Student Credit Card process effortlessly. Highly transparent and trustworthy organization!'
  },
  {
    name: 'Pooja Dutta',
    course: 'MBA Hospital Management',
    rating: 5,
    quote: 'The consultancy counsellors gave me direct clarity on career options after my graduation. The admission support was seamless and stress-free.'
  }
];
