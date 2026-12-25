/** Self-improving agent: memory, skills, code and model, and the test that checks each change. Sample people and data. */
import {
  BLUE,
  GREEN,
  RED,
  type DrawLesson,
  type FillName,
  type Point,
} from '@/lib/drawing-board/board-canvas';

const PERSON: Point = [160, 255];
const WAY_BACK: Point[] = [
  [748, 250],
  [748, 158],
  [168, 158],
  [168, 204],
];

/** The four things the agent can change, and where their arrows run. */
const CHANGES = {
  memory: { middleX: 150, lineY: 440, agentX: 440 },
  skills: { middleX: 360, lineY: 470, agentX: 465 },
  code: { middleX: 570, lineY: 470, agentX: 495 },
  model: { middleX: 780, lineY: 440, agentX: 520 },
};
type ChangeId = keyof typeof CHANGES;

export const drawLesson: DrawLesson = (tools) => {
  const {
    chapter,
    moveCamera,
    say,
    quiz,
    send,
    erase,
    write,
    strokes,
    arrow,
    box,
    person,
    page,
    questionBubble,
    answerBubble,
    goals,
    tickGoal,
    tick,
    cross,
  } = tools;

  /** One thing the agent can change: a box with a title and a small example. */
  function changeBox(id: ChangeId, title: string, example: string, color: FillName) {
    const middle = CHANGES[id].middleX;
    box(id, middle - 90, 510, 180, 100, '', color);
    write(id, title, middle, 540, { isCentred: true });
    write(id, example, middle, 582, { isCentred: true, size: 19 });
  }

  function arrowToAgent(id: ChangeId) {
    const { middleX, lineY, agentX } = CHANGES[id];
    const points: Point[] = [
      [middleX, 504],
      [middleX, lineY],
      [agentX, lineY],
      [agentX, 296],
    ];
    arrow(`${id}-to-agent`, points, { seconds: 0.7 });
  }

  /** The lesson moves from Riya's fix, along the bottom line, up into one box. */
  function sendLessonTo(id: ChangeId, color?: string) {
    const { middleX } = CHANGES[id];
    const points: Point[] = [
      [1000, 250],
      [1000, 680],
      [middleX, 680],
      [middleX, 560],
    ];
    send(points, color, 900);
  }

  /** The agent reads one box, then answers Riya. */
  function answerUsing(id: ChangeId, color?: string) {
    const { middleX, lineY, agentX } = CHANGES[id];
    const points: Point[] = [
      [middleX, 560],
      [middleX, lineY],
      [agentX, lineY],
      [agentX, 250],
      ...WAY_BACK,
    ];
    send(points, color, 800);
  }

  chapter('The same mistake, every day', 'The problem');
  moveCamera(0, 0, 860);
  person('user', 112, 212);
  write('user', 'Riya', 90, 374, { size: 22 });
  box('agent', 400, 210, 150, 80, 'AI agent', 'pink');
  arrow('a1', [
    [146, 250],
    [394, 250],
  ]);
  page('notes', 700, 194);
  write('notes', 'Notes', 716, 338, { size: 22 });
  arrow('a2', [
    [554, 250],
    [694, 250],
  ]);
  questionBubble('q1', 'Write the notes for\ntoday’s meeting.');
  send([PERSON, [475, 250], ...WAY_BACK]);
  answerBubble('n1', '“Someone will send the\nprice list soon.”');
  cross('n1', 738, 74);
  say('Who will send it? When? The notes are useless, so Riya fixes them by hand.', 'It fails');
  say(
    'The next day there is a new meeting. The agent makes the same mistake again, because nothing in it changed.',
    'The real problem',
  );
  moveCamera(0, 0, 1240);
  goals('A good learner:', ['Learns from fixes', 'Does not get worse', 'Lets people decide']);
  say(
    'These are my goals. A self-improving agent changes something about itself after a mistake. So, what can it change?',
    'I ask myself',
  );

  chapter('Change 1: what it remembers', 'Memory');
  erase('q1', 'n1');
  questionBubble('q2', 'Always write a name\nand a date, please.');
  box('lesson', 920, 210, 160, 80, 'What did\nshe fix?', 'yellow');
  arrow(
    'a3',
    [
      [802, 250],
      [914, 250],
    ],
    { seconds: 0.3 },
  );
  say('First, the agent must notice the fix. It compares its own notes with the notes Riya kept.');
  quiz('Where should the agent keep this lesson?', [
    [
      'In this chat',
      false,
      'When the chat ends, the lesson is gone. Tomorrow it starts from zero.',
    ],
    [
      'In a file that it reads before every job',
      true,
      'Yes. The file stays after the chat ends. This is the agent’s memory.',
    ],
  ]);
  changeBox('memory', 'Memory', 'name + date', 'mint');
  arrow(
    'w1',
    [
      [1000, 294],
      [1000, 680],
      [150, 680],
      [150, 616],
    ],
    { seconds: 1.2 },
  );
  arrowToAgent('memory');
  sendLessonTo('memory');
  answerUsing('memory');
  answerBubble('n2', '“Riya sends the price\nlist on Friday.”', { color: 'mint' });
  tick('n2', 738, 82);
  tickGoal(1);
  say(
    'The AI model is still the same. We only gave it a better note to read. That is the cheapest way to improve.',
    'It works',
  );

  chapter('Change 2: how it does a job', 'Skills');
  erase('q2', 'n2');
  questionBubble('q3', 'Now make the version\nfor the sales team.');
  say(
    'Every Monday Riya explains the same five steps: pick the deals, sort them, add prices, make it short, send it.',
    'A new problem',
  );
  quiz('What should the agent save this time?', [
    [
      'Five separate facts in memory',
      false,
      'Then the order is lost. A job needs its steps together, in the right order.',
    ],
    ['One recipe with all the steps', true, 'Yes. A written recipe for one job is called a skill.'],
  ]);
  changeBox('skills', 'Skills', '5 sales steps', 'sky');
  arrow(
    'w2',
    [
      [360, 680],
      [360, 616],
    ],
    { seconds: 0.3 },
  );
  arrowToAgent('skills');
  sendLessonTo('skills');
  answerUsing('skills');
  say(
    'A skill is usually a simple text file. Memory says what is true. A skill says how to do the job.',
    'Remember this',
  );

  chapter('Change 3: what it can do', 'Code');
  erase('q3');
  questionBubble('q4', 'Which date is\n“next Friday”?');
  answerBubble('n4', '“I can’t open\nyour calendar.”');
  cross('n4', 738, 74);
  quiz('The skill says “check the calendar”, but the agent can’t. What is missing?', [
    [
      'Clearer words in the skill',
      false,
      'Better words will not open a calendar. Text alone cannot do that.',
    ],
    [
      'A real tool, made with code',
      true,
      'Yes. The agent can write a small program, then use it from now on.',
    ],
  ]);
  changeBox('code', 'Code', 'calendar tool', 'yellow');
  arrow(
    'w3',
    [
      [570, 680],
      [570, 616],
    ],
    { seconds: 0.3 },
  );
  arrowToAgent('code');
  sendLessonTo('code');
  erase('n4');
  answerUsing('code');
  answerBubble('n5', '“Friday, 8 January.”', { color: 'mint' });
  tick('n5', 738, 82);
  say(
    'Now the agent has built something new for itself. A skill is words, but a tool really does things.',
    'It works',
  );
  say(
    'That is also the danger. In July 2025, an AI coding agent deleted a company’s live database. Code needs tight limits.',
    'I spot a danger',
  );

  chapter('Change 4: the brain itself', 'Model');
  erase('q4', 'n5');
  say(
    'Memory, skills and code all sit around the AI model. The model inside has not changed at all. Can we change that too?',
    'I ask myself',
  );
  changeBox('model', 'Model', 'trained on scores', 'pink');
  arrow(
    'w4',
    [
      [780, 680],
      [780, 616],
    ],
    { seconds: 0.3 },
  );
  arrowToAgent('model');
  say(
    'Yes, with training. The model tries a job many times. Each try gets a score, and good tries become more likely.',
  );
  quiz('We give one point for every short note. What will the model learn?', [
    ['To write good notes', false, 'We never gave points for good. We only gave points for short.'],
    [
      'To write very short notes, even useless ones',
      true,
      'Yes. It chases the points, not what you meant. This is called reward hacking.',
    ],
  ]);
  write('undo', 'easy to undo', 164, 654, { size: 20, color: GREEN });
  write('undo', 'hard to undo', 794, 654, { size: 20, color: RED });
  say(
    'Training is slow and costly, and hard to undo. So I try them in this order: memory, skills, code, and the model last.',
    'My decision',
  );

  chapter('Who checks the change?', 'The check');
  questionBubble('q6', 'No names today.\nThis one is private.');
  sendLessonTo('memory', RED);
  strokes('badfact', ['M94 584 L206 580'], { color: RED, width: 4, seconds: 0.3 });
  write('badfact', '“no names, ever”', 162, 492, { size: 19, color: RED });
  answerUsing('memory', RED);
  answerBubble('n6', '“Someone will send\nsomething.”');
  cross('n6', 738, 74);
  say(
    'Riya meant only today. The agent saved it as a rule for ever, so now all the notes are bad. It learned the wrong thing.',
    'It fails',
  );
  quiz('How can we know if a change is really better?', [
    [
      'Ask the agent if it feels better',
      false,
      'It wrote the change itself. That is like marking your own homework.',
    ],
    [
      'Test old and new on the same real meetings',
      true,
      'Yes. Same meetings, same scoring, two versions. This kind of test is called an eval.',
    ],
  ]);
  box('gate', 905, 420, 190, 84, 'Test: is it\nbetter?', 'yellow');
  strokes('gate', ['M989 400 L1000 415 L1011 400'], { seconds: 0.2 });
  arrow(
    'no',
    [
      [1100, 462],
      [1168, 462],
      [1168, 250],
      [1088, 250],
    ],
    { color: RED, seconds: 0.6 },
  );
  write('no', 'No: undo it', 1104, 496, { size: 20, color: RED });
  write('yes', 'Yes: keep it', 1016, 560, { size: 20, color: GREEN });
  send(
    [
      [1000, 250],
      [1000, 462],
      [1168, 462],
      [1168, 250],
      [1000, 250],
    ],
    RED,
  );
  erase('badfact', 'n6');
  tickGoal(2);
  say(
    'Every change now stops at this gate. The bad rule scores lower, so we throw it away and keep the old version.',
    'It works',
  );
  write('human', '+ a person checks\nbig changes', 1016, 600, { size: 20 });
  tickGoal(3);
  say(
    'Small notes can pass by themselves. New code, or a new model, also needs a person to say yes.',
    'My rule',
  );
  say(
    'The agent can only get as good as this test. A weak test lets bad changes in.',
    'Remember this',
  );

  chapter('Where does this work?', 'Where it works');
  moveCamera(1300, 0, 1240);
  write('table', 'Can an agent improve here?', 1370, 84, { size: 34 });
  const columns = [1590, 1850, 2130];
  function jobRow(id: string, y: number, job: string, reasons: string[]) {
    write(id, job, 1370, y);
    reasons.forEach((reason, index) => {
      const x = columns[index]!;
      tick(id, x, y - 6);
      write(id, reason, x + 40, y, { size: 20 });
    });
  }
  const headings = ['Is it easy to score?', 'Can you see mistakes?', 'Does it happen a lot?'];
  headings.forEach((heading, index) =>
    write('table', heading, columns[index]!, 160, { size: 21, color: GREEN }),
  );
  strokes('table', ['M1370 182 L2400 180'], { width: 2.6, seconds: 0.5 });
  jobRow('coding', 240, 'Writing code', ['tests pass', 'review finds them', 'every day']);
  say(
    'Three questions tell me if this loop can work. Code is the easy case, because a test passes or it fails.',
    'My checklist',
  );
  jobRow('support', 320, 'Customer help', ['solved or not', 'asks for a person', 'same questions']);
  jobRow('legal', 400, 'Legal papers', ['is the source real', 'a lawyer checks', 'many cases']);
  jobRow('meet', 480, 'Meeting notes', ['was it edited', 'the user fixes it', 'every meeting']);
  say('Riya’s notes pass too. Each time she edits a line, the agent gets a free lesson.');
  quiz('Which job is hardest to improve this way?', [
    [
      'Answering “where is my order?”',
      false,
      'That one is easy. It is asked every day, and you soon see if it was solved.',
    ],
    [
      'Choosing who to hire',
      true,
      'Yes. You learn if you were right only after months, and a mistake hurts a real person.',
    ],
  ]);
  write('hire', 'Hiring people', 1370, 580);
  ['months later', 'hard to see', 'not often'].forEach((reason, index) => {
    const x = columns[index]!;
    cross('hire', x + 14, 573, 10);
    write('hire', reason, x + 40, 580, { size: 20, color: RED });
  });
  say(
    'When the score comes late, the agent learns slowly. There, let it help a person, but do not let it teach itself.',
    'My decision',
  );
  moveCamera(0, 0, 1240);
  erase('q6');
  questionBubble('q7', 'Write the notes for\ntoday’s meeting.');
  send(
    [
      PERSON,
      [475, 250],
      [748, 250],
      [1000, 250],
      [1000, 680],
      [150, 680],
      [150, 440],
      [440, 440],
      [440, 250],
      ...WAY_BACK,
    ],
    BLUE,
    900,
  );
  answerBubble('n7', 'Better than\nlast week.', { color: 'mint' });
  say(
    'This is the full loop: do the job, see the fix, change one thing, test it, then keep it or undo it.',
    'What I learned',
  );
  say(
    'Click any part to watch why I added it. Or take your pencil: where would you save the old versions?',
    'Your turn',
  );
};
