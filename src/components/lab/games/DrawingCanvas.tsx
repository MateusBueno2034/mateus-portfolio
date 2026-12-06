import { useRef, useState } from "react";
import { useAudio } from "../../../lib/audio";

interface Point { x: number; y: number }
const width = 960;
const height = 540;
const center = { x: width / 2, y: height / 2 };

export function DrawingCanvas() {
  const { play } = useAudio();
  const canvas = useRef<HTMLCanvasElement>(null);
  const pointer = useRef<number | null>(null);
  const previous = useRef<Point | null>(null);
  const [brushSize, setBrushSize] = useState(4);
  const [keyboard, setKeyboard] = useState({ point: center, pen: false, visible: false });

  const stroke = (from: Point, to: Point) => {
    const element = canvas.current;
    const context = element?.getContext("2d");
    if (!element || !context) return;
    context.beginPath();
    context.moveTo(from.x, from.y);
    context.lineTo(to.x + (from.x === to.x && from.y === to.y ? 0.01 : 0), to.y);
    context.strokeStyle = getComputedStyle(element).getPropertyValue("--accent").trim() || "#52675c";
    context.lineWidth = brushSize * (width / element.clientWidth);
    context.lineCap = "round";
    context.stroke();
  };

  const getPoint = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    return { x: (event.clientX - bounds.left) / bounds.width * width, y: (event.clientY - bounds.top) / bounds.height * height };
  };

  const onKey = (event: React.KeyboardEvent<HTMLCanvasElement>) => {
    const { point, pen } = keyboard;
    const distance = event.shiftKey ? 40 : 12;
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      if (event.repeat) return;
      if (!pen) stroke(point, point);
      setKeyboard({ point, pen: !pen, visible: true });
      return;
    }
    const movement: Record<string, Point> = {
      ArrowLeft: { x: -distance, y: 0 }, ArrowRight: { x: distance, y: 0 },
      ArrowUp: { x: 0, y: -distance }, ArrowDown: { x: 0, y: distance },
    };
    if (!Object.hasOwn(movement, event.key)) return;
    event.preventDefault();
    const step = movement[event.key];
    const next = { x: Math.min(width - 2, Math.max(2, point.x + step.x)), y: Math.min(height - 2, Math.max(2, point.y + step.y)) };
    if (pen) stroke(point, next);
    setKeyboard({ point: next, pen, visible: true });
  };

  const clear = () => {
    canvas.current?.getContext("2d")?.clearRect(0, 0, width, height);
    play("clear");
  };

  return (
    <div className="mx-auto max-w-2xl">
      <p id="drawing-instructions" className="mb-3 text-sm leading-5 text-[var(--text-secondary)]">
        Desenhe com mouse, caneta ou toque. No teclado, use as setas para mover e Espaço para baixar ou levantar a caneta. A área é limpa ao fechar.
      </p>
      <div className="drawing-surface relative">
        <canvas ref={canvas} width={width} height={height} tabIndex={0}
          aria-label="Área de desenho livre" aria-describedby="drawing-instructions"
          className="focus-state block aspect-[16/9] w-full touch-none border border-[var(--border)] bg-[var(--surface-elevated)]"
          onFocus={() => setKeyboard((value) => ({ ...value, visible: true }))}
          onBlur={() => setKeyboard((value) => ({ ...value, pen: false, visible: false }))}
          onKeyDown={onKey}
          onPointerDown={(event) => {
            if (pointer.current !== null || event.button !== 0) return;
            pointer.current = event.pointerId;
            event.currentTarget.setPointerCapture(event.pointerId);
            previous.current = getPoint(event);
            stroke(previous.current, previous.current);
            setKeyboard((value) => ({ ...value, visible: false }));
          }}
          onPointerMove={(event) => {
            if (pointer.current !== event.pointerId || !previous.current) return;
            const next = getPoint(event);
            stroke(previous.current, next);
            previous.current = next;
          }}
          onLostPointerCapture={() => { pointer.current = null; previous.current = null; }}
        />
        {keyboard.visible && <span aria-hidden="true" className="drawing-keyboard-marker" data-pen={keyboard.pen}
          style={{ left: `${keyboard.point.x / width * 100}%`, top: `${keyboard.point.y / height * 100}%` }} />}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <label className="flex items-center gap-3 text-sm text-[var(--text-secondary)]">
          Espessura
          <input type="range" min={1} max={12} value={brushSize} onChange={(event) => setBrushSize(Number(event.target.value))}
            className="focus-state accent-[var(--text-primary)]" />
        </label>
        <button type="button" onClick={clear} className="focus-state min-h-11 border border-[var(--border-strong)] px-4 text-sm">Limpar desenho</button>
      </div>
    </div>
  );
}
