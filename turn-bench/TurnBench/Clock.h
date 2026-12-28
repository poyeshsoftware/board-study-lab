#pragma once
#include <stdint.h>

// Keys are a bit mask. A closed switch is represented by 1.
struct TurnClock {
  enum : uint8_t { LEFT = 1, RIGHT = 2, TOGGLE = 4, SETTLE_MS = 16 };
  uint32_t left, right, increment, last, changed;
  uint8_t side = LEFT, raw = 255;
  bool running = false, finished = false, armed = false;

  TurnClock(uint32_t initial, uint32_t bonus, uint32_t now = 0)
      : left(initial), right(initial), increment(bonus), last(now), changed(now) {}

  // Returns an event label or null. Poll regularly, at least once per ms.
  const char* poll(uint32_t now, uint8_t keys) {
    const uint32_t elapsed = now - last;  // unsigned, including across wrap
    last = now;
    if (finished) return nullptr;
    uint32_t& active = side == LEFT ? left : right;
    if (running) {
      if (elapsed >= active) {
        active = 0;
        running = false;
        finished = true;
        return "flag";
      }
      active -= elapsed;
    }
    if (keys != raw) {
      raw = keys;
      changed = now;
      // Even brief overlap cancels the chord until a clean release.
      if ((keys & (keys - 1)) != 0) armed = false;
      return nullptr;
    }
    if (now - changed < SETTLE_MS) return nullptr;
    if (!raw) {
      armed = true;
      return nullptr;
    }
    if (!armed) return nullptr;
    armed = false;
    if (raw == TOGGLE) {
      running = !running;
      return running ? "run" : "pause";
    }
    if (!running || raw != side) return "ignored";
    active = increment > UINT32_MAX - active ? UINT32_MAX : active + increment;
    side = side == LEFT ? RIGHT : LEFT;
    return "turn";
  }
};
