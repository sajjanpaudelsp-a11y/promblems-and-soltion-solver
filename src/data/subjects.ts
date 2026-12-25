import { SubjectId, SubjectMeta } from "../types/study";

export const SUBJECTS: SubjectMeta[] = [
  {
    id: "maths",
    name: "Maths",
    shortName: "Maths",
    tagline: "Algebra, Geometry, Statistics & Financial Math",
    description:
      "Master equations, mensuration, angles, and everyday problem solving with live step-by-step graphs.",
    accentHex: "#0B57D0",
    softBg: "#EFF6FF",
    imageUrl: "/src/assets/images/subject_maths_1798160662834.jpg",
    chapters: [
      "Quadratic Equations",
      "Geometry & Mensuration",
      "Arithmetic & Interest",
      "Statistics & Probability",
      "Sets & Indices",
    ],
    labTitle: "Quadratic Graph & Root Explorer",
    labSummary:
      "Adjust a, b, and c to watch the parabola, axis of symmetry, vertex, and quadratic formula roots update live.",
  },
  {
    id: "science",
    name: "Science",
    shortName: "Science",
    tagline: "Physics, Chemistry & Human Biology",
    description:
      "Understand force, electricity, light optics, reactions, and living systems through interactive models.",
    accentHex: "#0284C7",
    softBg: "#F0F9FF",
    imageUrl: "/src/assets/images/subject_science_1798160665185.jpg",
    chapters: [
      "Force & Laws of Motion",
      "Electricity & Circuits",
      "Optics & Light",
      "Acids, Bases & Salts",
      "Cell & Human Systems",
    ],
    labTitle: "Ohm's Law & Circuit Lab",
    labSummary:
      "Tune voltage and resistance in series or parallel circuits to see current speed, power, and energy balance.",
  },
  {
    id: "escience",
    name: "E-Science",
    shortName: "E-Science",
    tagline: "Earth, Environment, Climate & Clean Energy",
    description:
      "Explore ecosystems, atmospheric layers, carbon balance, water cycles, and sustainable technology.",
    accentHex: "#047857",
    softBg: "#ECFDF5",
    imageUrl: "/src/assets/images/subject_escience_1798160665163.jpg",
    chapters: [
      "Greenhouse Effect & Climate",
      "Ecosystems & Food Webs",
      "Renewable Energy Systems",
      "Water Cycle & Atmosphere",
      "Conservation & E-Waste",
    ],
    labTitle: "Climate & Carbon Balance Model",
    labSummary:
      "Change atmospheric CO₂, forest cover, and clean energy adoption to observe heat trapping and temperature shift.",
  },
  {
    id: "optmath",
    name: "Optional Math",
    shortName: "Opt. Math",
    tagline: "Trigonometry, Vectors, Matrices & Limits",
    description:
      "Build fluency in trigonometric identities, unit circle radicals, coordinate geometry, and calculus readiness.",
    accentHex: "#4338CA",
    softBg: "#EEF2FF",
    imageUrl: "/src/assets/images/subject_optional_math_1798160665953.jpg",
    chapters: [
      "Trigonometric Identities",
      "Vectors & Dot Product",
      "Matrices & Determinants",
      "Coordinate Geometry",
      "Sequences, Series & Limits",
    ],
    labTitle: "Unit Circle & Wave Explorer",
    labSummary:
      "Sweep angle θ around the unit circle to see exact special-angle values, quadrant signs, and live sine/cosine waves.",
  },
];

export const SUBJECT_MAP: Record<SubjectId, SubjectMeta> = SUBJECTS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<SubjectId, SubjectMeta>
);
