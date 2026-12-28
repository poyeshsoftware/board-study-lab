#include "Clock.h"

// Arduino Uno R3. All three normally open switches close to GND.
// D7 to GND at boot selects a short replay instead of a five-minute game.
TurnClock clockState(300000UL, 3000UL);
bool replay = false;
uint32_t prevReport = 0;

uint32_t clockNow() {
  // Start just before millis() wraps in replay mode.
  return millis() - (replay ? 100UL : 0UL);
}

void report(uint32_t now, const char* event) {
  prevReport = now;
  const auto& c = clockState;
  digitalWrite(8, c.running && c.side == TurnClock::LEFT);
  digitalWrite(9, c.running && c.side == TurnClock::RIGHT);
  digitalWrite(10, !c.running);
  Serial.print(now);
  Serial.print(',');
  Serial.print(event);
  Serial.print(c.side == TurnClock::LEFT ? ",L," : ",R,");
  Serial.print(c.left);
  Serial.print(',');
  Serial.println(c.right);
}

void setup() {
  for (uint8_t pin = 2; pin <= 4; ++pin) pinMode(pin, INPUT_PULLUP);
  pinMode(7, INPUT_PULLUP);
  for (uint8_t pin = 8; pin <= 10; ++pin) pinMode(pin, OUTPUT);
  Serial.begin(115200);
  replay = (digitalRead(7) == LOW);
  const uint32_t now = clockNow();
  if (replay) clockState = TurnClock(240, 40, now);
  report(now, replay ? "replay" : "ready");
}

void loop() {
  const uint8_t keys = (!digitalRead(2) ? TurnClock::LEFT : 0)
                     | (!digitalRead(3) ? TurnClock::RIGHT : 0)
                     | (!digitalRead(4) ? TurnClock::TOGGLE : 0);
  const uint32_t now = clockNow();
  const char* event = clockState.poll(now, keys);
  if (event) report(now, event);
  else if (clockState.running && now - prevReport >= 1000UL) report(now, "tick");
}
