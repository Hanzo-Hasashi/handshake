"use client";

import React, { useEffect, useRef, useState } from "react";

interface SignaturePadProps {
  onChange: (dataUrl: string | undefined) => void;
}

export function SignaturePad({ onChange }: SignaturePadProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const strokesRef = useRef<Array<Array<{ x: number; y: number }>>>([]);
  const [hasStroke, setHasStroke] = useState(false);

  const redrawAll = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const width = canvas.width / dpr;
    const height = canvas.height / dpr;

    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = "#171614";
    ctx.lineWidth = 1.9;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    for (const stroke of strokesRef.current) {
      if (stroke.length < 2) continue;
      ctx.beginPath();
      ctx.moveTo(stroke[0].x, stroke[0].y);
      for (let i = 1; i < stroke.length; i++) {
        ctx.lineTo(stroke[i].x, stroke[i].y);
      }
      ctx.stroke();
    }
  };

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = wrap.getBoundingClientRect();
      const targetW = Math.max(Math.round(rect.width), 240);
      const targetH = 108;
      canvas.width = targetW * dpr;
      canvas.height = targetH * dpr;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      redrawAll();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const pt = getPos(e);
    drawingRef.current = true;
    strokesRef.current.push([pt]);
    ctx.strokeStyle = "#171614";
    ctx.lineWidth = 1.9;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const pt = getPos(e);
    const current = strokesRef.current[strokesRef.current.length - 1];
    if (current) current.push(pt);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    if (!hasStroke) setHasStroke(true);
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const canvas = canvasRef.current;
    if (canvas && strokesRef.current.length > 0) {
      onChange(canvas.toDataURL("image/png"));
    }
  };

  const clear = () => {
    strokesRef.current = [];
    setHasStroke(false);
    redrawAll();
    onChange(undefined);
  };

  return (
    <div className="field-group">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span className="field-label">03 · Signature (optional)</span>
        {hasStroke && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={clear}
            style={{ padding: "2px 6px", fontSize: "0.74rem" }}
          >
            Clear
          </button>
        )}
      </div>

      <div
        ref={wrapRef}
        style={{
          position: "relative",
          borderRadius: "4px",
          border: "1px solid var(--rule-medium)",
          backgroundColor: "#fffdf9",
          overflow: "hidden",
          touchAction: "none",
        }}
      >
        {/* Subtle legal signature baseline */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "16px",
            right: "16px",
            bottom: "24px",
            borderBottom: "1px dashed var(--rule-hairline)",
            pointerEvents: "none",
          }}
        >
          <span
            style={{
              position: "absolute",
              left: 0,
              bottom: "2px",
              fontFamily: "var(--font-mono)",
              fontSize: "0.7rem",
              color: "var(--ink-faint)",
            }}
          >
            ×
          </span>
        </div>

        <canvas
          ref={canvasRef}
          aria-label="Handwritten signature pad"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          style={{
            width: "100%",
            height: "108px",
            display: "block",
            cursor: "crosshair",
          }}
        />
        {!hasStroke && (
          <span
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              pointerEvents: "none",
              fontFamily: "var(--font-mono)",
              fontSize: "0.7rem",
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              color: "var(--ink-faint)",
              paddingBottom: "8px",
            }}
          >
            Sign above the line
          </span>
        )}
      </div>
    </div>
  );
}
