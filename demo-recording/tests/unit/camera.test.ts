import assert from "node:assert/strict";
import { test } from "node:test";
import { autoMoves, clampView, manualMoves, stageTransform, toScreen, viewAt, WIDE, zoomCap } from "../../src/camera";

const button = { x: 0.8, y: 0.9, w: 0.06, h: 0.03 };

test("the zoom cap never enlarges source pixels by more than 15 %", () => {
  assert.ok(Math.abs(zoomCap(2880, 1600) - 2.07) < 0.01);
  assert.ok(Math.abs(zoomCap(1920, 1600) - 1.38) < 0.01);
  assert.equal(zoomCap(1280, 3200), 1);
  assert.equal(zoomCap(8000, 1000), 2.2);
});

test("the visible window always stays inside the source", () => {
  for (const view of [{ zoom: 2, cx: 0, cy: 1 }, { zoom: 1.5, cx: 0.99, cy: 0.01 }, { zoom: 1, cx: 0.2, cy: 0.8 }]) {
    const clamped = clampView(view);
    const half = 0.5 / clamped.zoom;
    assert.ok(clamped.cx - half >= -1e-9 && clamped.cx + half <= 1 + 1e-9);
    assert.ok(clamped.cy - half >= -1e-9 && clamped.cy + half <= 1 + 1e-9);
  }
});

test("a click zooms in before it lands and back out after a pause", () => {
  const moves = autoMoves([{ frame: 120, box: button }], 2, [], 600);
  assert.equal(moves.length, 2);
  assert.equal(moves[0]!.frame, 120 - 36);
  assert.equal(moves[0]!.to.zoom, 2);
  assert.deepEqual(moves[1]!.to, WIDE);
  assert.ok(viewAt(moves, 119).zoom > 1.9, "zoomed in by the time of the click");
  assert.ok(Math.abs(viewAt(moves, 599).zoom - 1) < 0.01, "back out by the end");
  for (let frame = 0; frame < 600; frame += 7) {
    const view = viewAt(moves, frame);
    assert.ok(view.zoom <= 2 + 1e-9 && view.zoom >= 1 - 1e-9);
    assert.deepEqual(clampView(view), view);
  }
});

test("nearby clicks share one zoom and a fast ramp keeps the camera wide", () => {
  const near = autoMoves([{ frame: 100, box: button }, { frame: 160, box: { ...button, x: 0.7 } }], 2, [], 900);
  assert.equal(near.filter((move) => move.to.zoom > 1).length, 1);
  const ramped = autoMoves([{ frame: 300, box: button }], 2, [{ from: 250, to: 400 }], 900);
  assert.equal(ramped.length, 0);
});

test("at zoom 1 the stage does not move", () => {
  const transform = stageTransform({ x: 150, y: 100, w: 1600, h: 900 }, WIDE);
  assert.deepEqual(transform, { scale: 1, x: 0, y: 0 });
});

test("a zoomed stage covers the screen edge to edge, even when the focus is near a corner", () => {
  const content = { x: 150, y: 100, w: 1600, h: 900 };
  for (const view of [{ zoom: 2, cx: 0.25, cy: 0.25 }, { zoom: 2, cx: 0.75, cy: 0.75 }]) {
    const transform = stageTransform(content, view);
    const topLeft = toScreen(transform, content.x, content.y);
    const bottomRight = toScreen(transform, content.x + content.w, content.y + content.h);
    assert.ok(topLeft.x <= 0 && topLeft.y <= 0, `canvas shows at the top left for ${JSON.stringify(view)}`);
    assert.ok(bottomRight.x >= 1920 && bottomRight.y >= 1080, `canvas shows at the bottom right for ${JSON.stringify(view)}`);
  }
});

test("a zoom window fills the screen with its region, not with room for a click", () => {
  const [zoomIn] = manualMoves([{ from: 10, to: 100, box: { x: 0.18, y: 0.25, w: 0.63, h: 0.33 } }], 2);
  assert.ok(Math.abs(zoomIn!.to.zoom - 1 / (0.63 * 1.15)) < 0.01, `zoom ${zoomIn!.to.zoom.toFixed(2)}`);
});
