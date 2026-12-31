/* State transitions for two physical buttons. Time is integer milliseconds.
   No wall clock, display, or button input code is needed to test this module. */
(function (root) {
  "use strict";
  function milliseconds(n, min) {
    if (!Number.isSafeInteger(n) || n < min || n > 3600000) throw new RangeError("Invalid milliseconds");
    return n;
  }
  function trace(bank, extra, turns, mode) {
    milliseconds(bank, 1);
    milliseconds(extra, 0);
    if (!Array.isArray(turns) || turns.length < 1 || turns.length > 200)
      throw new RangeError("Need 1 to 200 turns");
    if (mode !== "delay" && mode !== "increment") throw new RangeError("Unknown mode");
    const balance = [bank, bank];
    let ended = false;
    const steps = [];
    for (let i=0; i<turns.length; i++) {
      const elapsed = milliseconds(turns[i], 0);
      if (ended) { steps.push(null); continue; }
      const who = i % 2, before = balance[who];
      const allowance = mode === "delay" ? extra : 0;
      const limit = before + allowance;
      ended = elapsed >= limit;
      const charged = Math.min(before, Math.max(0, elapsed - allowance));
      const added = mode === "increment" && !ended ? extra : 0;
      balance[who] = before - charged + added;
      steps.push({who,before,elapsed,limit,charged,added,after:balance[who],ended});
    }
    return {steps,balance};
  }
  function parse(bank, extra, raw) {
    function asMs(s, min) {
      if (!/^[0-9]{1,4}(?:\.[0-9]{1,3})?$/.test(s.trim()))
        throw new RangeError("Use whole seconds or up to three decimal places. Write 0.5 for half a second.");
      const [whole,fraction=""]=s.trim().split(".");
      const n=Number(whole)*1000+Number(fraction.padEnd(3,"0"));
      if (n<min || n>3600000) throw new RangeError("Use 0 to 3600 seconds. Starting time must be positive.");
      return n;
    }
    const parts=raw.split(",");
    if (parts.length>200 || parts.some(p=>!p.trim()))
      throw new RangeError("Use 1 to 200 comma-separated durations. No blank turns.");
    return [asMs(bank,1),asMs(extra,0),parts.map(s=>asMs(s,0))];
  }
  const api={trace,parse};
  if (typeof module!=="undefined" && module.exports) module.exports=api;
  else root.turnClock=api;
})(typeof window==="undefined" ? this : window);
