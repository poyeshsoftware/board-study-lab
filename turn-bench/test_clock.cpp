// Desktop tests share the exact header used in the sketch.
#include "TurnBench/Clock.h"
#include <initializer_list>
#include <cassert>
#include <cstring>

static void expect(TurnClock& c, uint32_t when, uint8_t bits,
                   const char* event = nullptr) {
  const char* actual = c.poll(when, bits);
  assert(event ? actual && !strcmp(actual, event) : !actual);
}

int main() {
  for (uint32_t t : {0U, 0xfffffff0U, 0xffffffc0U}) {
    TurnClock c(100, 8, t);
    expect(c,t,4);                  // held at power-up
    expect(c,t+21,4);
    expect(c,t+22,0);
    expect(c,t+38,0);
    expect(c,t+39,4);
    expect(c,t+54,4);               // 15 ms is too early
    expect(c,t+55,4,"run");
    expect(c,t+56,0);
    expect(c,t+72,0);
    expect(c,t+73,3);               // chord then just one key
    expect(c,t+74,1);
    expect(c,t+98,1);
    expect(c,t+99,0);
    expect(c,t+115,0);
    expect(c,t+139,1);
    expect(c,t+155,1,"flag");       // equality goes to timeout
    expect(c,t+156,0);
    expect(c,t+180,0);
    expect(c,t+200,4);
    expect(c,t+220,4);
    assert(c.finished && !c.running && c.left==0 && c.right==100);
  }
  TurnClock c(300000UL,3000UL);
  expect(c,0,0);
  expect(c,16,0);
  expect(c,20,4);
  expect(c,36,4,"run");
  expect(c,50,0);
  expect(c,66,0);
  expect(c,300035,1);
  expect(c,300051,1,"flag");
  assert(c.left==0 && c.right==300000 && !c.running);
  TurnClock s(UINT32_MAX,1000);
  expect(s,0,0);
  expect(s,16,0);
  expect(s,20,4);
  expect(s,36,4,"run");
  expect(s,50,0);
  expect(s,66,0);
  expect(s,67,1);
  expect(s,83,1,"turn");
  assert(s.side==TurnClock::RIGHT && s.left==UINT32_MAX);
}
