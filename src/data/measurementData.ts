import { PracticeProblem, SpotErrorProblem, GameBadge, BeakerCapacityType } from '../types/measurement';

export const INITIAL_BADGES: GameBadge[] = [
  {
    id: 'first_digit',
    name: 'First Reading',
    description: 'Accurately read your first scientific measurement with uncertain digits.',
    icon: 'Target',
    unlocked: false,
  },
  {
    id: 'ruler_pro',
    name: 'Ruler Ranger',
    description: 'Mastered 1 cm, 0.5 cm, and 0.1 cm ruler measurements.',
    icon: 'Ruler',
    unlocked: false,
  },
  {
    id: 'meniscus_master',
    name: 'Master of the Meniscus',
    description: 'Read the bottom of the meniscus accurately on cylinders, burets, and beakers.',
    icon: 'FlaskConical',
    unlocked: false,
  },
  {
    id: 'buret_virtuoso',
    name: 'Buret Titration Ace',
    description: 'Mastered reading downward buret scales to ±0.01 mL hundredths place precision.',
    icon: 'Droplets',
    unlocked: false,
  },
  {
    id: 'glassware_guru',
    name: 'Glassware Guru',
    description: 'Understands differences in precision between beakers, cylinders, and burets.',
    icon: 'Sparkles',
    unlocked: false,
  },
  {
    id: 'streak_5',
    name: 'Precision Streak',
    description: 'Achieved a 5-question consecutive accuracy streak in the Arcade.',
    icon: 'Flame',
    unlocked: false,
  },
  {
    id: 'inspector_ace',
    name: 'Lab Safety Inspector',
    description: 'Spotted and corrected measurement precision errors in student claims.',
    icon: 'ShieldCheck',
    unlocked: false,
  },
  {
    id: 'sig_fig_scholar',
    name: 'Sig Fig Scholar',
    description: 'Earned over 500 XP across all chemistry measurement challenges.',
    icon: 'Award',
    unlocked: false,
  },
];

export const GUIDED_PRACTICE_PROBLEMS: PracticeProblem[] = [
  // 1. Coarse Ruler (1 cm markings)
  {
    id: 'prac_ruler_1cm',
    instrumentType: 'ruler',
    title: 'Coarse Ruler (1 cm Scale Divisions)',
    description: 'A magnesium ribbon strip is aligned at 0 cm on a ruler with markings every 1 cm.',
    instrumentConfig: {
      rulerType: 'coarse_1cm',
      objectLength: 6.4,
      objectName: 'Magnesium Ribbon',
      objectColor: '#e2e8f0',
    },
    smallestDivision: 1.0,
    expectedCertain: '6',
    expectedUncertainRange: [3, 5],
    expectedValue: 6.4,
    decimalPlaces: 1,
    unit: 'cm',
    hint: 'The smallest marked division is 1 cm. You are certain it is past 6 cm. Estimate tenths (1 decimal place).',
    explanation: 'Smallest division = 1 cm. The ribbon clearly passes the 6 cm line (certain digit = 6). It is about four-tenths of the way to 7 cm, so we estimate the tenths digit as 0.4. Proper measurement: 6.4 cm (or 6.3 - 6.5 cm).',
  },

  // 2. Standard Metric Ruler (0.1 cm / 1 mm markings)
  {
    id: 'prac_ruler_1mm',
    instrumentType: 'ruler',
    title: 'Standard Metric Ruler (0.1 cm Markings)',
    description: 'Measure the length of a copper electrode strip. Notice the millimeter tick marks.',
    instrumentConfig: {
      rulerType: 'fine_1mm',
      objectLength: 4.73,
      objectName: 'Copper Electrode',
      objectColor: '#b45309',
    },
    smallestDivision: 0.1,
    expectedCertain: '4.7',
    expectedUncertainRange: [2, 4],
    expectedValue: 4.73,
    decimalPlaces: 2,
    unit: 'cm',
    hint: 'The smallest marked line is 0.1 cm (1 mm). The strip is past 4.7 cm. Estimate the hundredths place (2 decimal places)!',
    explanation: 'Smallest division = 0.1 cm. You are certain of 4.7 cm (both 4 and 7 are certain). The edge is about 3/10th between 4.7 and 4.8, so the uncertain estimated digit is 3. Final recorded value: 4.73 cm (3 sig figs).',
  },

  // 3. Ruler landing right ON a line
  {
    id: 'prac_ruler_exact',
    instrumentType: 'ruler',
    title: 'When an Object Lands "Exactly" on a Mark',
    description: 'A zinc plate ends right on the 5.0 cm line on a standard millimeter ruler.',
    instrumentConfig: {
      rulerType: 'fine_1mm',
      objectLength: 5.00,
      objectName: 'Zinc Metal Plate',
      objectColor: '#94a3b8',
    },
    smallestDivision: 0.1,
    expectedCertain: '5.0',
    expectedUncertainRange: [0, 0],
    expectedValue: 5.00,
    decimalPlaces: 2,
    unit: 'cm',
    hint: 'If the object appears to land exactly on the line, the estimated uncertain digit is 0! Do not omit it.',
    explanation: 'Even when an object lands directly on a mark, you MUST record the estimated digit as 0! On a 0.1 cm ruler, recording "5" or "5.0" is incorrect because it implies lower precision. The correct measurement is 5.00 cm.',
  },

  // 4. 100 mL Graduated Cylinder (1 mL graduations)
  {
    id: 'prac_cyl_100ml',
    instrumentType: 'cylinder',
    title: '100 mL Graduated Cylinder (1 mL Divisions)',
    description: 'Read the volume of copper sulfate solution. Look for the BOTTOM of the curved meniscus at eye level.',
    instrumentConfig: {
      cylinderType: '100mL',
      liquidVolume: 36.6,
      liquidName: 'Aqueous CuSO4',
      liquidColor: '#0284c7',
    },
    smallestDivision: 1.0,
    expectedCertain: '36',
    expectedUncertainRange: [5, 7],
    expectedValue: 36.6,
    decimalPlaces: 1,
    unit: 'mL',
    hint: 'Smallest markings are 1 mL. Look at the lowest point of the curve. It is between 36 and 37 mL.',
    explanation: 'Smallest division = 1 mL. The bottom of the meniscus is clearly past 36 mL (certain digits: 36). It is approximately six-tenths toward 37 mL, so the uncertain digit is 6. Final reading: 36.6 mL (or 36.5 - 36.7 mL).',
  },

  // 5. 10 mL Graduated Cylinder (0.1 mL graduations)
  {
    id: 'prac_cyl_10ml',
    instrumentType: 'cylinder',
    title: '10 mL Graduated Cylinder (0.1 mL High Precision)',
    description: 'Read the volume of pink cobalt chloride solution in a narrow 10 mL cylinder.',
    instrumentConfig: {
      cylinderType: '10mL',
      liquidVolume: 6.42,
      liquidName: 'Cobalt Chloride Solution',
      liquidColor: '#db2777',
    },
    smallestDivision: 0.1,
    expectedCertain: '6.4',
    expectedUncertainRange: [1, 3],
    expectedValue: 6.42,
    decimalPlaces: 2,
    unit: 'mL',
    hint: 'The marks are 0.1 mL each. The meniscus bottom is between 6.4 and 6.5 mL. Estimate the hundredths place (0.01 mL).',
    explanation: 'Smallest division = 0.1 mL. You are certain of 6.4 mL. Estimating between 6.4 and 6.5 gives 0.02 mL. Final reading: 6.42 mL (3 sig figs).',
  },

  // 6. 50 mL Buret (0.1 mL graduations - Reads Downward!)
  {
    id: 'prac_buret_1',
    instrumentType: 'buret',
    title: '50 mL Buret (Downward Scale & 0.1 mL Marks)',
    description: 'Read the initial titrant volume on this 50 mL buret. Remember: buret scales increase DOWNWARDS from 0.00 mL at the top!',
    instrumentConfig: {
      buretCapacity: 50,
      buretReading: 24.35,
      titrantName: 'Standardized 0.100 M NaOH',
      liquidColor: '#38bdf8',
    },
    smallestDivision: 0.1,
    expectedCertain: '24.3',
    expectedUncertainRange: [4, 6],
    expectedValue: 24.35,
    decimalPlaces: 2,
    unit: 'mL',
    hint: 'Burets count DOWNWARDS. The meniscus is between 24.3 and 24.4 mL (not 25.6!). Estimate the hundredths place (0.01 mL).',
    explanation: 'Buret graduations are 0.1 mL apart and number downwards. The bottom of the meniscus is past 24.3 mL towards 24.4 mL. The certain digits are 24.3 and estimating the halfway point gives 5 in hundredths. Correct reading: 24.35 mL (4 sig figs).',
  },

  // 7. 50 mL Buret (Another Titration Volume)
  {
    id: 'prac_buret_2',
    instrumentType: 'buret',
    title: '50 mL Buret (Endpoint Reading)',
    description: 'Read the final titrant volume reached at the phenolphthalein color change endpoint.',
    instrumentConfig: {
      buretCapacity: 50,
      buretReading: 38.72,
      titrantName: '0.050 M KMnO4 Titrant',
      liquidColor: '#9333ea',
    },
    smallestDivision: 0.1,
    expectedCertain: '38.7',
    expectedUncertainRange: [1, 3],
    expectedValue: 38.72,
    decimalPlaces: 2,
    unit: 'mL',
    hint: 'Read downward past 38.7 mL towards 38.8 mL. Estimate the hundredths digit.',
    explanation: 'The smallest division is 0.1 mL. The bottom of the meniscus is between 38.7 and 38.8 mL. The reading is 38.72 mL.',
  },

  // 8. 250 mL Laboratory Beaker (Coarse 25 mL Divisions)
  {
    id: 'prac_beaker_1',
    instrumentType: 'beaker',
    title: '250 mL Beaker (Approximate 25 mL Scale)',
    description: 'Read the liquid level in a 250 mL Griffin beaker. Note the coarse 25 mL graduations and approximate nature (±5%).',
    instrumentConfig: {
      beakerType: '250mL',
      beakerVolume: 135,
      liquidName: 'Nickel(II) Nitrate Solution',
      liquidColor: '#10b981',
    },
    smallestDivision: 25.0,
    expectedCertain: '1',
    expectedUncertainRange: [130, 140],
    expectedValue: 135,
    decimalPlaces: 0,
    unit: 'mL',
    hint: 'Smallest marked divisions are 25 mL apart (100, 125, 150 mL). The meniscus is between 125 and 150 mL. Estimate to the nearest whole mL (e.g. ~135 mL).',
    explanation: 'Because beaker lines are spaced 25 mL apart, precision is very low (approximate volume). The liquid is past 125 mL, roughly two-fifths of the way to 150 mL. Valid estimation: 135 mL (±5 mL uncertainty).',
  },

  // 9. 100 mL Laboratory Beaker (Coarse 10 mL Divisions)
  {
    id: 'prac_beaker_2',
    instrumentType: 'beaker',
    title: '100 mL Beaker (Approximate 10 mL Scale)',
    description: 'Estimate the volume in this 100 mL beaker with 10 mL graduations.',
    instrumentConfig: {
      beakerType: '100mL',
      beakerVolume: 65,
      liquidName: 'Phenol Red Indicator',
      liquidColor: '#f43f5e',
    },
    smallestDivision: 10.0,
    expectedCertain: '6',
    expectedUncertainRange: [62, 68],
    expectedValue: 65,
    decimalPlaces: 0,
    unit: 'mL',
    hint: 'Smallest marked lines are 10 mL apart. Estimate to the nearest whole mL.',
    explanation: 'Smallest division = 10 mL. Meniscus is halfway between 60 and 70 mL. Recorded approximate volume: 65 mL.',
  },
];

export const SPOT_THE_ERROR_PROBLEMS: SpotErrorProblem[] = [
  {
    id: 'error_1',
    instrumentType: 'ruler',
    instrumentConfig: {
      rulerType: 'fine_1mm',
      objectLength: 5.42,
      objectName: 'Magnesium Ribbon',
    },
    studentClaim: {
      recordedValue: '5.4 cm',
      certainDigitsClaimed: '5',
      uncertainDigitClaimed: '4',
    },
    actualCorrectValue: '5.42 cm',
    errorType: 'too_few_sig_figs',
    options: [
      { id: 'a', label: 'Correct as written.', isCorrect: false },
      { id: 'b', label: 'Under-reported precision: The ruler has 0.1 cm marks, so a hundredths digit (e.g. 5.42 cm) MUST be estimated.', isCorrect: true },
      { id: 'c', label: 'Over-reported precision: Should only write 5 cm.', isCorrect: false },
      { id: 'd', label: 'Misread the units (should be inches).', isCorrect: false },
    ],
    explanation: 'The millimeter ruler has marks every 0.1 cm. Therefore, the digit 4 in tenths is CERTAIN. The student forgot to estimate the uncertain hundredths digit (0.01 cm), recording 2 sig figs instead of 3.',
  },
  {
    id: 'error_2',
    instrumentType: 'cylinder',
    instrumentConfig: {
      cylinderType: '100mL',
      liquidVolume: 42.5,
      liquidName: 'Distilled Water',
      liquidColor: '#38bdf8',
    },
    studentClaim: {
      recordedValue: '42.53 mL',
      certainDigitsClaimed: '42.5',
      uncertainDigitClaimed: '3',
    },
    actualCorrectValue: '42.5 mL',
    errorType: 'too_many_sig_figs',
    options: [
      { id: 'a', label: 'Correct as written.', isCorrect: false },
      { id: 'b', label: 'Over-reported precision (Fabricated digits): Markings are 1 mL, so only 1 uncertain decimal (tenths) can be estimated (e.g. 42.5 mL).', isCorrect: true },
      { id: 'c', label: 'Read from bottom of meniscus instead of top.', isCorrect: false },
      { id: 'd', label: 'Forgot the units.', isCorrect: false },
    ],
    explanation: 'On a 100 mL cylinder marked every 1 mL, the smallest division is 1 mL. You can only estimate ONE decimal place (tenths, 0.1 mL). Claiming "42.53 mL" invents false precision that the instrument cannot support.',
  },
  {
    id: 'error_buret',
    instrumentType: 'buret',
    instrumentConfig: {
      buretCapacity: 50,
      buretReading: 18.35,
      titrantName: 'HCl Titrant',
      liquidColor: '#38bdf8',
    },
    studentClaim: {
      recordedValue: '19.65 mL',
      certainDigitsClaimed: '19.6',
      uncertainDigitClaimed: '5',
    },
    actualCorrectValue: '18.35 mL',
    errorType: 'misread_scale',
    options: [
      { id: 'a', label: 'Correct: Scales always increase from bottom to top in chemistry.', isCorrect: false },
      { id: 'b', label: 'Inverted Buret Scale Error: Buret numbers increase DOWNWARDS (0 at top, 50 at bottom). The student misread upwards from 20 instead of downwards from 18, recording 19.65 mL instead of 18.35 mL.', isCorrect: true },
      { id: 'c', label: 'Over-reported precision: Burets only support 1 decimal place.', isCorrect: false },
      { id: 'd', label: 'Misread the meniscus.', isCorrect: false },
    ],
    explanation: 'This is the #1 most common buret error! Because buret marks count downwards, when the meniscus is between 18.3 and 18.4 mL, reading upwards from 20 produces the inverted error of 19.65 mL. True reading: 18.35 mL.',
  },
  {
    id: 'error_beaker',
    instrumentType: 'beaker',
    instrumentConfig: {
      beakerType: '250mL',
      beakerVolume: 120,
      liquidName: 'Aqueous Solution',
      liquidColor: '#10b981',
    },
    studentClaim: {
      recordedValue: '120.45 mL',
      certainDigitsClaimed: '120.4',
      uncertainDigitClaimed: '5',
    },
    actualCorrectValue: '120 mL',
    errorType: 'too_many_sig_figs',
    options: [
      { id: 'a', label: 'Correct as written.', isCorrect: false },
      { id: 'b', label: 'Severe over-precision: Beakers have coarse ~25 mL divisions and are only approximate (±5%). Claiming 2 decimal places (120.45 mL) is impossible on a beaker.', isCorrect: true },
      { id: 'c', label: 'Under-reported precision: Should write 120.450 mL.', isCorrect: false },
      { id: 'd', label: 'Beakers cannot hold liquid.', isCorrect: false },
    ],
    explanation: 'Beakers are for rough approximate mixing (marked ±5%). On a 250 mL beaker with 25 mL graduations, you cannot estimate hundredths of a mL. The measurement should simply be recorded as ~120 mL.',
  },
  {
    id: 'error_meniscus_top',
    instrumentType: 'cylinder',
    instrumentConfig: {
      cylinderType: '100mL',
      liquidVolume: 55.4,
      liquidName: 'Potassium Permanganate',
      liquidColor: '#9333ea',
    },
    studentClaim: {
      recordedValue: '56.2 mL',
      certainDigitsClaimed: '56',
      uncertainDigitClaimed: '2',
    },
    actualCorrectValue: '55.4 mL',
    errorType: 'read_top_of_meniscus',
    options: [
      { id: 'a', label: 'Correct as written.', isCorrect: false },
      { id: 'b', label: 'Read top of meniscus error: The student read the high upper edge (56.2 mL) instead of the lowest center point of the concave meniscus curve (55.4 mL).', isCorrect: true },
      { id: 'c', label: 'Under-reported precision: Needs 3 decimal places.', isCorrect: false },
      { id: 'd', label: 'Incorrect units.', isCorrect: false },
    ],
    explanation: 'In chemistry, aqueous solutions adhere to the glass walls creating a curved meniscus. Always align your line of sight with the lowest center point of the concave curve at eye level.',
  },
];

// Helper to generate a random measurement challenge for arcade/infinite play
export function generateRandomProblem(type?: 'ruler' | 'cylinder' | 'buret' | 'beaker'): PracticeProblem {
  const allTypes: ('ruler' | 'cylinder' | 'buret' | 'beaker')[] = [
    'ruler',
    'cylinder',
    'buret',
    'beaker',
  ];
  const chosenType = type || allTypes[Math.floor(Math.random() * allTypes.length)];
  const id = `rand_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

  if (chosenType === 'ruler') {
    const isFine = Math.random() > 0.35;
    const rulerType = isFine ? 'fine_1mm' : 'coarse_1cm';
    const names = ['Silver Strip', 'Magnesium Wire', 'Silicon Wafer', 'Iron Nail', 'Pencil Lead', 'Chromatography Strip'];
    const colors = ['#e2e8f0', '#94a3b8', '#38bdf8', '#cbd5e1', '#64748b', '#f59e0b'];
    const objIdx = Math.floor(Math.random() * names.length);

    let length = +(2.0 + Math.random() * 6.5).toFixed(isFine ? 2 : 1);
    if (!isFine) {
      length = +(2.0 + Math.random() * 6.5).toFixed(1);
    }

    const smallestDiv = isFine ? 0.1 : 1.0;
    const certain = isFine ? length.toFixed(2).slice(0, -1) : Math.floor(length).toString();
    const lastDigit = parseInt(length.toFixed(isFine ? 2 : 1).slice(-1));

    return {
      id,
      instrumentType: 'ruler',
      title: `${isFine ? 'Metric Ruler (0.1 cm marks)' : 'Coarse Ruler (1 cm marks)'}`,
      description: `Measure the length of this ${names[objIdx]}.`,
      instrumentConfig: {
        rulerType,
        objectLength: length,
        objectName: names[objIdx],
        objectColor: colors[objIdx],
      },
      smallestDivision: smallestDiv,
      expectedCertain: certain,
      expectedUncertainRange: [Math.max(0, lastDigit - 1), Math.min(9, lastDigit + 1)],
      expectedValue: length,
      decimalPlaces: isFine ? 2 : 1,
      unit: 'cm',
      hint: `Markings are every ${smallestDiv} cm. Estimate 1 digit past ${smallestDiv}.`,
      explanation: `With ${smallestDiv} cm marks, you are certain of ${certain} cm and estimate the ${isFine ? 'hundredths' : 'tenths'} digit as ${lastDigit}. Recorded value: ${length.toFixed(isFine ? 2 : 1)} cm.`,
    };
  } else if (chosenType === 'cylinder') {
    const is10ml = Math.random() > 0.5;
    const cylinderType = is10ml ? '10mL' : '100mL';
    const liquids = [
      { name: 'Potassium Permanganate', color: '#9333ea' },
      { name: 'Copper Sulfate Solution', color: '#0284c7' },
      { name: 'Nickel Nitrate', color: '#16a34a' },
      { name: 'Iron Chloride', color: '#d97706' },
      { name: 'Phenolphthalein Indicator', color: '#f43f5e' },
    ];
    const liq = liquids[Math.floor(Math.random() * liquids.length)];

    let vol = 0;
    let smallestDiv = 1.0;
    let decPlaces = 1;

    if (is10ml) {
      vol = +(2.0 + Math.random() * 7.5).toFixed(2);
      smallestDiv = 0.1;
      decPlaces = 2;
    } else {
      vol = +(15 + Math.random() * 75).toFixed(1);
      smallestDiv = 1.0;
      decPlaces = 1;
    }

    const certain = decPlaces === 2 ? vol.toFixed(2).slice(0, -1) : Math.floor(vol).toString();
    const lastDigit = parseInt(vol.toFixed(decPlaces).slice(-1));

    return {
      id,
      instrumentType: 'cylinder',
      title: `${cylinderType} Graduated Cylinder (${smallestDiv} mL marks)`,
      description: `Read the volume of ${liq.name} at the bottom of the meniscus.`,
      instrumentConfig: {
        cylinderType,
        liquidVolume: vol,
        liquidName: liq.name,
        liquidColor: liq.color,
      },
      smallestDivision: smallestDiv,
      expectedCertain: certain,
      expectedUncertainRange: [Math.max(0, lastDigit - 1), Math.min(9, lastDigit + 1)],
      expectedValue: vol,
      decimalPlaces: decPlaces,
      unit: 'mL',
      hint: `Read the bottom of the curve. Markings are every ${smallestDiv} mL.`,
      explanation: `Smallest division = ${smallestDiv} mL. Certain digits: ${certain} mL. Estimated uncertain digit: ${lastDigit}. Correct reading: ${vol.toFixed(decPlaces)} mL.`,
    };
  } else if (chosenType === 'buret') {
    const titrants = [
      { name: 'Standardized 0.100 M NaOH Titrant', color: '#38bdf8' },
      { name: '0.050 M KMnO4 Titrant', color: '#9333ea' },
      { name: '0.100 M HCl Solution', color: '#0ea5e9' },
      { name: '0.020 M EDTA Standard', color: '#06b6d4' },
    ];
    const titrant = titrants[Math.floor(Math.random() * titrants.length)];
    const reading = +(5.0 + Math.random() * 40.0).toFixed(2);
    const formatted = reading.toFixed(2);
    const certain = formatted.slice(0, -1);
    const lastDigit = parseInt(formatted.slice(-1));

    return {
      id,
      instrumentType: 'buret',
      title: `50 mL Precision Buret (0.1 mL divisions)`,
      description: `Read the titrant level on this 50 mL buret. Notice the scale increases downwards.`,
      instrumentConfig: {
        buretCapacity: 50,
        buretReading: reading,
        titrantName: titrant.name,
        liquidColor: titrant.color,
      },
      smallestDivision: 0.1,
      expectedCertain: certain,
      expectedUncertainRange: [Math.max(0, lastDigit - 1), Math.min(9, lastDigit + 1)],
      expectedValue: reading,
      decimalPlaces: 2,
      unit: 'mL',
      hint: `Burets count DOWNWARDS from 0 at the top. Read certain tenths, then estimate the hundredths digit!`,
      explanation: `Smallest division = 0.1 mL. Reading downwards, the certain digits are ${certain} mL and the estimated uncertain hundredths digit is ${lastDigit}. Correct reading: ${formatted} mL.`,
    };
  } else {
    // Beaker
    const is100 = Math.random() > 0.5;
    const bType: BeakerCapacityType = is100 ? '100mL' : '250mL';
    const div = is100 ? 10 : 25;
    const vol = is100 ? +(30 + Math.round(Math.random() * 50)) : +(60 + Math.round(Math.random() * 150));

    return {
      id,
      instrumentType: 'beaker',
      title: `${bType} Laboratory Beaker (Approximate Volumes)`,
      description: `Estimate the approximate liquid volume in this ${bType} Griffin beaker.`,
      instrumentConfig: {
        beakerType: bType,
        beakerVolume: vol,
        liquidName: 'Aqueous Salt Solution',
        liquidColor: '#10b981',
      },
      smallestDivision: div,
      expectedCertain: Math.floor(vol / 10).toString(),
      expectedUncertainRange: [vol - 5, vol + 5],
      expectedValue: vol,
      decimalPlaces: 0,
      unit: 'mL',
      hint: `Beaker lines are marked every ${div} mL. Estimate to the nearest whole mL (e.g. ~${vol} mL).`,
      explanation: `Because lines are spaced ${div} mL apart, precision is coarse. Recorded approximate volume: ${vol} mL (±5 mL uncertainty).`,
    };
  }
}
