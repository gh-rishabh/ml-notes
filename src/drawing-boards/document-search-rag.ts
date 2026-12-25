/** Company document search (RAG): from a guessing model to answers with a source. Sample people and data. */
import { GREEN, RED, type DrawLesson, type Point } from '@/lib/drawing-board/board-canvas';

const PERSON: Point = [160, 255];
const WAY_BACK: Point[] = [
  [865, 210],
  [865, 158],
  [205, 158],
  [205, 190],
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
    strokes,
    arrow,
    box,
    cylinder,
    person,
    pageStack,
    smallPieces,
    bubble,
    questionBubble,
    answerBubble,
    goals,
    tickGoal,
    tick,
    cross,
    ring,
  } = tools;

  chapter('What do we need?', 'What we need');
  moveCamera(0, 0, 820);
  person('user', 112, 212);
  write('user', 'Employee', 64, 374, { size: 22 });
  questionBubble('q1', 'How many leave\ndays do I get?');
  say(
    'An employee has a question about company rules. The answer is in some document, but nobody knows which one.',
    'I start with the person',
  );
  moveCamera(0, 0, 1240);
  goals('A good answer must be:', ['Correct', 'Allowed', 'Fresh']);
  say(
    'I write my goals before I draw any box. Every part must help with one of these three.',
    'My rule',
  );

  chapter('The simplest version', 'Simplest');
  moveCamera(0, 0, 1240);
  say('What is the smallest thing that could work?', 'I ask myself');
  box('app', 210, 210, 120, 80, 'App', 'mint');
  arrow('a1', [
    [142, 250],
    [204, 250],
  ]);
  box('llm', 790, 210, 150, 80, 'AI model', 'pink');
  arrow('a2', [
    [334, 250],
    [784, 250],
  ]);
  arrow('ret', WAY_BACK);
  say('An app that passes the question to an AI model. Let me send a real question.', 'I try it');
  send([PERSON, [270, 250], [865, 250], ...WAY_BACK]);
  answerBubble('ans', '20 days, like most\ncompanies!');
  cross('ans', 742, 74);
  say('Wrong. Our company gives 24 days.', 'It fails');
  quiz('Why did the model get it wrong?', [
    [
      'It is too small. Use a bigger model.',
      false,
      'A bigger model has not read our leave policy either. It would only guess more nicely.',
    ],
    [
      'It has never seen our documents.',
      true,
      'Yes. It guessed from what is common on the internet.',
    ],
  ]);

  chapter('Give it our documents', 'Documents');
  erase('ans');
  moveCamera(0, 130, 1060);
  say('So I must put the right page in front of the model, each time.', 'I ask myself');
  pageStack('docs', 44, 560);
  write('docs', 'Documents', 42, 706);
  arrow('d1', [
    [184, 606],
    [258, 606],
  ]);
  smallPieces('pieces', 276, 558);
  write('pieces', 'Small pieces', 272, 706);
  say('I cut every document into small pieces. A whole book is too much for one question.');
  arrow('d2', [
    [418, 606],
    [560, 606],
  ]);
  cylinder('index', 570, 556, 140, 100, 'Search\nindex');
  say(
    'Each piece is saved with numbers that hold its meaning. So “time off” can find “leave policy”.',
  );
  erase('a2');
  box('search', 570, 210, 140, 80, 'Search', 'mint');
  arrow('a3', [
    [334, 250],
    [564, 250],
  ]);
  arrow('a4', [
    [714, 250],
    [784, 250],
  ]);
  arrow('s1', [
    [626, 294],
    [626, 530],
  ]);
  arrow('s2', [
    [654, 532],
    [654, 298],
  ]);
  moveCamera(0, 0, 1240);
  say(
    'Now the app searches first. The model gets the question and the best pieces together.',
    'My decision',
  );
  send([
    PERSON,
    [270, 250],
    [626, 250],
    [626, 555],
    [654, 555],
    [654, 250],
    [865, 250],
    ...WAY_BACK,
  ]);
  answerBubble('ans2', '24 days. Page used:\nLeave policy', { color: 'mint' });
  tick('ans2', 736, 58);
  say('This is the heart of RAG: find first, then write.', 'It works');

  chapter('Who is allowed?', 'Permissions');
  erase('q1', 'ans2');
  questionBubble('q2', 'Engineer: what is\nAsha’s salary?');
  send(
    [PERSON, [270, 250], [626, 250], [626, 555], [654, 555], [654, 250], [865, 250], ...WAY_BACK],
    RED,
  );
  answerBubble('ans3', '₹18 lakh a year', { textOffset: 46, size: 25 });
  ring('ans3', 560, 76, 120, 30);
  say('The answer is true, and that is the problem. An engineer must never see this.', 'It fails');
  quiz('Where would you put the lock?', [
    [
      'In the prompt: “never share salaries”',
      false,
      'The model has already read the salary by then. A clever question can still get it out.',
    ],
    [
      'Before search, using who is asking',
      true,
      'Yes. If the page is never found, it can never leak.',
    ],
    [
      'After the answer, hide the numbers',
      false,
      'You would need to spot every private fact in every sentence. Some will slip through.',
    ],
  ]);
  erase('a3', 'ans3');
  box('lock', 392, 206, 122, 88, 'Access\nfilter', 'yellow');
  strokes('lock', ['M434 206 V188 C434 164 472 164 472 188 V206'], { width: 5, seconds: 0.4 });
  arrow(
    'a5',
    [
      [334, 250],
      [386, 250],
    ],
    { seconds: 0.3 },
  );
  arrow(
    'a6',
    [
      [518, 250],
      [564, 250],
    ],
    { seconds: 0.3 },
  );
  say(
    'Every piece also remembers who may open it. The filter lets search see only those.',
    'My decision',
  );
  send([PERSON, [270, 250], [453, 250], [640, 250], [865, 250], ...WAY_BACK]);
  bubble('ans4', 560, 36, 300, 74, 'I can’t find that for you', {
    textOffset: 46,
    size: 21,
    color: 'mint',
  });
  tickGoal(2);
  say('Same question, safe answer. HR would still see it, because HR is allowed.', 'It works');

  chapter('Find the right page', 'Right page');
  erase('q2', 'ans4');
  questionBubble('q3', 'What does error\nE-4012 mean?');
  moveCamera(400, 130, 840);
  box('pageA', 800, 440, 330, 72, 'E-4012: bank not reachable', 'white', { size: 21 });
  box('pageB', 800, 560, 330, 72, 'E-4021: card expired', 'white', { size: 21 });
  arrow(
    'w1',
    [
      [716, 610],
      [794, 598],
    ],
    { color: RED, seconds: 0.4 },
  );
  ring('w1', 965, 597, 180, 42);
  say(
    'It picked the wrong page. For search by meaning, these two codes look almost the same.',
    'It fails',
  );
  quiz('How do we find the exact code?', [
    [
      'Also search by keyword',
      true,
      'Yes. Meaning finds ideas, and keywords find exact codes and names. We need both.',
    ],
    ['Cut the pieces even smaller', false, 'Smaller pieces still have codes that look alike.'],
  ]);
  write('modes', 'by meaning', 674, 372, { size: 21 });
  write('modes', '+ by keyword', 674, 404, { size: 21, color: GREEN });
  write('modes', '+ rerank', 674, 436, { size: 21, color: GREEN });
  erase('w1');
  arrow(
    'w2',
    [
      [716, 580],
      [760, 500],
      [794, 480],
    ],
    { color: GREEN, width: 4, seconds: 0.5 },
  );
  tick('w2', 1146, 482);
  say(
    'Keyword search finds the code. Then a reranker reads the results again and puts the best one first.',
    'My decision',
  );

  chapter('Stop made-up answers', 'No guessing');
  erase('q3', 'pageA', 'pageB', 'w2');
  moveCamera(0, 0, 1240);
  questionBubble('q4', 'Can I bring my dog\nto the office?');
  send([
    PERSON,
    [270, 250],
    [453, 250],
    [626, 250],
    [626, 555],
    [654, 555],
    [654, 250],
    [865, 250],
    ...WAY_BACK,
  ]);
  answerBubble('ans5', 'Yes, on Fridays!', { textOffset: 46, size: 24 });
  cross('ans5', 728, 74);
  say(
    'No document says that. When the model finds nothing, it still wants to please you.',
    'It fails',
  );
  quiz('What should happen here?', [
    ['Say “I could not find it”', true, 'Yes. An honest “I don’t know” keeps people’s trust.'],
    ['Show the answer with a warning', false, 'People read the answer and skip the warning.'],
  ]);
  erase('ret', 'ans5');
  box('check', 1010, 210, 150, 80, 'Answer\ncheck', 'yellow');
  arrow(
    'a7',
    [
      [944, 250],
      [1004, 250],
    ],
    { seconds: 0.35 },
  );
  arrow('ret2', [
    [1085, 294],
    [1085, 344],
    [205, 344],
    [205, 306],
  ]);
  say(
    'The check compares the answer with the pieces. If the pieces don’t support it, the answer stops here.',
    'My decision',
  );
  send([
    PERSON,
    [270, 250],
    [453, 250],
    [640, 250],
    [865, 250],
    [1085, 250],
    [1085, 344],
    [205, 344],
    [205, 306],
  ]);
  answerBubble(
    'ans6',
    'I could not find a pet rule.\nPlease ask HR.',
    { color: 'mint', size: 21 },
    380,
  );
  tickGoal(1);
  say('It also shows the page it used, so anyone can check.', 'It works');

  chapter('Keep it fresh', 'Fresh');
  erase('q4', 'ans6');
  moveCamera(0, 240, 1000);
  write('news', '24 days', 204, 500, { size: 25 });
  strokes('news', ['M200 493 L302 489'], { color: RED, width: 4.5, seconds: 0.3 });
  write('news', '26 days', 204, 532, { size: 25, color: GREEN });
  arrow(
    'news',
    [
      [196, 512],
      [160, 546],
    ],
    { seconds: 0.3 },
  );
  say('HR changed the leave policy yesterday. The index still has the old page.', 'It fails');
  erase('news');
  box('watch', 304, 436, 204, 66, 'Change watcher', 'yellow', { size: 21, seconds: 0.5 });
  arrow(
    'watch',
    [
      [150, 524],
      [190, 470],
      [298, 468],
    ],
    { seconds: 0.5 },
  );
  arrow(
    'watch',
    [
      [512, 470],
      [548, 482],
      [590, 528],
    ],
    { seconds: 0.5 },
  );
  say(
    'The watcher sees each change and updates only those pieces. It also notices deleted pages and new permissions.',
    'My decision',
  );
  moveCamera(0, 0, 1240);
  tickGoal(3);
  questionBubble('q5', 'How many leave\ndays do I get?');
  answerBubble(
    'fin',
    'You get 26 days a year.\nPage used: Leave policy',
    { color: 'mint', size: 21 },
    380,
  );
  send([
    PERSON,
    [270, 250],
    [453, 250],
    [626, 250],
    [626, 555],
    [654, 555],
    [654, 250],
    [865, 250],
    [1085, 250],
    [1085, 344],
    [205, 344],
    [205, 306],
  ]);
  say(
    'All three goals are done. Notice that most of the parts are around the model, not inside it.',
    'What I learned',
  );
  say(
    'Click any part on the board to watch again why I added it. Or take your pencil and add the next part.',
    'Your turn',
  );
};
