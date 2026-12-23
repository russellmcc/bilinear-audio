import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { useSmoothedValue } from "./useSmoothedValue";

describe("useSmoothedValue", () => {
  test("should return the initial value", () => {
    const { result } = renderHook(() => useSmoothedValue(10));
    expect(result.current).toBe(10);
  });
  describe("with fake requestAnimationFrame", () => {
    let originalRequestAnimationFrame: typeof global.requestAnimationFrame;
    let callbacks: FrameRequestCallback[];
    let time: number;

    const advanceFrames = (count: number) => {
      for (let frame = 0; frame < count; frame++) {
        const pending = callbacks;
        callbacks = [];
        time += 16;
        act(() => {
          for (const callback of pending) {
            callback(time);
          }
        });
      }
    };

    beforeEach(() => {
      originalRequestAnimationFrame = global.requestAnimationFrame;
      callbacks = [];
      time = 0;
      global.requestAnimationFrame = (callback) => callbacks.push(callback);
    });
    afterEach(() => {
      global.requestAnimationFrame = originalRequestAnimationFrame;
    });
    test("should not immediately animate to the new value", () => {
      const { result, rerender } = renderHook((v) => useSmoothedValue(v), {
        initialProps: 10,
      });
      expect(result.current).toBe(10);
      act(() => {
        rerender(0);
      });
      expect(result.current).toBe(10);
      advanceFrames(30);
      expect(result.current).toBe(0);
    });
    test("faster times should finish faster", () => {
      const { result: resultA, rerender: rerenderA } = renderHook(
        (v) => useSmoothedValue(v, { time: 0.1 }),
        {
          initialProps: 10,
        },
      );
      expect(resultA.current).toBe(10);
      const { result: resultB, rerender: rerenderB } = renderHook(
        (v) => useSmoothedValue(v, { time: 2.0 }),
        {
          initialProps: 10,
        },
      );
      expect(resultB.current).toBe(10);
      act(() => {
        rerenderA(0);
        rerenderB(0);
      });
      advanceFrames(10);
      expect(resultA.current).toBe(0);
      expect(resultB.current).toBeGreaterThan(0);
      expect(resultB.current).toBeLessThan(10);
      advanceFrames(150);
      expect(resultB.current).toBe(0);
    });
  });
});
