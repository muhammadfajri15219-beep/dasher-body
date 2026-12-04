export type BodyPartId = 'eye' | 'head' | 'ear' | 'mouth' | 'nose' | 'hand';
export type AnimalId = 'cat' | 'dog' | 'bird' | 'fish' | 'cow';

export interface BodyPartItem {
  id: BodyPartId;
  word: string;
  flashcardCode: string;
  phonicsPair: string;
  phonicsSound: string;
  phonicsAudioId: string;
  actionPrompt: string;
  vocabAudioId: string;
  wordAudioId: string;
  traceAudioId: string;
  accentHex: string;
}

export const BODY_PARTS: BodyPartItem[] = [
  {
    id: 'eye',
    word: 'Eye',
    flashcardCode: '151.Body part.1',
    phonicsPair: 'Ee',
    phonicsSound: '/e/ as in eye',
    phonicsAudioId: 'phonics_e',
    actionPrompt: 'Point to your eye!',
    vocabAudioId: 'vocab_eye',
    wordAudioId: 'word_eye',
    traceAudioId: 'trace_eye',
    accentHex: '#0284C7',
  },
  {
    id: 'head',
    word: 'Head',
    flashcardCode: '152.Body part.2',
    phonicsPair: 'Hh',
    phonicsSound: '/h/ as in head',
    phonicsAudioId: 'phonics_h',
    actionPrompt: 'Touch your head!',
    vocabAudioId: 'vocab_head',
    wordAudioId: 'word_head',
    traceAudioId: 'trace_head',
    accentHex: '#059669',
  },
  {
    id: 'ear',
    word: 'Ear',
    flashcardCode: '153.Body part.3',
    phonicsPair: 'Ee',
    phonicsSound: '/e/ as in ear',
    phonicsAudioId: 'phonics_e',
    actionPrompt: 'Wiggle your ear!',
    vocabAudioId: 'vocab_ear',
    wordAudioId: 'word_ear',
    traceAudioId: 'trace_ear',
    accentHex: '#D97706',
  },
  {
    id: 'mouth',
    word: 'Mouth',
    flashcardCode: '154.Body part.4',
    phonicsPair: 'Mm',
    phonicsSound: '/m/ as in mouth',
    phonicsAudioId: 'phonics_m',
    actionPrompt: 'Touch your mouth!',
    vocabAudioId: 'vocab_mouth',
    wordAudioId: 'word_mouth',
    traceAudioId: 'trace_mouth',
    accentHex: '#E11D48',
  },
  {
    id: 'nose',
    word: 'Nose',
    flashcardCode: '155.Body part.5',
    phonicsPair: 'Nn',
    phonicsSound: '/n/ as in nose',
    phonicsAudioId: 'phonics_n',
    actionPrompt: 'Touch your nose — Beep beep!',
    vocabAudioId: 'vocab_nose',
    wordAudioId: 'word_nose',
    traceAudioId: 'trace_nose',
    accentHex: '#7C3AED',
  },
  {
    id: 'hand',
    word: 'Hand',
    flashcardCode: '156.Body part.6',
    phonicsPair: 'Hh',
    phonicsSound: '/h/ as in hand',
    phonicsAudioId: 'phonics_h',
    actionPrompt: 'Wave your hand!',
    vocabAudioId: 'vocab_hand',
    wordAudioId: 'word_hand',
    traceAudioId: 'trace_hand',
    accentHex: '#0D9488',
  },
];

export const TRACING_ORDER: BodyPartId[] = ['eye', 'nose', 'head', 'mouth', 'hand', 'ear'];

export interface ClassroomRule {
  id: string;
  title: string;
  text: string;
  audioId: string;
}

export const CLASSROOM_RULES: ClassroomRule[] = [
  {
    id: 'nice',
    title: '01. Kindness',
    text: 'Be nice to your friends. Share toys, use kind words, and help each other.',
    audioId: 'rule_nice',
  },
  {
    id: 'english',
    title: '02. English Only',
    text: 'Speak English in the classroom. Try your best to communicate in English.',
    audioId: 'rule_english',
  },
  {
    id: 'listen',
    title: '03. Active Listening',
    text: "Listen to the teacher. Look at me when I'm talking, follow instructions, and raise your hand if you have a question.",
    audioId: 'rule_listen',
  },
];

export interface LineChoiceItem {
  id: string;
  targetPart: BodyPartId;
  prompt: string;
  options: BodyPartId[];
}

export const WARMER_LINE_CHOICE: LineChoiceItem[] = [
  { id: 'lc1', targetPart: 'hand', prompt: 'Hand', options: ['eye', 'hand', 'ear'] },
  { id: 'lc2', targetPart: 'eye', prompt: 'Eye', options: ['nose', 'head', 'eye'] },
  { id: 'lc3', targetPart: 'ear', prompt: 'Ear', options: ['ear', 'mouth', 'hand'] },
];

export interface SimonSaysRound {
  id: string;
  commandText: string;
  isSimonSays: boolean;
  targetPart: BodyPartId;
  audioId: string;
  explanation: string;
}

export const SIMON_SAYS_ROUNDS: SimonSaysRound[] = [
  {
    id: 'ss1',
    commandText: 'Simon says, touch your head!',
    isSimonSays: true,
    targetPart: 'head',
    audioId: 'simon_head',
    explanation: 'Simon said it — touch your head!',
  },
  {
    id: 'ss2',
    commandText: 'Simon says, point to your eyes!',
    isSimonSays: true,
    targetPart: 'eye',
    audioId: 'simon_eyes',
    explanation: 'Simon said it — point to your eyes!',
  },
  {
    id: 'ss3',
    commandText: 'Touch your nose!',
    isSimonSays: false,
    targetPart: 'nose',
    audioId: 'trap_nose',
    explanation: 'Watch out! Simon did not say it — stay frozen!',
  },
  {
    id: 'ss4',
    commandText: 'Simon says, touch your mouth!',
    isSimonSays: true,
    targetPart: 'mouth',
    audioId: 'simon_mouth',
    explanation: 'Simon said it — touch your mouth!',
  },
  {
    id: 'ss5',
    commandText: 'Simon says, wiggle your ears!',
    isSimonSays: true,
    targetPart: 'ear',
    audioId: 'simon_ears',
    explanation: 'Simon said it — wiggle your ears!',
  },
  {
    id: 'ss6',
    commandText: 'Wave your hands!',
    isSimonSays: false,
    targetPart: 'hand',
    audioId: 'trap_hands',
    explanation: 'Tricky trap! Simon did not say to wave your hands!',
  },
];

export interface StoryPage {
  pageNumber: number;
  text: string;
  actionCue: string;
  highlightPart: BodyPartId | 'all';
  animationClass: string;
  audioId: string;
}

export const MUMS_NEW_DANCE_PAGES: StoryPage[] = [
  {
    pageNumber: 1,
    text: 'One afternoon, Mia and her mum dance in the living room.',
    actionCue: 'Dance along with Mia and Mum!',
    highlightPart: 'all',
    animationClass: 'animate-dance',
    audioId: 'story_p1',
  },
  {
    pageNumber: 2,
    text: 'Mum wobbles her head.',
    actionCue: 'Touch your head and wobble it like Mum!',
    highlightPart: 'head',
    animationClass: 'animate-wobble',
    audioId: 'story_p2',
  },
  {
    pageNumber: 3,
    text: 'wiggles her ears.',
    actionCue: 'Touch your ears and wiggle them like Mum!',
    highlightPart: 'ear',
    animationClass: 'animate-wiggle',
    audioId: 'story_p3',
  },
  {
    pageNumber: 4,
    text: "and points to her nose—'Beep beep!'",
    actionCue: "Touch your nose and say 'Beep beep!'",
    highlightPart: 'nose',
    animationClass: 'animate-dance',
    audioId: 'story_p4',
  },
  {
    pageNumber: 5,
    text: 'She opens her mouth wide to sing. Mia laughs, and sings along!',
    actionCue: 'Open your mouth wide and sing along!',
    highlightPart: 'mouth',
    animationClass: 'animate-dance',
    audioId: 'story_p5',
  },
];

export interface WordJumbleItem {
  id: string;
  targetWord: string;
  partId: BodyPartId;
  audioId: string;
  scrambled: string[];
}

export const WORD_JUMBLE_ITEMS: WordJumbleItem[] = [
  { id: 'wj1', targetWord: 'eye', partId: 'eye', audioId: 'word_eye', scrambled: ['y', 'e', 'e'] },
  { id: 'wj2', targetWord: 'mouth', partId: 'mouth', audioId: 'word_mouth', scrambled: ['u', 'm', 't', 'o', 'h'] },
  { id: 'wj3', targetWord: 'nose', partId: 'nose', audioId: 'word_nose', scrambled: ['s', 'n', 'e', 'o'] },
  { id: 'wj4', targetWord: 'head', partId: 'head', audioId: 'word_head', scrambled: ['a', 'h', 'd', 'e'] },
  { id: 'wj5', targetWord: 'hand', partId: 'hand', audioId: 'word_hand', scrambled: ['n', 'h', 'd', 'a'] },
  { id: 'wj6', targetWord: 'ear', partId: 'ear', audioId: 'word_ear', scrambled: ['r', 'a', 'e'] },
];

export interface LookAndCircleItem {
  id: string;
  picturePart: BodyPartId;
  displayedWord: string;
  isMatch: boolean;
  correctionNote: string;
}

export const LOOK_AND_CIRCLE_ITEMS: LookAndCircleItem[] = [
  { id: 'lac1', picturePart: 'eye', displayedWord: 'Nose', isMatch: false, correctionNote: 'No — the picture is an eye.' },
  { id: 'lac2', picturePart: 'nose', displayedWord: 'Eye', isMatch: false, correctionNote: 'No — the picture is a nose.' },
  { id: 'lac3', picturePart: 'hand', displayedWord: 'Hand', isMatch: true, correctionNote: 'Yes — it is a hand!' },
  { id: 'lac4', picturePart: 'ear', displayedWord: 'Ear', isMatch: true, correctionNote: 'Yes — it is an ear!' },
];

export interface ZooAnimalItem {
  id: AnimalId;
  name: string;
  cardCode: string;
  soundText: string;
  gesture: string;
  sentence: string;
  audioId: string;
}

export const ZOO_ANIMALS: ZooAnimalItem[] = [
  {
    id: 'cat',
    name: 'Cat',
    cardCode: '157.Animal.1',
    soundText: 'Meow meow!',
    gesture: 'Whisker paws near your cheeks',
    sentence: 'This is my animal. It is a cat! Meow meow!',
    audioId: 'zoo_cat',
  },
  {
    id: 'dog',
    name: 'Dog',
    cardCode: '158.Animal.2',
    soundText: 'Woof woof!',
    gesture: 'Floppy ears with your hands',
    sentence: 'This is my animal. It is a dog! Woof woof!',
    audioId: 'zoo_dog',
  },
  {
    id: 'bird',
    name: 'Bird',
    cardCode: '159.Animal.3',
    soundText: 'Tweet tweet!',
    gesture: 'Flap your arms like wings',
    sentence: 'This is my animal. It is a bird! Tweet tweet!',
    audioId: 'zoo_bird',
  },
  {
    id: 'fish',
    name: 'Fish',
    cardCode: '160.Animal.4',
    soundText: 'Blub blub!',
    gesture: 'Swimming hands together',
    sentence: 'This is my animal. It is a fish! Blub blub!',
    audioId: 'zoo_fish',
  },
  {
    id: 'cow',
    name: 'Cow',
    cardCode: '161.Animal.5',
    soundText: 'Moo moo!',
    gesture: 'Hold picture high & tilt to audience',
    sentence: 'This is my animal. It is a cow! Moo moo!',
    audioId: 'zoo_cow',
  },
];

export interface HuntClue {
  id: string;
  spotLabel: string;
  clueText: string;
  hiddenPart: BodyPartId;
}

export const BODY_PART_HUNT_CLUES: HuntClue[] = [
  { id: 'h1', spotLabel: 'Bookshelf Corner', clueText: 'Look near where we keep the books!', hiddenPart: 'eye' },
  { id: 'h2', spotLabel: 'Wooden Blocks Bin', clueText: 'Find something near the blocks!', hiddenPart: 'hand' },
  { id: 'h3', spotLabel: 'Reading Cushion', clueText: 'Peek behind the cozy reading cushion!', hiddenPart: 'ear' },
  { id: 'h4', spotLabel: 'Teacher Chair', clueText: 'Check carefully under the yellow chair!', hiddenPart: 'nose' },
  { id: 'h5', spotLabel: 'Story Wall Corner', clueText: 'Look along the classroom wall corner!', hiddenPart: 'head' },
  { id: 'h6', spotLabel: 'Art Supply Tray', clueText: 'Search beside the crayon and marker tray!', hiddenPart: 'mouth' },
];

export interface TugQuestion {
  id: string;
  category: 'Listening' | 'Story Time' | 'Look & Circle' | 'Simon Says' | 'Phonics & Spelling' | 'Zoo Show';
  prompt: string;
  audioId?: string;
  visualPart?: BodyPartId;
  visualAnimal?: AnimalId;
  options: { id: string; label: string; partIcon?: BodyPartId }[];
  correctId: string;
  feedbackAudioId: string;
}

export const TUG_OF_WAR_QUESTIONS: TugQuestion[] = [
  {
    id: 'q1',
    category: 'Listening',
    prompt: 'Listen to the native speaker. Which body part did you hear?',
    audioId: 'q_listen_eye',
    options: [
      { id: 'eye', label: 'Eye', partIcon: 'eye' },
      { id: 'ear', label: 'Ear', partIcon: 'ear' },
      { id: 'nose', label: 'Nose', partIcon: 'nose' },
      { id: 'hand', label: 'Hand', partIcon: 'hand' },
    ],
    correctId: 'eye',
    feedbackAudioId: 'vocab_eye',
  },
  {
    id: 'q2',
    category: 'Listening',
    prompt: 'Listen carefully! Which body part is this?',
    audioId: 'q_listen_head',
    options: [
      { id: 'hand', label: 'Hand', partIcon: 'hand' },
      { id: 'head', label: 'Head', partIcon: 'head' },
      { id: 'mouth', label: 'Mouth', partIcon: 'mouth' },
      { id: 'eye', label: 'Eye', partIcon: 'eye' },
    ],
    correctId: 'head',
    feedbackAudioId: 'vocab_head',
  },
  {
    id: 'q3',
    category: 'Listening',
    prompt: 'Tap the body part spoken by the teacher!',
    audioId: 'q_listen_mouth',
    options: [
      { id: 'nose', label: 'Nose', partIcon: 'nose' },
      { id: 'ear', label: 'Ear', partIcon: 'ear' },
      { id: 'mouth', label: 'Mouth', partIcon: 'mouth' },
      { id: 'head', label: 'Head', partIcon: 'head' },
    ],
    correctId: 'mouth',
    feedbackAudioId: 'vocab_mouth',
  },
  {
    id: 'q4',
    category: 'Listening',
    prompt: 'Listen and choose the matching body part!',
    audioId: 'q_listen_nose',
    options: [
      { id: 'eye', label: 'Eye', partIcon: 'eye' },
      { id: 'nose', label: 'Nose', partIcon: 'nose' },
      { id: 'hand', label: 'Hand', partIcon: 'hand' },
      { id: 'ear', label: 'Ear', partIcon: 'ear' },
    ],
    correctId: 'nose',
    feedbackAudioId: 'vocab_nose',
  },
  {
    id: 'q5',
    category: 'Listening',
    prompt: 'Which body part did the teacher say?',
    audioId: 'q_listen_hand',
    options: [
      { id: 'head', label: 'Head', partIcon: 'head' },
      { id: 'mouth', label: 'Mouth', partIcon: 'mouth' },
      { id: 'hand', label: 'Hand', partIcon: 'hand' },
      { id: 'nose', label: 'Nose', partIcon: 'nose' },
    ],
    correctId: 'hand',
    feedbackAudioId: 'vocab_hand',
  },
  {
    id: 'q6',
    category: 'Listening',
    prompt: 'Listen to the word and pick the right picture!',
    audioId: 'q_listen_ear',
    options: [
      { id: 'ear', label: 'Ear', partIcon: 'ear' },
      { id: 'eye', label: 'Eye', partIcon: 'eye' },
      { id: 'head', label: 'Head', partIcon: 'head' },
      { id: 'mouth', label: 'Mouth', partIcon: 'mouth' },
    ],
    correctId: 'ear',
    feedbackAudioId: 'vocab_ear',
  },
  {
    id: 'q7',
    category: 'Story Time',
    prompt: 'In "Mum\'s New Dance", what does Mum wobble?',
    audioId: 'story_p2',
    options: [
      { id: 'head', label: 'Her head', partIcon: 'head' },
      { id: 'hand', label: 'Her hand', partIcon: 'hand' },
      { id: 'eye', label: 'Her eye', partIcon: 'eye' },
      { id: 'nose', label: 'Her nose', partIcon: 'nose' },
    ],
    correctId: 'head',
    feedbackAudioId: 'story_p2',
  },
  {
    id: 'q8',
    category: 'Story Time',
    prompt: 'In the story, what does Mum say when she points to her nose?',
    audioId: 'story_p4',
    options: [
      { id: 'moo', label: 'Moo moo!' },
      { id: 'beep', label: 'Beep beep!' },
      { id: 'meow', label: 'Meow meow!' },
      { id: 'hello', label: 'Hello!' },
    ],
    correctId: 'beep',
    feedbackAudioId: 'story_p4',
  },
  {
    id: 'q9',
    category: 'Story Time',
    prompt: 'What does Mum open wide to sing in "Mum\'s New Dance"?',
    audioId: 'story_p5',
    options: [
      { id: 'ear', label: 'Her ear', partIcon: 'ear' },
      { id: 'hand', label: 'Her hand', partIcon: 'hand' },
      { id: 'mouth', label: 'Her mouth', partIcon: 'mouth' },
      { id: 'nose', label: 'Her nose', partIcon: 'nose' },
    ],
    correctId: 'mouth',
    feedbackAudioId: 'story_p5',
  },
  {
    id: 'q10',
    category: 'Story Time',
    prompt: 'Which body part does Mum wiggle in her living room dance?',
    audioId: 'story_p3',
    options: [
      { id: 'ear', label: 'Her ears', partIcon: 'ear' },
      { id: 'hand', label: 'Her hands', partIcon: 'hand' },
      { id: 'eye', label: 'Her eyes', partIcon: 'eye' },
      { id: 'mouth', label: 'Her mouth', partIcon: 'mouth' },
    ],
    correctId: 'ear',
    feedbackAudioId: 'story_p3',
  },
  {
    id: 'q11',
    category: 'Look & Circle',
    prompt: 'Look at the picture! The card says "Nose". Is this correct?',
    visualPart: 'eye',
    options: [
      { id: 'yes', label: 'Yes — it is a Nose' },
      { id: 'no', label: 'No — it is an Eye' },
    ],
    correctId: 'no',
    feedbackAudioId: 'word_eye',
  },
  {
    id: 'q12',
    category: 'Look & Circle',
    prompt: 'Look at the picture! The card says "Hand". Is this correct?',
    visualPart: 'hand',
    options: [
      { id: 'yes', label: 'Yes — it is a Hand' },
      { id: 'no', label: 'No — it is not a Hand' },
    ],
    correctId: 'yes',
    feedbackAudioId: 'word_hand',
  },
  {
    id: 'q13',
    category: 'Simon Says',
    prompt: 'Listen! Should you do the action or stay frozen?',
    audioId: 'trap_nose',
    options: [
      { id: 'do', label: 'Touch Nose!' },
      { id: 'freeze', label: "Freeze! Simon didn't say!" },
    ],
    correctId: 'freeze',
    feedbackAudioId: 'cheer_1',
  },
  {
    id: 'q14',
    category: 'Simon Says',
    prompt: 'Listen carefully to Simon! What should you do?',
    audioId: 'simon_ears',
    options: [
      { id: 'wiggle', label: 'Wiggle your ears!' },
      { id: 'freeze', label: "Freeze! Simon didn't say!" },
    ],
    correctId: 'wiggle',
    feedbackAudioId: 'vocab_ear',
  },
  {
    id: 'q15',
    category: 'Phonics & Spelling',
    prompt: 'Which letters spell the body part shown here?',
    visualPart: 'mouth',
    audioId: 'word_mouth',
    options: [
      { id: 'mouth', label: 'm - o - u - t - h' },
      { id: 'muoth', label: 'm - u - o - t - h' },
      { id: 'mothu', label: 'm - o - t - h - u' },
      { id: 'nout', label: 'n - o - u - t - h' },
    ],
    correctId: 'mouth',
    feedbackAudioId: 'trace_mouth',
  },
  {
    id: 'q16',
    category: 'Phonics & Spelling',
    prompt: 'Which phonetic letter begins both "Head" and "Hand"?',
    audioId: 'phonics_h',
    options: [
      { id: 'e', label: 'Ee (/e/)' },
      { id: 'h', label: 'Hh (/h/)' },
      { id: 'm', label: 'Mm (/m/)' },
      { id: 'n', label: 'Nn (/n/)' },
    ],
    correctId: 'h',
    feedbackAudioId: 'phonics_h',
  },
  {
    id: 'q17',
    category: 'Zoo Show',
    prompt: 'Zoo Animal Show! What does the friendly cow say?',
    visualAnimal: 'cow',
    audioId: 'zoo_cow',
    options: [
      { id: 'meow', label: 'Meow meow!' },
      { id: 'moo', label: 'Moo moo!' },
      { id: 'woof', label: 'Woof woof!' },
      { id: 'tweet', label: 'Tweet tweet!' },
    ],
    correctId: 'moo',
    feedbackAudioId: 'zoo_cow',
  },
  {
    id: 'q18',
    category: 'Zoo Show',
    prompt: 'Zookeeper check! Which animal says "Blub blub!"?',
    audioId: 'zoo_fish',
    options: [
      { id: 'cat', label: 'Cat' },
      { id: 'bird', label: 'Bird' },
      { id: 'fish', label: 'Fish' },
      { id: 'dog', label: 'Dog' },
    ],
    correctId: 'fish',
    feedbackAudioId: 'zoo_fish',
  },
];

export interface StarchampEntry {
  id: string;
  name: string;
  stars: number;
  favoriteAnimal: AnimalId;
  isCurrentStudent?: boolean;
}

export const INITIAL_STARCHAMPS: StarchampEntry[] = [
  { id: 's1', name: 'Mia', stars: 18, favoriteAnimal: 'cat' },
  { id: 's2', name: 'Leo', stars: 15, favoriteAnimal: 'cow' },
  { id: 's3', name: 'Alya', stars: 14, favoriteAnimal: 'bird' },
  { id: 's4', name: 'Rafi', stars: 11, favoriteAnimal: 'dog' },
  { id: 'you', name: 'You (Class Star)', stars: 8, favoriteAnimal: 'fish', isCurrentStudent: true },
];
