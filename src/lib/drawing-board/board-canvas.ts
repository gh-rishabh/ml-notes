/**
 * The drawing tools of a board. Each call adds an action to the timeline.
 * An action can draw itself at any progress from 0 to 1, so the player can show any moment again.
 * The board is 1240 wide and 740 high.
 */
export type Point = [x: number, y: number];
export type FillName = keyof typeof FILL_COLOURS;
/** Answer text, whether it is right, and the reply the reader gets. */
export type QuizOption = [text: string, isRight: boolean, reply: string];

export interface Quiz {
  question: string;
  options: QuizOption[];
  /** Positions of the options the reader has tried, in order. */
  tried: number[];
  isDone: boolean;
}

export interface BoardAction {
  start: number;
  seconds: number;
  chapterIndex: number;
  draw: (progress: number) => void;
  text?: string;
  label?: string;
  quiz?: Quiz;
}

export interface Chapter {
  title: string;
  shortTitle: string;
  start: number;
}

interface StrokeOptions {
  color?: string;
  /** Thickness of the line. */
  width?: number;
  seconds?: number;
  /** A shape that fills with colour while the lines are drawn. */
  fill?: { path: string; color: string };
}

interface BubbleOptions {
  tail?: Point;
  textOffset?: number;
  color?: FillName;
  size?: number;
}

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';
export const BOARD_WIDTH = 1240;
export const BOARD_HEIGHT = 740;
export const INK = '#15171a';
export const GREEN = '#04664a';
export const RED = '#c2255c';
export const BLUE = '#2f62e8';
const FILL_COLOURS = {
  mint: '#9be7c4',
  pink: '#ffc2da',
  sky: '#b5d6ff',
  yellow: '#ffd96b',
  grey: '#e4e5de',
  white: '#ffffff',
};

export function createSvgElement<Name extends keyof SVGElementTagNameMap>(
  name: Name,
  attributes: Record<string, string | number>,
  parent: Element,
): SVGElementTagNameMap[Name] {
  const element = document.createElementNS(SVG_NAMESPACE, name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
  parent.append(element);
  return element;
}

export function createBoardCanvas(svg: SVGSVGElement) {
  const actions: BoardAction[] = [];
  const chapters: Chapter[] = [];
  const groups = new Map<string, SVGGElement>();
  /** Parts the reader can click, with the chapter that explains them. */
  const chapterOfPart = new Map<SVGGElement, number>();
  const definitions = createSvgElement('defs', {}, svg);
  const drawingLayer = createSvgElement('g', {}, svg);
  /** What the player reads after each paint. */
  const view = {
    camera: [0, 0, BOARD_WIDTH] as [x: number, y: number, width: number],
    pencilTip: null as Point | null,
  };
  const readerLayer = createSvgElement(
    'g',
    {
      fill: 'none',
      stroke: BLUE,
      'stroke-width': 4,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    },
    svg,
  );
  const topLayer = createSvgElement('g', {}, svg);
  const prefersNoMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let endTime = 0;
  let clipCount = 0;
  let cameraTarget = view.camera;

  // The same start number every time, so the hand-drawn wobble never changes between visits.
  let randomState = 7;
  const wobble = (amount: number) => {
    randomState = (randomState * 16807) % 2147483647;
    return (randomState / 2147483647 - 0.5) * 2 * amount;
  };

  function addAction(
    seconds: number,
    draw: BoardAction['draw'],
    extra: Pick<BoardAction, 'text' | 'label' | 'quiz'> = {},
  ) {
    actions.push({ start: endTime, seconds, draw, chapterIndex: chapters.length - 1, ...extra });
    endTime += seconds;
  }

  function group(id: string): SVGGElement {
    let element = groups.get(id);
    if (!element) {
      element = createSvgElement('g', { 'data-part': id }, drawingLayer);
      groups.set(id, element);
    }
    return element;
  }

  function markAsPart(id: string) {
    const element = group(id);
    if (!chapterOfPart.has(element)) chapterOfPart.set(element, chapters.length - 1);
  }

  const wobblyLine = (from: Point, to: Point) =>
    `Q${(from[0] + to[0]) / 2 + wobble(2.2)} ${(from[1] + to[1]) / 2 + wobble(2.2)} ` +
    `${to[0] + wobble(1.4)} ${to[1] + wobble(1.4)}`;

  function closedLine(points: Point[]): string {
    const first = points[0]!;
    let path = `M${first[0] + wobble(2)} ${first[1] + wobble(2)}`;
    points.forEach((point, index) => {
      path += ` ${wobblyLine(point, points[(index + 1) % points.length]!)}`;
    });
    return path;
  }

  function openLine(points: Point[]): string {
    let path = `M${points[0]}`;
    for (let i = 1; i < points.length; i++) path += ` ${wobblyLine(points[i - 1]!, points[i]!)}`;
    return path;
  }

  const rectangle = (x: number, y: number, width: number, height: number): Point[] => [
    [x, y],
    [x + width, y],
    [x + width, y + height],
    [x, y + height],
  ];

  function chapter(title: string, shortTitle: string) {
    chapters.push({ title, shortTitle, start: endTime });
  }

  /** Draws SVG paths one after another, with the pencil at the tip. */
  function strokes(id: string, paths: string[], options: StrokeOptions = {}) {
    const parent = group(id);
    const fill =
      options.fill &&
      createSvgElement('path', { d: options.fill.path, fill: options.fill.color }, parent);
    const lines = paths.map((d) => {
      const path = createSvgElement(
        'path',
        {
          d,
          fill: 'none',
          stroke: options.color ?? INK,
          'stroke-width': options.width ?? 3.2,
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
        },
        parent,
      );
      const length = path.getTotalLength();
      path.style.strokeDasharray = `${length} ${length + 20}`;
      return { path, length };
    });
    const totalLength = lines.reduce((sum, line) => sum + line.length, 0);

    addAction(options.seconds ?? Math.max(0.28, totalLength / 780), (progress) => {
      if (fill) {
        const opacity = Math.max(0, (progress - 0.55) / 0.45);
        fill.setAttribute('opacity', String(opacity));
        // An invisible shape would still take clicks.
        fill.setAttribute('visibility', opacity > 0 ? 'visible' : 'hidden');
      }
      let left = totalLength * progress;
      for (const { path, length } of lines) {
        const done = Math.min(length, Math.max(0, left));
        path.setAttribute('visibility', done > 0 ? 'visible' : 'hidden');
        path.style.strokeDashoffset = String(length - done);
        if (done > 0 && done < length) {
          const tip = path.getPointAtLength(done);
          view.pencilTip = [tip.x, tip.y];
        }
        left -= length;
      }
    });
  }

  function write(
    id: string,
    text: string,
    x: number,
    y: number,
    options: { size?: number; color?: string; isCentred?: boolean } = {},
  ) {
    const parent = group(id);
    const size = options.size ?? 23;
    const rows = text.split('\n');
    rows.forEach((row, index) => {
      const rowY = options.isCentred
        ? y - (rows.length - 1) * size * 0.58 + index * size * 1.16 + size * 0.34
        : y + index * size * 1.2;
      const element = createSvgElement(
        'text',
        {
          x,
          y: rowY,
          'font-size': size,
          fill: options.color ?? INK,
          'text-anchor': options.isCentred ? 'middle' : 'start',
        },
        parent,
      );
      element.textContent = row;

      // The text appears from left to right, behind the pencil.
      const area = element.getBBox();
      const clipId = `board-text-${++clipCount}`;
      const clipPath = createSvgElement('clipPath', { id: clipId }, definitions);
      const window = createSvgElement(
        'rect',
        { x: area.x - 3, y: area.y - 4, width: 0, height: area.height + 8 },
        clipPath,
      );
      element.setAttribute('clip-path', `url(#${clipId})`);
      addAction(Math.max(0.25, row.length * 0.042), (progress) => {
        window.setAttribute('width', String((area.width + 8) * progress));
        if (progress > 0 && progress < 1) {
          const handMove = Math.sin(progress * row.length * 2.4) * size * 0.28;
          view.pencilTip = [area.x + area.width * progress, rowY - size * 0.25 + handMove];
        }
      });
    });
  }

  function box(
    id: string,
    x: number,
    y: number,
    width: number,
    height: number,
    label: string,
    color: FillName,
    options: { size?: number; seconds?: number } = {},
  ) {
    markAsPart(id);
    const corners = rectangle(x, y, width, height);
    strokes(id, [closedLine(corners), closedLine(corners)], {
      fill: {
        path: `M${x + 4} ${y + 5}h${width}v${height}h${-width}z`,
        color: FILL_COLOURS[color],
      },
      width: 2.6,
      seconds: options.seconds ?? 0.75,
    });
    if (label) {
      write(id, label, x + width / 2, y + height / 2, { size: options.size, isCentred: true });
    }
  }

  /** A cylinder, the usual drawing for a database. */
  function cylinder(
    id: string,
    x: number,
    y: number,
    width: number,
    height: number,
    label: string,
  ) {
    markAsPart(id);
    const right = x + width;
    const bottom = y + height;
    strokes(
      id,
      [
        `M${x} ${y} C${x} ${y - 28} ${right} ${y - 28} ${right} ${y} C${right} ${y + 28} ${x} ${y + 28} ${x} ${y}`,
        `M${x} ${y} V${bottom} C${x} ${bottom + 28} ${right} ${bottom + 28} ${right} ${bottom} V${y}`,
      ],
      {
        fill: {
          path: `M${x} ${y} V${bottom} C${x} ${bottom + 28} ${right} ${bottom + 28} ${right} ${bottom} V${y}Z`,
          color: FILL_COLOURS.sky,
        },
        width: 2.6,
        seconds: 0.9,
      },
    );
    write(id, label, x + width / 2, y + height / 2 + 16, { isCentred: true, size: 22 });
  }

  function person(id: string, x: number, y: number) {
    markAsPart(id);
    strokes(
      id,
      [
        `M${x} ${y} a22 22 0 1 0 .1 0`,
        `M${x} ${y + 45} L${x} ${y + 96}`,
        `M${x} ${y + 58} L${x - 30} ${y + 80}`,
        `M${x} ${y + 58} L${x + 31} ${y + 76}`,
        `M${x} ${y + 96} L${x - 22} ${y + 130}`,
        `M${x} ${y + 96} L${x + 23} ${y + 130}`,
      ],
      { seconds: 1 },
    );
  }

  function page(id: string, x: number, y: number, hasLines = true) {
    markAsPart(id);
    strokes(id, [closedLine(rectangle(x, y, 96, 112))], {
      fill: { path: `M${x} ${y}h96v112h-96z`, color: FILL_COLOURS.white },
      width: 2.6,
      seconds: 0.4,
    });
    if (!hasLines) return;
    const lines = [26, 46, 66].map((down, index) => {
      const lineEnd = [80, 84, 70][index]!;
      return `M${x + 14} ${y + down} L${x + lineEnd} ${y + down}`;
    });
    strokes(id, lines, { width: 2.4, seconds: 0.3 });
  }

  function pageStack(id: string, x: number, y: number) {
    page(id, x + 32, y - 28, false);
    page(id, x + 16, y - 14, false);
    page(id, x, y);
  }

  /** Nine small blocks: a document that was cut into pieces. */
  function smallPieces(id: string, x: number, y: number) {
    markAsPart(id);
    for (let row = 0; row < 3; row++) {
      for (let column = 0; column < 3; column++) {
        const left = x + column * 44;
        const top = y + row * 36;
        strokes(id, [closedLine(rectangle(left, top, 32, 24))], {
          fill: { path: `M${left} ${top}h32v24h-32z`, color: FILL_COLOURS.sky },
          width: 2.2,
          seconds: 0.13,
        });
      }
    }
  }

  function arrow(id: string, points: Point[], options: StrokeOptions = {}) {
    const from = points.at(-2)!;
    const tip = points.at(-1)!;
    const angle = Math.atan2(tip[1] - from[1], tip[0] - from[0]);
    const headPoint = (turn: number) =>
      `${tip[0] - 15 * Math.cos(angle + turn)} ${tip[1] - 15 * Math.sin(angle + turn)}`;
    const head = `M${headPoint(0.5)} L${tip} L${headPoint(-0.5)}`;
    strokes(id, [openLine(points), head], options);
  }

  function tick(id: string, x: number, y: number) {
    strokes(id, [`M${x} ${y} L${x + 9} ${y + 11} L${x + 28} ${y - 16}`], {
      color: GREEN,
      width: 5.5,
      seconds: 0.35,
    });
  }

  function cross(id: string, x: number, y: number, size = 22) {
    strokes(
      id,
      [
        `M${x - size} ${y - size} L${x + size} ${y + size}`,
        `M${x + size} ${y - size} L${x - size} ${y + size}`,
      ],
      { color: RED, width: 6, seconds: 0.45 },
    );
  }

  /** A red circle around something that is wrong. */
  function ring(id: string, x: number, y: number, radiusX: number, radiusY: number) {
    const top = y - radiusY * 1.35;
    const bottom = y + radiusY * 1.35;
    const left = x - radiusX;
    const right = x + radiusX;
    strokes(
      id,
      [
        `M${left} ${y} C${left} ${top} ${right} ${top} ${right} ${y} C${right} ${bottom} ${left} ${bottom} ${left + 4} ${y - 9}`,
      ],
      { color: RED, width: 4.5, seconds: 0.6 },
    );
  }

  function bubble(
    id: string,
    x: number,
    y: number,
    width: number,
    height: number,
    text: string,
    options: BubbleOptions = {},
  ) {
    const bottom = y + height;
    const tail: Point[] = options.tail ? [[x + 60, bottom], options.tail, [x + 30, bottom]] : [];
    const outline: Point[] = [[x, y], [x + width, y], [x + width, bottom], ...tail, [x, bottom]];
    strokes(id, [closedLine(outline)], {
      fill: { path: `M${outline.join('L')}Z`, color: FILL_COLOURS[options.color ?? 'white'] },
      width: 2.6,
      seconds: 0.6,
    });
    write(id, text, x + 16, y + (options.textOffset ?? 31), { size: options.size ?? 22 });
  }

  /** What the person on the left says. */
  const questionBubble = (id: string, text: string) =>
    bubble(id, 30, 40, 330, 74, text, { tail: [106, 196], color: 'grey' });

  /** What the system replies, at the top of the board. */
  const answerBubble = (id: string, text: string, options: BubbleOptions = {}, width = 330) =>
    bubble(id, 450, 36, width, 74, text, options);

  const goalY = (index: number) => 70 + index * 36;

  /** The list of goals in the top right corner. */
  function goals(title: string, names: string[]) {
    write('goals', title, 905, 48, { size: 24 });
    names.forEach((name, index) => write('goals', name, 950, goalY(index) + 20));
    strokes(
      'goals',
      names.map((_, index) => closedLine(rectangle(912, goalY(index), 22, 22))),
      { width: 2.6 },
    );
  }

  const tickGoal = (goalNumber: number) => tick('goals', 914, goalY(goalNumber - 1) + 8);

  function erase(...ids: string[]) {
    addAction(0.45, (progress) => {
      for (const id of ids) {
        const element = group(id);
        element.setAttribute('opacity', String(1 - progress));
        element.style.pointerEvents = progress === 1 ? 'none' : '';
      }
    });
  }

  /** Moves a small block along the points, like a message going through the system. */
  function send(points: Point[], color = BLUE, speed = 520) {
    const block = createSvgElement(
      'rect',
      {
        x: -10,
        y: -10,
        width: 20,
        height: 20,
        fill: color,
        stroke: '#fff',
        'stroke-width': 3,
        visibility: 'hidden',
      },
      topLayer,
    );
    const lengths = points
      .slice(1)
      .map((point, i) => Math.hypot(point[0] - points[i]![0], point[1] - points[i]![1]));
    const totalLength = lengths.reduce((sum, length) => sum + length, 0);
    addAction(totalLength / speed, (progress) => {
      block.setAttribute('visibility', progress > 0 && progress < 1 ? 'visible' : 'hidden');
      let left = progress * totalLength;
      let i = 0;
      while (i < lengths.length - 1 && left > lengths[i]!) left -= lengths[i++]!;
      const share = Math.min(1, left / lengths[i]!);
      const from = points[i]!;
      const to = points[i + 1]!;
      const x = from[0] + (to[0] - from[0]) * share;
      const y = from[1] + (to[1] - from[1]) * share;
      block.setAttribute('transform', `translate(${x} ${y})`);
    });
  }

  function moveCamera(x: number, y: number, width: number) {
    const from = cameraTarget;
    const to: typeof from = [x, y, width];
    cameraTarget = to;
    // The first view needs no slide, so the pencil starts at once.
    const seconds = actions.length === 0 ? 0.01 : 0.8;
    addAction(seconds, (progress) => {
      const slide = progress < 0.5 ? 2 * progress ** 2 : 1 - 2 * (1 - progress) ** 2;
      // The reader asked for the drawing by pressing Start, so it always plays.
      // With animations turned off on the computer, only the sliding view becomes a cut.
      const eased = prefersNoMotion.matches ? Math.ceil(progress) : slide;
      const between = (index: 0 | 1 | 2) => from[index] + (to[index] - from[index]) * eased;
      view.camera = [between(0), between(1), between(2)];
    });
  }

  /** Text beside the board. It stays long enough to read. */
  function say(text: string, label?: string) {
    addAction(Math.max(1.6, text.split(' ').length * 0.3), () => {}, { text, label });
  }

  /** Stops the drawing until the reader picks the right answer. */
  function quiz(question: string, options: QuizOption[]) {
    addAction(0.05, () => {}, { quiz: { question, options, tried: [], isDone: false } });
  }

  return {
    actions,
    chapters,
    chapterOfPart,
    view,
    readerLayer,
    topLayer,
    getEndTime: () => endTime,
    tools: {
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
      page,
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
    },
  };
}

export type BoardCanvas = ReturnType<typeof createBoardCanvas>;
export type BoardTools = BoardCanvas['tools'];
/** Every file in src/drawing-boards exports one of these as drawLesson. */
export type DrawLesson = (tools: BoardTools) => void;
