export type InstrumentType = 'ruler' | 'cylinder' | 'buret' | 'beaker';

export type RulerPrecisionType = 'coarse_1cm' | 'fine_1mm' | 'medium_0_5cm';
export type CylinderCapacityType = '10mL' | '50mL' | '100mL' | '25mL';
export type BeakerCapacityType = '100mL' | '250mL';

export interface MeasurementBreakdown {
  actualValue: number;
  unit: string;
  smallestDivision: number;
  certainDigits: string;
  uncertainDigit: string;
  fullRepresentation: string;
  decimalPlaces: number;
  tolerance: number; // +/- allowed estimation range
  description: string;
}

export interface PracticeProblem {
  id: string;
  instrumentType: InstrumentType;
  title: string;
  description: string;
  instrumentConfig: {
    // Ruler
    rulerType?: RulerPrecisionType;
    objectLength?: number; // in cm
    objectName?: string;
    objectColor?: string;
    
    // Cylinder
    cylinderType?: CylinderCapacityType;
    liquidVolume?: number; // in mL
    liquidColor?: string;
    liquidName?: string;

    // Buret
    buretCapacity?: 25 | 50;
    buretReading?: number; // in mL (reads 0 to 50 down)
    titrantName?: string;

    // Beaker
    beakerType?: BeakerCapacityType;
    beakerVolume?: number; // in mL
  };
  smallestDivision: number;
  expectedCertain: string;
  expectedUncertainRange: [number, number]; // e.g. [4, 7] for digit 4-7
  expectedValue: number;
  decimalPlaces: number;
  unit: string;
  hint: string;
  explanation: string;
}

export interface GameBadge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface StudentStats {
  totalSolved: number;
  correctFirstTry: number;
  currentStreak: number;
  bestStreak: number;
  xp: number;
  completedQuests: string[];
  badges: GameBadge[];
  recentMistakes: string[];
  exploredLearnTabs?: string[];
  exploredGlassware?: string[];
  practiceSolved?: number;
  practiceAttempts?: number;
  practiceFirstTry?: number;
  questSolved?: number;
  questXpEarned?: number;
  blitzSolved?: number;
  blitzBestScore?: number;
  blitzBestStreak?: number;
  blitzRounds?: number;
  spotErrorSolved?: number;
}

export interface SpotErrorProblem {
  id: string;
  instrumentType: InstrumentType;
  instrumentConfig: any;
  studentClaim: {
    recordedValue: string;
    certainDigitsClaimed: string;
    uncertainDigitClaimed: string;
  };
  actualCorrectValue: string;
  errorType: 'too_few_sig_figs' | 'too_many_sig_figs' | 'misread_scale' | 'read_top_of_meniscus' | 'correct';
  options: {
    id: string;
    label: string;
    isCorrect: boolean;
  }[];
  explanation: string;
}

export interface StudentReflectionData {
  studentName: string;
  classPeriod: string;
  date: string;
  teacherName: string;
  q1Response: string;
  q2Response: string;
  q3Response: string;
}
