import { useEffect, useLayoutEffect, useRef, useState } from 'react';

// Proporción del recorte (ancho / alto). Vertical, para que quepa el outfit completo.
export const PHOTO_ASPECT = 3 / 4;
const OUT_W = 720;
const OUT_H = Math.round(OUT_W / PHOTO_ASPECT);
const MAX_ZOOM = 4;

function clamp(v, min, max) {
  return Math.min(Math.max(v, min), max);
}

// Pantalla para acomodar la foto antes de guardarla: arrastrar para mover,
// barra (o pellizcar con dos dedos) para hacer zoom.
export function PhotoCropper({ file, onDone, onCancel }) {
  const frameRef = useRef(null);
  const pointers = useRef(new Map());
  const gesture = useRef(null);
  const [img, setImg] = useState(null);
  const [frameW, setFrameW] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => setImg(image);
    image.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useLayoutEffect(() => {
    function measure() {
      if (frameRef.current) setFrameW(frameRef.current.clientWidth);
    }
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  const frameH = frameW / PHOTO_ASPECT;
  const baseScale = img && frameW ? Math.max(frameW / img.naturalWidth, frameH / img.naturalHeight) : 1;

  function size(z) {
    return { w: img.naturalWidth * baseScale * z, h: img.naturalHeight * baseScale * z };
  }

  function clampPos(p, z) {
    const { w, h } = size(z);
    return { x: clamp(p.x, frameW - w, 0), y: clamp(p.y, frameH - h, 0) };
  }

  // Centrar al cargar la foto o cambiar el tamaño de la pantalla.
  useEffect(() => {
    if (!img || !frameW) return;
    const { w, h } = size(1);
    setZoom(1);
    setPos({ x: (frameW - w) / 2, y: (frameH - h) / 2 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [img, frameW]);

  // Cambia el zoom manteniendo fijo el punto (cx, cy) del marco.
  function zoomTo(nextZoom, cx = frameW / 2, cy = frameH / 2, from = { zoom, pos }) {
    const z = clamp(nextZoom, 1, MAX_ZOOM);
    const ratio = z / from.zoom;
    const next = { x: cx - (cx - from.pos.x) * ratio, y: cy - (cy - from.pos.y) * ratio };
    setZoom(z);
    setPos(clampPos(next, z));
  }

  function localPoint(e) {
    const r = frameRef.current.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function startGesture() {
    const pts = [...pointers.current.values()];
    if (pts.length === 1) {
      gesture.current = { type: 'pan', start: pts[0], pos };
    } else if (pts.length >= 2) {
      const [a, b] = pts;
      gesture.current = {
        type: 'pinch',
        dist: Math.hypot(a.x - b.x, a.y - b.y) || 1,
        center: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
        zoom,
        pos,
      };
    } else {
      gesture.current = null;
    }
  }

  function onPointerDown(e) {
    if (!img) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, localPoint(e));
    startGesture();
  }

  function onPointerMove(e) {
    if (!pointers.current.has(e.pointerId) || !gesture.current) return;
    pointers.current.set(e.pointerId, localPoint(e));
    const g = gesture.current;
    const pts = [...pointers.current.values()];
    if (g.type === 'pan' && pts.length === 1) {
      const p = pts[0];
      setPos(clampPos({ x: g.pos.x + p.x - g.start.x, y: g.pos.y + p.y - g.start.y }, zoom));
    } else if (g.type === 'pinch' && pts.length >= 2) {
      const [a, b] = pts;
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      zoomTo(g.zoom * (dist / g.dist), g.center.x, g.center.y, { zoom: g.zoom, pos: g.pos });
    }
  }

  function onPointerUp(e) {
    pointers.current.delete(e.pointerId);
    startGesture();
  }

  function handleDone() {
    if (!img) return;
    setBusy(true);
    const s = baseScale * zoom;
    const canvas = document.createElement('canvas');
    canvas.width = OUT_W;
    canvas.height = OUT_H;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, -pos.x / s, -pos.y / s, frameW / s, frameH / s, 0, 0, OUT_W, OUT_H);
    canvas.toBlob(
      (blob) => {
        setBusy(false);
        if (blob) onDone(blob);
      },
      'image/jpeg',
      0.85
    );
  }

  const { w, h } = img && frameW ? size(zoom) : { w: 0, h: 0 };

  return (
    <div className="cropper-overlay" role="dialog" aria-label="Ajustar foto">
      <div className="cropper-box">
        <div className="cropper-title">Ajusta la foto</div>
        <div className="cropper-hint">Arrastra para mover · usa la barra o pellizca para acercar</div>
        <div
          className="cropper-frame"
          ref={frameRef}
          style={{ aspectRatio: String(PHOTO_ASPECT) }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          {img ? (
            <img
              src={img.src}
              alt=""
              draggable={false}
              style={{ width: w, height: h, transform: `translate(${pos.x}px, ${pos.y}px)` }}
            />
          ) : (
            <span className="noimg">Cargando…</span>
          )}
        </div>
        <input
          className="cropper-zoom"
          type="range"
          min={1}
          max={MAX_ZOOM}
          step={0.01}
          value={zoom}
          aria-label="Zoom"
          onChange={(e) => zoomTo(parseFloat(e.target.value))}
        />
        <div className="form-actions">
          <button className="btn-cancel" type="button" onClick={onCancel} disabled={busy}>Cancelar</button>
          <button className="btn-save" type="button" onClick={handleDone} disabled={!img || busy}>
            {busy ? 'Listo…' : 'Usar foto'}
          </button>
        </div>
      </div>
    </div>
  );
}
