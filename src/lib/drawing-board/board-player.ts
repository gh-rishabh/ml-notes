/** Plays the timeline of a board: play and pause, chapters, questions, speed and the reader's pencil. */
import {
  BOARD_HEIGHT,
  BOARD_WIDTH,
  createBoardCanvas,
  createSvgElement,
  INK,
  type BoardAction,
  type Chapter,
  type DrawLesson,
} from './board-canvas';

const PLAY_ICON = 'M2 1h2v8h-2z M4 2h2v6h-2z M6 3h1v4h-1z M7 4h1v2h-1z';
const PAUSE_ICON = 'M2 1h2v8h-2z M6 1h2v8h-2z';
const AGAIN_ICON = 'M2 2h6v2h-2v-1h-3v4h4v-1h1v2h-6z';
const SPEEDS = [1, 1.5, 2];
/** A tiny step past a moment, so that moment counts as reached. */
const JUST_AFTER = 0.001;

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

function createElementWithText<Name extends keyof HTMLElementTagNameMap>(name: Name, text = '') {
  const element = document.createElement(name);
  element.textContent = text;
  return element;
}

function drawPencil(parent: SVGGElement) {
  const pencil = createSvgElement('g', { visibility: 'hidden' }, parent);
  createSvgElement(
    'path',
    {
      d: 'M0 0 L7 -20 L48 -61 L61 -48 L20 -7Z',
      fill: '#ffd96b',
      stroke: INK,
      'stroke-width': 3,
      'stroke-linejoin': 'round',
    },
    pencil,
  );
  createSvgElement('path', { d: 'M0 0 L3 -9 L9 -3Z', fill: INK }, pencil);
  createSvgElement(
    'path',
    { d: 'M7 -20 L20 -7 M41 -54 L54 -41', stroke: INK, 'stroke-width': 3 },
    pencil,
  );
  return pencil;
}

export function startBoardPlayer(root: HTMLElement, drawLesson: DrawLesson) {
  const find = <Type extends Element = HTMLElement>(name: string) =>
    root.querySelector<Type>(`[data-board="${name}"]`)!;
  const svg = find<SVGSVGElement>('drawing');
  const playButton = find<HTMLButtonElement>('play');
  const pencilButton = find<HTMLButtonElement>('pencil');
  const clearButton = find<HTMLButtonElement>('clear');
  const speedButton = find<HTMLButtonElement>('speed');
  const explanation = find('explanation');
  const prefersNoMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const canvas = createBoardCanvas(svg);
  drawLesson(canvas.tools);
  const { actions, chapters, view } = canvas;
  const endTime = canvas.getEndTime();
  const pencil = drawPencil(canvas.topLayer);

  let time = 0;
  let isPlaying = false;
  let hasStarted = false;
  let speed = SPEEDS[0]!;
  let lastFrame = 0;
  let shownNotes = '';

  const chapterEnd = (index: number) => chapters[index + 1]?.start ?? endTime;
  const currentChapter = () =>
    Math.max(
      0,
      chapters.findLastIndex((chapter) => time >= chapter.start - JUST_AFTER),
    );

  const chapterButtons = chapters.map((chapter, index) => createChapterButton(chapter, index));
  find('chapters').replaceChildren(...chapterButtons.map(({ button }) => button));

  function createChapterButton(chapter: Chapter, index: number) {
    const button = document.createElement('button');
    const bar = document.createElement('i');
    const fill = document.createElement('u');
    button.type = 'button';
    button.setAttribute('aria-label', `Chapter ${index + 1}: ${chapter.title}`);
    button.addEventListener('click', () => goToChapter(index));
    bar.append(fill);
    button.append(bar, createElementWithText('span', chapter.shortTitle));
    return { button, fill };
  }

  /** Draws the board. With no start time, every action is drawn again, for a jump. */
  function paint(to: number, from?: number) {
    view.pencilTip = null;
    for (const action of actions) {
      const isTouched =
        from === undefined || (action.start <= to && action.start + action.seconds >= from);
      if (isTouched) action.draw(clamp((to - action.start) / action.seconds, 0, 1));
    }
    fitCamera();
    const tip = view.pencilTip as [number, number] | null;
    pencil.setAttribute('visibility', tip && hasStarted ? 'visible' : 'hidden');
    if (tip) pencil.setAttribute('transform', `translate(${tip.join(' ')})`);
    if (hasStarted) showExplanation();
  }

  /** Fits the camera to the shape of the window, and keeps the whole drawing in view. */
  function fitCamera() {
    const area = svg.getBoundingClientRect();
    const windowRatio = area.height / area.width || 0.6;
    const boardRatio = BOARD_HEIGHT / BOARD_WIDTH;
    const [cameraX, cameraY, cameraWidth] = view.camera;
    const height = cameraWidth * Math.max(windowRatio, boardRatio * 0.92);
    const width = height / windowRatio;
    const x = cameraX - (width - cameraWidth) / 2;
    const spareHeight = windowRatio > boardRatio ? height - cameraWidth * boardRatio : 0;
    svg.setAttribute('viewBox', `${x} ${cameraY - spareHeight / 2} ${width} ${height}`);
  }

  function showExplanation() {
    const index = currentChapter();
    chapterButtons.forEach(({ fill }, i) => {
      const start = chapters[i]!.start;
      fill.style.width = `${clamp((time - start) / (chapterEnd(i) - start), 0, 1) * 100}%`;
    });

    const notes = actions.filter(
      (action) =>
        action.chapterIndex === index &&
        ((action.text && time > action.start) ||
          (action.quiz && time >= action.start - JUST_AFTER)),
    );
    const tries = notes.map(({ quiz }) => (quiz ? `${quiz.tried}${quiz.isDone}` : ''));
    const notesKey = `${index}:${notes.length}:${tries}`;
    if (notesKey === shownNotes) return;
    shownNotes = notesKey;

    find('chapter-number').textContent = `Chapter ${index + 1} of ${chapters.length}`;
    find('chapter-title').textContent = chapters[index]!.title;
    chapterButtons.forEach(({ button }, i) => {
      if (i === index) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
    explanation.replaceChildren(
      ...notes.map((action, i) =>
        action.quiz ? createQuizCard(action) : createNote(action, i === notes.length - 1),
      ),
    );
    explanation.scrollTop = explanation.scrollHeight;
  }

  function createNote({ text, label }: BoardAction, isNewest: boolean) {
    const note = document.createElement('p');
    note.classList.toggle('newest', isNewest);
    note.classList.toggle('thought', label === 'I ask myself');
    if (label) note.append(createElementWithText('b', label));
    note.append(text!);
    return note;
  }

  function createQuizCard(action: BoardAction) {
    const quiz = action.quiz!;
    const card = document.createElement('div');
    card.className = 'quiz';
    card.append(createElementWithText('span', quiz.question));
    quiz.options.forEach(([text, isRight], index) => {
      const button = createElementWithText('button', text);
      button.type = 'button';
      if (quiz.tried.includes(index)) button.className = isRight ? 'right' : 'wrong';
      button.addEventListener('click', () => answerQuiz(action, index));
      card.append(button);
    });
    const lastTry = quiz.tried.at(-1);
    if (lastTry !== undefined) card.append(createElementWithText('em', quiz.options[lastTry]![2]));
    return card;
  }

  function answerQuiz(action: BoardAction, optionIndex: number) {
    const quiz = action.quiz!;
    if (quiz.isDone) return;
    quiz.tried.push(optionIndex);
    if (quiz.options[optionIndex]![1]) {
      quiz.isDone = true;
      // Time to read the reply before the drawing goes on.
      setTimeout(() => {
        // The reader may have moved to another chapter while waiting.
        if (Math.abs(time - action.start) > 0.06) return;
        time = action.start + action.seconds + JUST_AFTER;
        setPlaying(true);
      }, 1700 / speed);
    }
    showExplanation();
  }

  function updatePlayButton() {
    const isAtEnd = time >= endTime;
    const icon = isPlaying ? PAUSE_ICON : isAtEnd ? AGAIN_ICON : PLAY_ICON;
    find<SVGPathElement>('play-icon').setAttribute('d', icon);
    playButton.setAttribute('aria-label', isPlaying ? 'Pause' : isAtEnd ? 'Watch again' : 'Play');
  }

  function setPlaying(value: boolean) {
    const wasPlaying = isPlaying;
    isPlaying = value;
    lastFrame = 0;
    updatePlayButton();
    if (value && !wasPlaying) requestAnimationFrame(playFrame);
  }

  function playFrame(now: number) {
    if (!isPlaying) return;
    const passed = lastFrame ? Math.min(0.06, (now - lastFrame) / 1000) * speed : 0;
    lastFrame = now;
    const from = time;
    const to = Math.min(endTime, time + passed);
    const waitingQuiz = actions.find(
      ({ quiz, start }) => quiz && !quiz.isDone && start >= from - JUST_AFTER && start <= to,
    );
    time = waitingQuiz ? waitingQuiz.start + JUST_AFTER : to;
    paint(time, from);
    if (waitingQuiz || time >= endTime) setPlaying(false);
    else requestAnimationFrame(playFrame);
  }

  function jumpTo(newTime: number) {
    time = clamp(newTime, 0, endTime);
    // Questions after this moment can be answered again.
    for (const { quiz, start } of actions) {
      if (quiz && start >= time) {
        quiz.isDone = false;
        quiz.tried = [];
      }
    }
    paint(time);
    updatePlayButton();
  }

  function begin() {
    hasStarted = true;
    find('start').hidden = true;
  }

  function goToChapter(index: number) {
    begin();
    if (prefersNoMotion.matches) {
      // Show the finished drawing of the chapter, or stop at its question.
      const quiz = actions.find((action) => action.quiz && action.chapterIndex === index);
      const isLast = index === chapters.length - 1;
      setPlaying(false);
      jumpTo(quiz ? quiz.start + JUST_AFTER : isLast ? endTime : chapterEnd(index) - 0.01);
      return;
    }
    jumpTo(chapters[index]!.start + JUST_AFTER);
    setPlaying(true);
  }

  function togglePlaying() {
    if (!hasStarted || time >= endTime) return goToChapter(0);
    const isWaiting = actions.some(
      ({ quiz, start }) => quiz && !quiz.isDone && Math.abs(start - time) < 0.06,
    );
    if (!isPlaying && isWaiting) {
      explanation.querySelector<HTMLButtonElement>('.quiz:last-child button')?.focus();
      return;
    }
    setPlaying(!isPlaying);
  }

  function setUpReaderPencil() {
    let isDrawing = false;
    let line: SVGPathElement | null = null;
    const boardPoint = (event: PointerEvent) => {
      const matrix = svg.getScreenCTM()!.inverse();
      const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix);
      return `${point.x.toFixed(1)} ${point.y.toFixed(1)}`;
    };
    const endLine = () => {
      line = null;
    };

    pencilButton.addEventListener('click', () => {
      isDrawing = !isDrawing;
      if (isDrawing) {
        begin();
        setPlaying(false);
        paint(time);
      }
      pencilButton.setAttribute('aria-pressed', String(isDrawing));
      svg.classList.toggle('reader-draws', isDrawing);
    });
    clearButton.addEventListener('click', () => {
      canvas.readerLayer.replaceChildren();
      clearButton.hidden = true;
    });
    svg.addEventListener('pointerdown', (event) => {
      if (!isDrawing) return;
      svg.setPointerCapture(event.pointerId);
      line = createSvgElement('path', { d: `M${boardPoint(event)}` }, canvas.readerLayer);
      clearButton.hidden = false;
    });
    svg.addEventListener('pointermove', (event) => {
      line?.setAttribute('d', `${line.getAttribute('d')} L${boardPoint(event)}`);
    });
    svg.addEventListener('pointerup', endLine);
    svg.addEventListener('pointercancel', endLine);

    for (const [part, chapterIndex] of canvas.chapterOfPart) {
      part.classList.add('clickable-part');
      part.addEventListener('click', () => {
        if (!isDrawing && hasStarted) goToChapter(chapterIndex);
      });
    }
  }

  function setUpKeys() {
    document.addEventListener('keydown', (event) => {
      if ((event.target as Element).closest('button, a')) return;
      if (event.key === ' ') {
        event.preventDefault();
        togglePlaying();
      }
      if (event.key === 'ArrowRight') {
        goToChapter(Math.min(chapters.length - 1, currentChapter() + 1));
      }
      if (event.key === 'ArrowLeft') goToChapter(Math.max(0, currentChapter() - 1));
    });
  }

  find('start-button').addEventListener('click', () => goToChapter(0));
  playButton.addEventListener('click', togglePlaying);
  speedButton.addEventListener('click', () => {
    speed = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]!;
    speedButton.textContent = `${speed}x`;
  });
  setUpReaderPencil();
  setUpKeys();
  updatePlayButton();

  new ResizeObserver(() => {
    // The board is hidden when the window becomes too small for it.
    if (svg.getBoundingClientRect().width === 0) return setPlaying(false);
    // Before the start, the finished drawing shows faintly behind the button.
    paint(hasStarted ? time : endTime);
  }).observe(svg);
}
