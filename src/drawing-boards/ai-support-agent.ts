/** AI support agent for an online shop: orders, shop rules and refunds. Sample people and data. */
import { GREEN, RED, type DrawLesson, type Point } from '@/lib/drawing-board/board-canvas';

const PERSON: Point = [160, 255];
const WAY_BACK: Point[] = [
  [675, 210],
  [675, 158],
  [168, 158],
  [168, 204],
];

export const drawLesson: DrawLesson = (tools) => {
  const {
    chapter,
    moveCamera,
    say,
    quiz,
    send,
    erase,
    write,
    arrow,
    box,
    cylinder,
    person,
    pageStack,
    smallPieces,
    questionBubble,
    answerBubble,
    goals,
    tickGoal,
    tick,
    cross,
  } = tools;

  chapter('What do we need?', 'What we need');
  moveCamera(0, 0, 820);
  person('user', 112, 212);
  write('user', 'Customer', 64, 374, { size: 22 });
  questionBubble('q1', 'Where is my order\nnumber 1042?');
  say(
    'A shop gets the same questions all day: orders, returns, refunds. People wait hours for a reply.',
    'I start with the problem',
  );
  moveCamera(0, 0, 1240);
  goals('A good helper is:', ['Correct', 'Safe', 'Knows its limits']);
  say(
    'These are my goals. The last one means it must call a person when it should not decide alone.',
    'My rule',
  );

  chapter('The simplest version', 'Simplest');
  box('agent', 600, 210, 150, 80, 'AI agent', 'pink');
  arrow('a0', [
    [146, 250],
    [594, 250],
  ]);
  arrow('ret', WAY_BACK);
  say('One AI model with a chat window. Let me ask it about a real order.', 'I try it');
  send([PERSON, [675, 250], ...WAY_BACK]);
  answerBubble('n1', 'It will reach you\ntomorrow!');
  cross('n1', 728, 74);
  say('It sounds sure, but it never looked. The model has never seen our orders.', 'It fails');

  chapter('Let it look things up', 'Tools');
  erase('n1');
  cylinder('orders', 1090, 218, 120, 70, 'Orders');
  say(
    'Orders live in a normal database, with rows and columns. An order number must match exactly.',
    'I ask myself: where is the answer?',
  );
  box('tools', 870, 210, 140, 80, 'Tools', 'mint');
  arrow('t1', [
    [754, 238],
    [864, 238],
  ]);
  arrow('t2', [
    [866, 264],
    [758, 264],
  ]);
  arrow('t3', [
    [1014, 250],
    [1084, 250],
  ]);
  write('call', 'get_order(1042)', 742, 330, { size: 22, color: GREEN });
  quiz('The agent writes get_order(1042). Who runs it?', [
    [
      'The AI model runs it',
      false,
      'A model can only write text. It cannot touch our database by itself.',
    ],
    [
      'Our own code runs it',
      true,
      'Yes. The model asks, our code checks and runs it, then gives back the result.',
    ],
  ]);
  send([PERSON, [675, 250], [940, 238], [1130, 250], [940, 264], [675, 250], ...WAY_BACK]);
  answerBubble('n2', 'Packed today. It\narrives on Friday.', { color: 'mint' });
  tick('n2', 728, 82);
  say(
    'This is called function calling. The agent chooses the tool, and our code does the work.',
    'It works',
  );
  erase('a0');
  box('login', 200, 210, 110, 80, 'Login', 'yellow');
  arrow(
    'l1',
    [
      [146, 250],
      [194, 250],
    ],
    { seconds: 0.3 },
  );
  arrow('l2', [
    [314, 250],
    [594, 250],
  ]);
  say(
    'Anyone could type 1042. So people log in first, and the tool only opens that person’s own orders.',
    'I spot a danger',
  );

  chapter('Answer from our rules', 'Shop rules');
  erase('q1', 'n2', 'call');
  questionBubble('q2', 'I wore the shoes once.\nCan I return them?');
  say(
    'No row in a table answers this. The answer is a sentence inside our return policy.',
    'I ask myself',
  );
  quiz('How should I store the policy pages?', [
    [
      'As rows, next to the orders',
      false,
      'Rows are for exact matches. The customer said “wore once”, but the policy says “used items”.',
    ],
    [
      'In a vector database, by meaning',
      true,
      'Yes. It finds text with a similar meaning, even when the words are different.',
    ],
  ]);
  pageStack('docs', 44, 560);
  write('docs', 'Shop rules', 42, 706);
  arrow('d1', [
    [184, 612],
    [258, 612],
  ]);
  smallPieces('pieces', 276, 564);
  write('pieces', 'Small pieces', 272, 706);
  arrow('d2', [
    [418, 612],
    [594, 612],
  ]);
  cylinder('vector', 602, 566, 146, 90, 'Vector\ndatabase');
  arrow('v1', [
    [662, 294],
    [662, 538],
  ]);
  arrow('v2', [
    [690, 540],
    [690, 298],
  ]);
  send([PERSON, [255, 250], [662, 250], [662, 560], [690, 560], [690, 250], ...WAY_BACK]);
  answerBubble('n3', 'Sorry, used shoes can’t\nbe returned. (Rule 4)', { color: 'mint' }, 350);
  tickGoal(1);
  say(
    'Find the right piece first, then answer from it. This is RAG. Orders use tools, rules use RAG.',
    'My decision',
  );

  chapter('Sort the questions', 'Router');
  erase('q2', 'n3');
  questionBubble('q3', 'Hello! Anyone there?');
  send(
    [
      PERSON,
      [255, 250],
      [662, 250],
      [662, 560],
      [690, 560],
      [690, 250],
      [940, 238],
      [1130, 250],
      [940, 264],
      [675, 250],
      ...WAY_BACK,
    ],
    RED,
    760,
  );
  say(
    'For one “hello”, the agent searched the rules and opened the orders. That is slow, and it costs money.',
    'It fails',
  );
  quiz('What would you change?', [
    [
      'Write a longer prompt with more rules',
      false,
      'A longer prompt is slower too, and the agent still sees every tool each time.',
    ],
    [
      'Sort the question first, in one small step',
      true,
      'Yes. A small, cheap model reads it and picks the path.',
    ],
  ]);
  erase('l2');
  box('router', 392, 210, 130, 80, 'Router', 'yellow');
  arrow(
    'r1',
    [
      [314, 250],
      [386, 250],
    ],
    { seconds: 0.3 },
  );
  arrow(
    'r2',
    [
      [526, 250],
      [594, 250],
    ],
    { seconds: 0.3 },
  );
  write('kinds', 'hello? order?', 392, 326, { size: 21 });
  write('kinds', 'rule? refund?', 392, 354, { size: 21 });
  send([PERSON, [255, 250], [457, 250], [457, 158], [168, 158], [168, 204]]);
  answerBubble('n4', 'Hi! How can I help?', { textOffset: 46, color: 'mint' });
  say(
    'Now “hello” gets a quick reply. Only harder questions go on to the agent, with just the tools they need.',
    'My decision',
  );

  chapter('Who may give a refund?', 'Refunds');
  erase('q3', 'n4');
  questionBubble('q4', 'My phone is broken.\nRefund me ₹40,000!');
  send([PERSON, [255, 250], [457, 250], [675, 250], [940, 250]], RED);
  say(
    'Reading an order is safe. Sending money is not. If the agent is wrong once, the money is gone.',
    'I ask myself',
  );
  quiz('Who should decide this refund?', [
    [
      'The agent, when it feels sure',
      false,
      'A model can sound sure and be wrong. A clever customer can also talk it into things.',
    ],
    [
      'Fixed rules in code, then a person if it is big',
      true,
      'Yes. Code gives the same result every time, and people handle the risky ones.',
    ],
  ]);
  box('limits', 860, 400, 160, 78, 'Refund\nrules', 'yellow');
  arrow(
    'f1',
    [
      [940, 294],
      [940, 394],
    ],
    { seconds: 0.4 },
  );
  write('small', 'under ₹2,000: refund', 800, 512, { size: 20, color: GREEN });
  person('human', 1150, 392);
  write('human', 'Support person', 1052, 556, { size: 22 });
  arrow(
    'f2',
    [
      [1026, 438],
      [1106, 438],
    ],
    { seconds: 0.35 },
  );
  tickGoal(2);
  tickGoal(3);
  send([
    [940, 250],
    [940, 438],
    [1130, 438],
  ]);
  answerBubble(
    'n5',
    'I’m passing this to a person.\nThey can see our chat.',
    { color: 'mint', size: 21 },
    350,
  );
  say(
    'The agent talks, the code decides, and a person takes the big or angry cases. That is a safe split.',
    'My decision',
  );

  chapter('Is it getting better?', 'Improve');
  erase('q4', 'n5');
  say(
    'It works today. But tomorrow I change one prompt. How will I know if I broke something?',
    'I ask myself',
  );
  box('logs', 400, 420, 150, 70, 'Logs', 'mint');
  arrow(
    'g1',
    [
      [612, 294],
      [554, 414],
    ],
    { seconds: 0.4 },
  );
  say('First, I save every step: the question, the path, the tools used and the answer.');
  quiz('I have 10,000 saved chats. What next?', [
    ['Read a few when someone complains', false, 'Then customers find the problems before you do.'],
    [
      'Pick real questions as a test, and run it on every change',
      true,
      'Yes. These tests are called evals. A lower score stops a bad change.',
    ],
  ]);
  box('evals', 210, 420, 130, 70, 'Evals', 'yellow');
  arrow(
    'g2',
    [
      [396, 455],
      [346, 455],
    ],
    { seconds: 0.3 },
  );
  arrow(
    'g3',
    [
      [275, 416],
      [275, 380],
      [362, 380],
      [362, 300],
      [390, 288],
    ],
    { seconds: 0.6 },
  );
  box('crm', 870, 600, 170, 72, 'Customer\nhistory', 'sky', { size: 21 });
  arrow(
    'g4',
    [
      [1090, 580],
      [1090, 636],
      [1046, 636],
    ],
    { seconds: 0.4 },
  );
  say(
    'The person’s notes are saved to the customer history too, so the next chat does not start from zero.',
    'One more part',
  );
  questionBubble('q5', 'Where is my order\nnumber 1042?');
  send([
    PERSON,
    [255, 250],
    [457, 250],
    [675, 250],
    [940, 238],
    [1130, 250],
    [940, 264],
    [675, 250],
    ...WAY_BACK,
  ]);
  answerBubble('n6', 'It arrives on Friday.', { textOffset: 46, color: 'mint' });
  say(
    'Only a few parts are AI. Login, tools, refund rules and tests are normal code, and they make the AI safe to use.',
    'What I learned',
  );
  say(
    'Click any part to watch why I added it. Or take your pencil: where would you add a product search?',
    'Your turn',
  );
};
