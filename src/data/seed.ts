import { INTERVIEW_BANK, STARTER_ANSWERS } from './interviewBank';
/**
 * Initial curriculum, extracted from the attached chat transcript (11/30/2026).
 * Everything here is marked Pending Verification or Supplementary. Nothing official is invented:
 * module codes, credits and semesters appear only where the transcript gave them.
 */
import type {
  Course, CurriculumSource, Equipment, Formula, InterviewItem, Level, Practical, PracticalSections, Semester, Topic,
} from './types';

export const SEED_VERSION = 2;
export const TRANSCRIPT_SOURCE_ID = 'src-transcript-2026-11-30';

const T0 = Date.UTC(2026, 10, 30, 9, 0, 0);
const stamp = { createdAt: T0, updatedAt: T0 };

export const seedSources: CurriculumSource[] = [
  {
    id: TRANSCRIPT_SOURCE_ID,
    title: 'AI chat transcript — Biomedical Equipment Engineering syllabus (NTA 4–6)',
    kind: 'transcript',
    description:
      'Chat transcript dated 11/30/2026 containing module lists, credits for NTA Level 6, practical activity summaries and "typical" topic outlines. ' +
      'It is not an official DIT document. All course data imported from it starts as Pending Verification (listed modules) or Supplementary (subject areas outside the module lists). ' +
      'Replace or confirm it with official DIT curriculum documents.',
    date: '2026-11-30',
    ...stamp,
  },
];

export const seedLevels: Level[] = [
  { id: 'level-4', code: '4', name: 'NTA Level 4', tagline: 'Foundation Courses', description: 'Foundation and fundamental engineering knowledge.', color: 'blue', order: 1, ...stamp },
  { id: 'level-5', code: '5', name: 'NTA Level 5', tagline: 'Intermediate Courses', description: 'Intermediate engineering and biomedical equipment technology.', color: 'emerald', order: 2, ...stamp },
  { id: 'level-6', code: '6', name: 'NTA Level 6', tagline: 'Advanced Courses', description: 'Advanced biomedical equipment engineering and professional applications.', color: 'purple', order: 3, ...stamp },
];

export const seedSemesters: Semester[] = [
  { id: 'l6-sem-1', levelId: 'level-6', name: 'Semester I', order: 1, ...stamp },
  { id: 'l6-sem-2', levelId: 'level-6', name: 'Semester II', order: 2, ...stamp },
];

type TopicSeed = [title: string, summary: string];

interface CourseSeed {
  id: string;
  level: 4 | 5 | 6;
  semester?: 1 | 2;
  code?: string;
  name: string;
  credits?: number;
  category: string;
  collection?: 'core' | 'supplementary';
  aliases?: string[];
  practical?: string | false; // string = transcript statement, false = transcript said none, undefined = not stated
  notes?: string[];
  topics?: TopicSeed[];
}

const NO_PRACTICAL = false as const;

const courseSeeds: CourseSeed[] = [
  // ───────────── NTA LEVEL 4 ─────────────
  {
    id: 'gst-04111', level: 4, code: 'GST 04111', name: 'Communication Skills', category: 'Communication', practical: NO_PRACTICAL,
    topics: [
      ['Introduction to Communication', 'Understanding the communication process and its importance.'],
      ['Types of Communication', 'Verbal, non-verbal, written, and visual communication.'],
      ['Effective Listening Skills', 'Techniques for active listening and comprehension.'],
      ['Public Speaking', 'Skills for presenting information clearly and confidently.'],
      ['Interpersonal Communication', 'Building relationships and effective dialogue with others.'],
      ['Group Communication', 'Dynamics of group discussions and teamwork.'],
      ['Written Communication', 'Techniques for writing reports, emails, and professional documents.'],
      ['Presentation Skills', 'Strategies for creating and delivering effective presentations.'],
      ['Feedback and Criticism', 'Giving and receiving constructive feedback.'],
      ['Communication in Professional Settings', 'Understanding communication in the workplace and professional etiquette.'],
    ],
  },
  {
    id: 'gst-04112', level: 4, code: 'GST 04112', name: 'Mathematics for Engineering', category: 'Mathematics', practical: NO_PRACTICAL,
    notes: ['The transcript also uses the heading "Mathematics for Engineering" for a Level 5 topic list. Those topics are stored under GST 05112 Engineering Mathematics as a possible alias, not as a duplicate course.'],
    topics: [
      ['Algebra', 'Basic algebraic operations, equations, and inequalities.'],
      ['Trigonometry', 'Understanding angles, triangles, and trigonometric functions.'],
      ['Calculus', 'Introduction to limits, derivatives, and integrals.'],
      ['Matrices and Determinants', 'Operations on matrices, determinants, and their applications.'],
      ['Vectors', 'Vector operations, applications in engineering problems.'],
      ['Statistics and Probability', 'Basic concepts of statistics, probability theory, and their applications.'],
      ['Differential Equations', 'Introduction to ordinary differential equations and their solutions.'],
      ['Complex Numbers', 'Understanding complex numbers and their applications in engineering.'],
      ['Sequences and Series', 'Concepts of sequences, series, and convergence.'],
    ],
  },
  {
    id: 'gst-04113', level: 4, code: 'GST 04113', name: 'Physics for Engineering', category: 'Physics', practical: 'Laboratory activities related to physics principles.',
    topics: [
      ['Mechanics', "Principles of motion, forces, and Newton's laws of motion."],
      ['Work and Energy', 'Concepts of work, kinetic energy, potential energy, and the work-energy theorem.'],
      ['Waves and Oscillations', 'Understanding wave properties, sound waves, and harmonic motion.'],
      ['Thermodynamics', 'Laws of thermodynamics, heat transfer, and thermal properties of materials.'],
      ['Electricity and Magnetism', 'Basic concepts of electric charge, electric fields, circuits, and magnetic fields.'],
      ['Optics', 'Principles of light, reflection, refraction, and optical instruments.'],
      ['Modern Physics', 'Introduction to concepts such as quantum mechanics and relativity (if applicable).'],
      ['Experimental Physics', 'Laboratory experiments related to the above topics to reinforce theoretical concepts.'],
    ],
  },
  {
    id: 'bet-04111', level: 4, code: 'BET 04111', name: 'Introduction to Biomedical Equipment', category: 'Biomedical Equipment', practical: 'Practical sessions on basic biomedical equipment operation.',
    topics: [
      ['Overview of Biomedical Equipment', 'Introduction to various types of biomedical devices and their roles in healthcare.'],
      ['Basic Principles of Operation', 'Understanding how different biomedical equipment operates.'],
      ['Common Biomedical Instruments', 'Study of essential instruments such as ECG machines, blood pressure monitors, and infusion pumps.'],
      ['Safety and Maintenance', 'Guidelines for the safe use and routine maintenance of biomedical equipment.'],
      ['Calibration and Testing', 'Techniques for calibrating and testing biomedical devices to ensure accuracy and reliability.'],
      ['Regulatory Standards', 'Overview of regulatory requirements and standards for biomedical equipment.'],
      ['Emerging Technologies', 'Exploration of new and innovative biomedical technologies and their potential impact on healthcare.'],
      ['Hands-on Practical Sessions', 'Practical training on the operation and handling of specific biomedical equipment.'],
    ],
  },
  {
    id: 'bet-04112', level: 4, code: 'BET 04112', name: 'Electrical Engineering Fundamentals', category: 'Electrical Engineering', practical: 'Laboratory work on basic electrical circuits and components.',
    topics: [
      ['Basic Electrical Concepts', 'Introduction to voltage, current, resistance, and power.'],
      ["Ohm's Law", 'Understanding the relationship between voltage, current, and resistance.'],
      ['Circuit Analysis', 'Techniques for analyzing electrical circuits, including series and parallel circuits.'],
      ['AC and DC Circuits', 'Differences between alternating current (AC) and direct current (DC) circuits and their applications.'],
      ['Electrical Components', 'Study of resistors, capacitors, inductors, and their functions in circuits.'],
      ['Circuit Theorems', "Introduction to Thevenin's and Norton's theorems for circuit simplification."],
      ['Safety in Electrical Engineering', 'Guidelines for safe practices when working with electrical systems.'],
      ['Basic Electrical Measurements', 'Techniques for measuring voltage, current, and resistance using multimeters.'],
      ['Introduction to Electronics', 'Basic concepts of semiconductor devices, diodes, and transistors.'],
    ],
  },
  {
    id: 'cot-04111', level: 4, code: 'COT 04111', name: 'Computer Applications in Engineering', category: 'Computing & Automation', practical: 'Practical sessions on software applications relevant to engineering.',
    notes: ['No topic outline was given in the transcript. When asked for the remaining Level 4 courses, the transcript listed Engineering Drawing, Materials Science, Computer Programming and Project Management instead (kept in the Supplementary collection).'],
  },
  {
    id: 'bet-04113', level: 4, code: 'BET 04113', name: 'Principles of Management', category: 'Management & Business', practical: NO_PRACTICAL,
    notes: ['No topic outline was given in the transcript. The supplementary "Project Management" topic list may be related but is kept separate until verified.'],
  },
  // Level 4 supplementary (listed in transcript, not in the Level 4 module list)
  {
    id: 'l4-sup-engineering-drawing', level: 4, name: 'Engineering Drawing', category: 'Engineering Drawing', collection: 'supplementary',
    topics: [
      ['Introduction to Engineering Drawing', 'Basics of technical drawing and its importance in engineering.'],
      ['Drawing Instruments and Equipment', 'Familiarization with tools used in engineering drawing.'],
      ['Geometric Constructions', 'Techniques for creating basic geometric shapes and figures.'],
      ['Orthographic Projections', 'Understanding 2D representations of 3D objects.'],
      ['Isometric and Axonometric Projections', 'Techniques for representing three-dimensional objects in two dimensions.'],
      ['Sectional Views', 'Drawing sectional views to reveal internal features of objects.'],
      ['Dimensioning and Tolerancing', 'Standards for dimensioning drawings and specifying tolerances.'],
      ['CAD Software', 'Introduction to computer-aided design (CAD) software for engineering drawing.'],
    ],
  },
  {
    id: 'l4-sup-materials-science', level: 4, name: 'Materials Science', category: 'Materials', collection: 'supplementary',
    topics: [
      ['Introduction to Materials Science', 'Overview of materials and their importance in engineering.'],
      ['Classification of Materials', 'Understanding metals, ceramics, polymers, and composites.'],
      ['Material Properties', 'Study of mechanical, thermal, electrical, and chemical properties of materials.'],
      ['Material Selection', 'Criteria for selecting appropriate materials for engineering applications.'],
      ['Failure Analysis', 'Understanding how and why materials fail under stress.'],
      ['Heat Treatment Processes', 'Basics of heat treatment and its effects on material properties.'],
      ['Corrosion and Protection', 'Types of corrosion and methods to protect materials.'],
      ['Sustainability in Materials', 'Discussion on sustainable materials and practices in engineering.'],
    ],
  },
  {
    id: 'l4-sup-computer-programming', level: 4, name: 'Computer Programming', category: 'Computing & Automation', collection: 'supplementary',
    notes: ['May overlap with COT 04111 Computer Applications in Engineering; relationship not confirmed.'],
    topics: [
      ['Introduction to Programming', 'Basics of programming concepts and logic.'],
      ['Programming Languages', 'Overview of popular programming languages (e.g., C, Python).'],
      ['Control Structures', 'Understanding loops, conditionals, and functions.'],
      ['Data Structures', 'Introduction to arrays, lists, stacks, and queues.'],
      ['Algorithms', 'Basics of algorithm design and analysis.'],
      ['Debugging and Testing', 'Techniques for troubleshooting and testing code.'],
      ['Object-Oriented Programming', 'Concepts of classes, objects, and inheritance.'],
      ['Practical Programming Projects', 'Hands-on projects to apply programming skills.'],
    ],
  },
  {
    id: 'l4-sup-project-management', level: 4, name: 'Project Management', category: 'Management & Business', collection: 'supplementary',
    notes: ['May overlap with BET 04113 Principles of Management; relationship not confirmed.'],
    topics: [
      ['Introduction to Project Management', 'Overview of project management principles and practices.'],
      ['Project Life Cycle', 'Understanding the phases of a project from initiation to closure.'],
      ['Planning and Scheduling', 'Techniques for planning and scheduling project tasks.'],
      ['Resource Management', 'Strategies for managing project resources effectively.'],
      ['Risk Management', 'Identifying and managing risks in projects.'],
      ['Budgeting and Cost Control', 'Basics of budgeting and controlling project costs.'],
      ['Quality Management', 'Ensuring project quality through quality assurance and control.'],
      ['Communication in Project Management', 'Importance of communication in managing projects.'],
    ],
  },

  // ───────────── NTA LEVEL 5 ─────────────
  { id: 'gst-05111', level: 5, code: 'GST 05111', name: 'Technical Report Writing', category: 'Communication', practical: NO_PRACTICAL },
  {
    id: 'gst-05112', level: 5, code: 'GST 05112', name: 'Engineering Mathematics', category: 'Mathematics', practical: NO_PRACTICAL,
    aliases: ['Mathematics for Engineering (Level 5 heading in transcript)'],
    notes: ['Topic outline taken from the transcript section headed "Mathematics for Engineering" under Level 5. Treated as a possible alias of Engineering Mathematics; confirm against the official module.'],
    topics: [
      ['Advanced Algebra', 'Complex numbers, polynomials, and advanced equations.'],
      ['Calculus II', 'Techniques of integration, applications of derivatives and integrals.'],
      ['Differential Equations', 'Advanced ordinary and partial differential equations.'],
      ['Linear Algebra', 'Vector spaces, eigenvalues, and eigenvectors.'],
      ['Statistics and Probability', 'Advanced statistical methods and probability distributions.'],
      ['Numerical Methods', 'Numerical solutions to mathematical problems and simulations.'],
      ['Complex Analysis', 'Introduction to functions of complex variables.'],
      ['Mathematical Modelling', 'Applying mathematics to model real-world engineering problems.'],
    ],
  },
  {
    id: 'gst-05113', level: 5, code: 'GST 05113', name: 'Engineering Physics', category: 'Physics', practical: 'Laboratory activities related to engineering physics concepts.',
    topics: [
      ['Electromagnetism', 'Advanced concepts in electric and magnetic fields.'],
      ['Optics', 'Advanced topics in wave optics, interference, and diffraction.'],
      ['Quantum Mechanics', 'Introduction to quantum theory and its engineering applications.'],
      ['Thermodynamics II', 'Advanced thermodynamic cycles and systems.'],
      ['Solid State Physics', 'Understanding the properties of solid materials.'],
      ['Acoustics', 'Study of sound waves and their engineering applications.'],
      ['Plasma Physics', 'Introduction to plasma and its applications in engineering.'],
      ['Experimental Physics', 'Advanced lab work focusing on various physics principles.'],
    ],
  },
  { id: 'bet-05111', level: 5, code: 'BET 05111', name: 'Medical Electronics', category: 'Medical Electronics', practical: 'Practical sessions on electronic devices used in medical applications.' },
  {
    id: 'bet-05112', level: 5, code: 'BET 05112', name: 'Medical Imaging Equipment', category: 'Medical Imaging', practical: 'Lab activities on the operation and maintenance of imaging equipment.',
    notes: ['Same course name as BET 06112 (NTA Level 6). Both are kept because they carry different module codes; confirm whether these are two progressive modules.'],
  },
  { id: 'bet-05113', level: 5, code: 'BET 05113', name: 'Quality Assurance in Healthcare', category: 'Quality & Safety', practical: NO_PRACTICAL },
  { id: 'bet-05114', level: 5, code: 'BET 05114', name: 'Biomedical Equipment Maintenance', category: 'Equipment Maintenance', practical: 'Hands-on practicals in maintaining and troubleshooting biomedical equipment.' },
  // Level 5 supplementary subject areas
  {
    id: 'l5-sup-biomedical-equipment-technology', level: 5, name: 'Biomedical Equipment Technology', category: 'Biomedical Equipment', collection: 'supplementary',
    notes: ['"Ethics in Biomedical Engineering" also appears in the Level 6 supplementary area "Biomedical Engineering".'],
    topics: [
      ['Advanced Biomedical Devices', 'In-depth study of complex biomedical equipment.'],
      ['Medical Imaging Technologies', 'Techniques and technologies in medical imaging (e.g., MRI, CT).'],
      ['Clinical Engineering', 'Role of engineers in clinical settings and healthcare delivery.'],
      ['Regulatory Compliance', 'Understanding regulations governing biomedical equipment.'],
      ['Biomedical Signal Processing', 'Techniques for analyzing biological signals.'],
      ['Telemedicine Technologies', 'Overview of technologies used in remote patient monitoring.'],
      ['Ethics in Biomedical Engineering', 'Discussion on ethical considerations in biomedical practices.'],
      ['Research in Biomedical Engineering', 'Introduction to research methodologies in the field.'],
    ],
  },
  {
    id: 'l5-sup-electrical-engineering-technology', level: 5, name: 'Electrical Engineering Technology', category: 'Electrical Engineering', collection: 'supplementary',
    notes: ['"Renewable Energy Systems" also appears as module EET 06214 (Level 6, Semester II).'],
    topics: [
      ['Power Systems', 'Analysis and design of electrical power systems.'],
      ['Control Systems', 'Fundamentals of control theory and applications.'],
      ['Digital Electronics', 'Study of digital circuits and systems.'],
      ['Signal Processing', 'Techniques for analyzing and processing electrical signals.'],
      ['Microcontrollers', 'Introduction to microcontroller programming and applications.'],
      ['Renewable Energy Systems', 'Overview of solar, wind, and other renewable energy technologies.'],
      ['Electrical Machines', 'Study of electric motors, generators, and transformers.'],
      ['Electrical Safety Standards', 'Understanding safety regulations and practices in electrical engineering.'],
    ],
  },
  {
    id: 'l5-sup-mechanical-engineering', level: 5, name: 'Mechanical Engineering', category: 'Mechanical & HVAC', collection: 'supplementary',
    notes: ['A different "Mechanical Engineering" topic list also appears under Level 6.'],
    topics: [
      ['Thermodynamics', 'Advanced concepts in thermodynamics and heat transfer.'],
      ['Fluid Mechanics', 'Principles of fluid behavior and applications in engineering.'],
      ['Mechanics of Materials', 'Study of material behavior under stress and strain.'],
      ['Machine Design', 'Principles of designing mechanical systems and components.'],
      ['Manufacturing Processes', 'Overview of manufacturing techniques and technologies.'],
      ['Dynamics', 'Analysis of forces and motions in mechanical systems.'],
      ['Vibration Analysis', 'Study of vibrations in mechanical systems and their effects.'],
      ['Robotics', 'Introduction to robotics and automation technologies.'],
    ],
  },

  // ───────────── NTA LEVEL 6 — Semester I ─────────────
  { id: 'gst-06111', level: 6, semester: 1, code: 'GST 06111', name: 'Conics and Differential Equations', credits: 6, category: 'Mathematics', practical: NO_PRACTICAL },
  { id: 'gst-06112', level: 6, semester: 1, code: 'GST 06112', name: 'Small Business Development', credits: 6, category: 'Management & Business', practical: NO_PRACTICAL },
  { id: 'eet-06113', level: 6, semester: 1, code: 'EET 06113', name: 'Electrical Systems Simulation', credits: 9, category: 'Electrical Engineering', practical: 'Practical sessions on simulating electrical systems.' },
  { id: 'met-06111', level: 6, semester: 1, code: 'MET 06111', name: 'HVAC & Refrigeration Machinery', credits: 9, category: 'Mechanical & HVAC', practical: 'Lab work on HVAC systems and refrigeration technologies.' },
  { id: 'bet-06111', level: 6, semester: 1, code: 'BET 06111', name: 'Industrial Practical Training', credits: 10, category: 'Industrial Training', practical: 'Hands-on experience in a real-world industrial setting.' },
  {
    id: 'bet-06112', level: 6, semester: 1, code: 'BET 06112', name: 'Medical Imaging Equipment', credits: 9, category: 'Medical Imaging', practical: 'Advanced practicals on imaging technologies and their applications.',
    notes: ['Same course name as BET 05112 (NTA Level 5). Both are kept because they carry different module codes.'],
  },
  { id: 'bet-06113', level: 6, semester: 1, code: 'BET 06113', name: 'Radiotherapy, Lithotripter and Dialysis Machines', credits: 6, category: 'Therapeutic Equipment', practical: 'Practical sessions on the operation and maintenance of these specialized machines.' },
  { id: 'bet-06114', level: 6, semester: 1, code: 'BET 06114', name: 'Project Conceptualization', credits: 10, category: 'Projects', practical: 'No practical activities; focuses on project planning and development.' },
  // ───────────── NTA LEVEL 6 — Semester II ─────────────
  { id: 'gst-06213', level: 6, semester: 2, code: 'GST 06213', name: 'Series and Numerical Methods', credits: 6, category: 'Mathematics' },
  { id: 'gst-06214', level: 6, semester: 2, code: 'GST 06214', name: 'Business Financial Management', credits: 6, category: 'Management & Business' },
  { id: 'cot-06211', level: 6, semester: 2, code: 'COT 06211', name: 'Industrial Automation System', credits: 12, category: 'Computing & Automation' },
  { id: 'eet-06211', level: 6, semester: 2, code: 'EET 06211', name: 'Electrical Maintenance Management', credits: 6, category: 'Electrical Engineering' },
  { id: 'eet-06212', level: 6, semester: 2, code: 'EET 06212', name: 'Power Systems Protection', credits: 6, category: 'Electrical Engineering' },
  {
    id: 'eet-06213', level: 6, semester: 2, code: 'EET 06213', name: 'Project Realization', credits: 10, category: 'Projects',
    notes: ['Module code prefix (EET) differs from Project Conceptualization (BET 06114). Kept exactly as listed.'],
  },
  {
    id: 'eet-06214', level: 6, semester: 2, code: 'EET 06214', name: 'Renewable Energy Systems', credits: 6, category: 'Renewable Energy',
    notes: ['A "Renewable Energy Systems" topic also appears in the Level 5 supplementary area Electrical Engineering Technology.'],
  },
  { id: 'eet-06215', level: 6, semester: 2, code: 'EET 06215', name: 'Professional Ethics', credits: 6, category: 'Ethics & Professionalism' },
  // Level 6 supplementary subject areas
  {
    id: 'l6-sup-advanced-mathematics', level: 6, name: 'Advanced Mathematics for Engineering', category: 'Mathematics', collection: 'supplementary',
    notes: ['Not in the Level 6 module list. May relate to GST 06111 / GST 06213; not confirmed.'],
    topics: [
      ['Complex Variables', 'In-depth study of functions of complex variables and their applications.'],
      ['Advanced Differential Equations', 'Techniques for solving complex differential equations.'],
      ['Partial Differential Equations', 'Applications and solutions of partial differential equations.'],
      ['Numerical Analysis', 'Advanced numerical techniques and methods for engineering problems.'],
      ['Optimization Techniques', 'Methods for optimizing engineering designs and processes.'],
      ['Statistics for Engineering', 'Advanced statistical methods and applications in engineering.'],
      ['Linear Programming', 'Techniques for solving optimization problems.'],
      ['Mathematical Modelling', 'Advanced modeling of real-world engineering scenarios.'],
    ],
  },
  {
    id: 'l6-sup-engineering-management', level: 6, name: 'Engineering Management', category: 'Management & Business', collection: 'supplementary',
    topics: [
      ['Project Management Advanced Techniques', 'In-depth study of advanced project management methodologies.'],
      ['Strategic Planning', 'Techniques for long-term planning and decision-making in engineering projects.'],
      ['Quality Management Systems', 'Overview of quality assurance and control in engineering.'],
      ['Risk Management Strategies', 'Advanced techniques for identifying and managing project risks.'],
      ['Financial Management in Engineering', 'Understanding budgeting, cost control, and financial planning.'],
      ['Human Resource Management', 'Managing teams and personnel in engineering environments.'],
      ['Supply Chain Management', 'Techniques for managing supply chains in engineering projects.'],
      ['Ethics and Professionalism in Engineering', 'Discussion on ethical practices in engineering management.'],
    ],
  },
  {
    id: 'l6-sup-biomedical-engineering', level: 6, name: 'Biomedical Engineering', category: 'Biomedical Equipment', collection: 'supplementary',
    topics: [
      ['Advanced Biomaterials', 'Study of materials used in medical applications and their properties.'],
      ['Biomedical Instrumentation', 'Design and application of advanced biomedical instruments.'],
      ['Rehabilitation Engineering', 'Technologies and methods for assisting individuals with disabilities.'],
      ['Tissue Engineering', 'Concepts and applications in tissue regeneration and repair.'],
      ['Medical Imaging Systems', 'Advanced study of imaging technologies and their applications.'],
      ['Clinical Trials and Research', 'Understanding the process of conducting clinical research.'],
      ['Healthcare Technology Management', 'Managing technology in healthcare settings.'],
      ['Ethics in Biomedical Engineering', 'Ethical considerations in biomedical practices and research.'],
    ],
  },
  {
    id: 'l6-sup-electrical-engineering', level: 6, name: 'Electrical Engineering', category: 'Electrical Engineering', collection: 'supplementary',
    topics: [
      ['Advanced Control Systems', 'In-depth analysis and design of control systems.'],
      ['Power Electronics', 'Study of electronic circuits and systems used in power conversion.'],
      ['Signal and Systems', 'Advanced topics in signals, systems, and their applications.'],
      ['Embedded Systems', 'Design and application of embedded systems in engineering.'],
      ['Telecommunications Engineering', 'Principles and technologies in telecommunications systems.'],
      ['Smart Grid Technologies', 'Overview of smart grid systems and their applications.'],
      ['Electrical System Design', 'Designing electrical systems for various applications.'],
      ['Renewable Energy Technologies', 'Advanced study of renewable energy systems and integration.'],
    ],
  },
  {
    id: 'l6-sup-mechanical-engineering', level: 6, name: 'Mechanical Engineering', category: 'Mechanical & HVAC', collection: 'supplementary',
    notes: ['A different "Mechanical Engineering" topic list also appears under Level 5.'],
    topics: [
      ['Advanced Thermodynamics', 'In-depth study of thermodynamic cycles and applications.'],
      ['Heat Transfer', 'Advanced concepts in conduction, convection, and radiation.'],
      ['Fluid Dynamics', 'Study of fluid behavior and its applications in engineering systems.'],
      ['Mechanical Vibrations', 'Analysis of vibrations in mechanical systems and their control.'],
      ['Advanced Materials', 'Study of advanced materials and their engineering applications.'],
      ['Mechatronics', 'Integration of mechanical, electrical, and computer engineering.'],
      ['Finite Element Analysis', 'Techniques for analyzing engineering structures and components.'],
      ['Engineering Design and Innovation', 'Principles of innovative design in mechanical engineering.'],
    ],
  },
];

export const L6_SEM2_NOTE =
  'Semester II modules appear only in the first transcript answer; the later "Level 4 to 6" answer listed Semester I modules only and gave no practical information for Semester II.';

const emptyCourseText = {
  description: '', objectives: '', outcomes: '', prerequisites: '', textbooks: '', labEquipment: '',
  teachingMethods: '', assessmentMethods: '', teachingNotes: '',
};

export function buildSeedCourses(): { courses: Course[]; topics: Topic[] } {
  const courses: Course[] = [];
  const topics: Topic[] = [];
  const orderByLevel: Record<number, number> = {};
  for (const s of courseSeeds) {
    const isSup = s.collection === 'supplementary';
    orderByLevel[s.level] = (orderByLevel[s.level] ?? 0) + 1;
    const notes = [...(s.notes ?? [])];
    if (s.level === 6 && s.semester === 2) notes.push(L6_SEM2_NOTE);
    if (isSup) notes.unshift('Subject area mentioned in the transcript but not in the module list for this level. No module code was given.');
    const practicalSummary = typeof s.practical === 'string' ? s.practical : s.practical === false ? 'No practical activities (as stated in transcript).' : '';
    const hasPractical = s.practical === undefined ? null : s.practical === false ? false : !/^No practical/i.test(s.practical);
    courses.push({
      id: s.id,
      levelId: `level-${s.level}`,
      semesterId: s.semester ? `l6-sem-${s.semester}` : null,
      code: s.code ?? null,
      name: s.name,
      aliases: s.aliases ?? [],
      credits: s.credits ?? null,
      category: s.category,
      collection: isSup ? 'supplementary' : 'core',
      verification: isSup ? 'supplementary' : 'pending',
      prepStatus: s.topics?.length ? 'outline' : 'not-started',
      hasPractical,
      practicalSummary,
      topicsPending: !s.topics?.length,
      ...emptyCourseText,
      sourceNotes: notes.join('\n\n'),
      sourceId: TRANSCRIPT_SOURCE_ID,
      order: orderByLevel[s.level] + (isSup ? 100 : 0),
      archived: false,
      ...stamp,
    });
    (s.topics ?? []).forEach(([title, summary], i) => {
      topics.push({
        id: `${s.id}--t${String(i + 1).padStart(2, '0')}`,
        courseId: s.id,
        parentId: null,
        title,
        summary,
        order: i + 1,
        prepared: false,
        studied: false,
        verification: isSup ? 'supplementary' : 'pending',
        archived: false,
        ...stamp,
      });
    });
  }
  return { courses, topics };
}

const emptyPractical: PracticalSections = {
  objectives: '', theory: '', equipment: '', safety: '', setup: '', diagram: '', procedure: '', dataTables: '',
  calculations: '', observations: '', results: '', discussion: '', troubleshooting: '', conclusion: '', reportQuestions: '', rubric: '',
};

const CLINICAL_SAFETY =
  '- Perform only under the supervision of a qualified instructor or clinical engineer.\n' +
  '- Use simulators, test loads and training units. **No testing on live patients.**\n' +
  '- Use equipment that is removed from clinical service and clearly tagged for training.\n' +
  '- Follow the manufacturer service manual and local hospital/institution procedures.\n' +
  '- Confirm electrical safety (earth/ground integrity, insulation) before powering any device.';

const RADIATION_SAFETY =
  '- **Familiarization and observation only.** No servicing, adjustment or opening of radiation-producing equipment.\n' +
  '- Servicing of X-ray, CT, LINAC or other ionizing-radiation equipment is restricted to authorized, licensed personnel.\n' +
  '- Follow radiation protection rules of the facility (controlled areas, dosimetry, signage) and stay outside controlled areas during exposures.\n' +
  '- MRI: follow magnetic-field safety screening; no ferromagnetic objects in the magnet room.';

export function buildSeedPracticals(): Practical[] {
  const list: Practical[] = [];
  const add = (p: Partial<Practical> & Pick<Practical, 'id' | 'courseId' | 'title' | 'origin' | 'number'>) =>
    list.push({ ...emptyPractical, verification: p.origin === 'suggested' ? 'supplementary' : 'pending', status: 'placeholder', archived: false, ...stamp, ...p } as Practical);

  // Practical activity statements from the transcript (one per course that mentioned practical work).
  const fromTranscript: [string, string, string][] = [
    ['gst-04113', 'Physics laboratory activities', 'Laboratory activities related to physics principles.'],
    ['bet-04111', 'Basic biomedical equipment operation', 'Practical sessions on basic biomedical equipment operation.'],
    ['bet-04112', 'Basic electrical circuits and components', 'Laboratory work on basic electrical circuits and components.'],
    ['cot-04111', 'Engineering software applications', 'Practical sessions on software applications relevant to engineering.'],
    ['gst-05113', 'Engineering physics laboratory', 'Laboratory activities related to engineering physics concepts.'],
    ['bet-05111', 'Electronic devices in medical applications', 'Practical sessions on electronic devices used in medical applications.'],
    ['bet-05112', 'Imaging equipment operation and maintenance', 'Lab activities on the operation and maintenance of imaging equipment.'],
    ['bet-05114', 'Maintaining and troubleshooting biomedical equipment', 'Hands-on practicals in maintaining and troubleshooting biomedical equipment.'],
    ['eet-06113', 'Simulating electrical systems', 'Practical sessions on simulating electrical systems.'],
    ['met-06111', 'HVAC systems and refrigeration technologies', 'Lab work on HVAC systems and refrigeration technologies.'],
    ['bet-06111', 'Industrial practical training placement', 'Hands-on experience in a real-world industrial setting.'],
    ['bet-06112', 'Advanced imaging technologies and applications', 'Advanced practicals on imaging technologies and their applications.'],
    ['bet-06113', 'Radiotherapy, lithotripter and dialysis machines', 'Practical sessions on the operation and maintenance of these specialized machines.'],
  ];
  const radiation = new Set(['bet-05112', 'bet-06112', 'bet-06113']);
  const clinical = new Set(['bet-04111', 'bet-05111', 'bet-05114']);
  fromTranscript.forEach(([courseId, title, stmt]) => {
    add({
      id: `prac-tx-${courseId}`,
      courseId,
      number: 'T1',
      title,
      origin: 'transcript',
      objectives: `> Source statement (transcript, pending verification): *${stmt}*\n\nDetailed objectives to be added from the official laboratory manual.`,
      safety: radiation.has(courseId) ? RADIATION_SAFETY : clinical.has(courseId) ? CLINICAL_SAFETY : '',
    });
  });

  // Suggested practical placeholders — clearly NOT verified DIT practicals.
  const suggested: [string, string, string, 'clinical' | 'radiation' | 'electrical' | 'none'][] = [
    ['bet-04112', 'S1', 'Multimeter operation', 'electrical'],
    ['bet-04112', 'S2', "Verification of Ohm's Law", 'electrical'],
    ['bet-04112', 'S3', 'Series and parallel circuits', 'electrical'],
    ['bet-05111', 'S1', 'Oscilloscope measurements', 'electrical'],
    ['bet-05111', 'S2', 'ECG signal acquisition using a simulator', 'clinical'],
    ['bet-04111', 'S1', 'Patient monitor familiarization', 'clinical'],
    ['bet-05114', 'S1', 'Infusion pump performance testing', 'clinical'],
    ['bet-05114', 'S2', 'Medical equipment preventive maintenance', 'clinical'],
    ['bet-05114', 'S3', 'Electrical safety testing', 'clinical'],
    ['bet-06112', 'S1', 'Medical imaging system familiarization', 'radiation'],
    ['bet-06113', 'S1', 'Dialysis machine principles', 'clinical'],
    ['met-06111', 'S1', 'HVAC system demonstrations', 'none'],
  ];
  const ELECTRICAL_SAFETY =
    '- Use low-voltage DC supplies for circuit work unless the instructor approves otherwise.\n' +
    '- Switch off and disconnect power before changing connections.\n' +
    '- Check meter range and lead positions before measuring.';
  suggested.forEach(([courseId, number, title, kind]) => {
    add({
      id: `prac-sg-${courseId}-${number.toLowerCase()}`,
      courseId,
      number,
      title,
      origin: 'suggested',
      objectives: '_Suggested practical placeholder. Not a verified DIT practical. Develop the content before use._',
      safety: kind === 'clinical' ? CLINICAL_SAFETY : kind === 'radiation' ? RADIATION_SAFETY : kind === 'electrical' ? ELECTRICAL_SAFETY : '',
    });
  });
  return list;
}

export function buildSeedEquipment(): Equipment[] {
  const items: [string, string, string[]][] = [
    ['ECG machine', 'Diagnostic equipment', ['bet-04111', 'bet-05111']],
    ['Patient monitor', 'Intensive care equipment', ['bet-04111', 'bet-05111']],
    ['Defibrillator', 'Therapeutic equipment', ['bet-05111', 'bet-05114']],
    ['Ventilator', 'Intensive care equipment', ['bet-05114']],
    ['Infusion pump', 'Therapeutic equipment', ['bet-04111', 'bet-05114']],
    ['Syringe pump', 'Therapeutic equipment', ['bet-05114']],
    ['Ultrasound machine', 'Medical imaging equipment', ['bet-05112', 'bet-06112']],
    ['X-ray machine', 'Medical imaging equipment', ['bet-05112', 'bet-06112']],
    ['CT scanner', 'Medical imaging equipment', ['bet-05112', 'bet-06112']],
    ['MRI machine', 'Medical imaging equipment', ['bet-05112', 'bet-06112']],
    ['Dialysis machine', 'Therapeutic equipment', ['bet-06113']],
    ['LINAC system', 'Therapeutic equipment', ['bet-06113']],
    ['Lithotripter', 'Therapeutic equipment', ['bet-06113']],
    ['Autoclave', 'Sterilization equipment', ['bet-05114']],
    ['Oxygen concentrator', 'Therapeutic equipment', ['bet-05114']],
    ['Anaesthesia machine', 'Operating theatre equipment', ['bet-05114']],
  ];
  return items.map(([name, category, relatedCourseIds]) => ({
    id: 'eq-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, ''),
    name,
    category,
    sections: {},
    relatedCourseIds,
    status: 'outline' as const,
    archived: false,
    ...stamp,
  }));
}

/** Standard textbook relationships, offered as editable starter entries. */
export function buildSeedFormulas(): Formula[] {
  const f: [string, string, string, string][] = [
    ["Ohm's law", 'V = I\\,R', 'Voltage across a resistor equals current times resistance.', 'V: voltage (V), I: current (A), R: resistance (Ω)'],
    ['Electrical power', 'P = V I = I^2 R = \\dfrac{V^2}{R}', 'Power dissipated in a resistive element.', 'P: power (W)'],
    ['Resistors in series', 'R_T = R_1 + R_2 + \\cdots + R_n', 'Total resistance of series-connected resistors.', 'R_T: total resistance (Ω)'],
    ['Resistors in parallel', '\\dfrac{1}{R_T} = \\dfrac{1}{R_1} + \\dfrac{1}{R_2} + \\cdots + \\dfrac{1}{R_n}', 'Total resistance of parallel-connected resistors.', 'R_T: total resistance (Ω)'],
    ['Capacitive reactance', 'X_C = \\dfrac{1}{2\\pi f C}', 'Opposition of a capacitor to alternating current.', 'f: frequency (Hz), C: capacitance (F)'],
    ['Inductive reactance', 'X_L = 2\\pi f L', 'Opposition of an inductor to alternating current.', 'f: frequency (Hz), L: inductance (H)'],
    ['RC time constant', '\\tau = R\\,C', 'Time for a charging capacitor to reach about 63.2% of the supply voltage.', 'τ: time constant (s)'],
    ['RMS value of a sine wave', 'V_{rms} = \\dfrac{V_p}{\\sqrt{2}}', 'Root-mean-square value of a sinusoidal voltage.', 'V_p: peak voltage (V)'],
  ];
  return f.map(([title, latex, description, variables], i) => ({
    id: `fx-starter-${i + 1}`, title, latex, description, variables, courseIds: ['bet-04112'], origin: 'starter' as const, ...stamp,
  }));
}

/** Interview prompts with model answers (study aids to personalise), plus the Tanzanian interview bank. */
export function buildSeedInterview(): InterviewItem[] {
  const q: [string, string][] = [
    ['Biomedical Engineering technical', 'What is the role of a biomedical engineer in a hospital?'],
    ['Medical equipment operating principles', 'Explain the working principle of a patient monitor.'],
    ['Medical equipment operating principles', 'Describe the basic operation of an infusion pump.'],
    ['Electronics and instrumentation', 'Why is an instrumentation amplifier used in ECG acquisition?'],
    ['Equipment maintenance', 'What is the difference between preventive and corrective maintenance?'],
    ['Calibration and electrical safety', 'What is leakage current and why is it important in medical equipment?'],
    ['Teaching methodology', 'How would you teach a difficult concept to students with mixed abilities?'],
    ['Laboratory supervision', 'How would you ensure safety during a student laboratory session?'],
    ['Research methodology', 'Describe a research or final-year project you completed and your role in it.'],
    ['Professional ethics', 'How would you handle a student who copied a laboratory report?'],
    ['General academic interview', 'Why do you want to work as a Tutorial Assistant?'],
    ['Teaching demonstrations', 'Prepare a 10-minute explanation of Ohm\'s Law for NTA Level 4 students.'],
  ];
  const starters: InterviewItem[] = q.map(([category, question], i) => ({
    id: `iv-starter-${i + 1}`, category, question, answer: STARTER_ANSWERS[`iv-starter-${i + 1}`] ?? '', notes: '', confidence: 0, ...stamp,
  }));
  return [...starters, ...INTERVIEW_BANK.map((b) => ({ ...b, notes: '', confidence: 0 as const, ...stamp }))];
}
