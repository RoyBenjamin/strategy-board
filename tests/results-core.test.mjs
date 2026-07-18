import { test } from "node:test";
import assert from "node:assert/strict";
import { gameIdFromPath, encodeChallenge, decodeChallenge, beats, bestOf } from "../assets/js/results-core.js";

test("gameIdFromPath strips index.html and trailing slash", () => {
  assert.equal(gameIdFromPath("/sessions/session-07-ma-and-alliances/winners-curse/index.html"), "winners-curse");
  assert.equal(gameIdFromPath("/sessions/session-04-resources-capabilities/vrio-quiz/"), "vrio-quiz");
  assert.equal(gameIdFromPath("sessions/session-02-competitive-analysis/five-forces/index.html"), "five-forces");
  assert.equal(gameIdFromPath("/"), "");
});

test("challenge payload round-trips, unicode labels included", () => {
  const p = { g: "stuck-in-the-middle", l: "Committed cost leader — wedge 31", s: 31 };
  const decoded = decodeChallenge("#c=" + encodeChallenge(p));
  assert.equal(decoded.v, 1);
  assert.equal(decoded.g, p.g);
  assert.equal(decoded.l, p.l);
  assert.equal(decoded.s, 31);
  assert.equal(decoded.m, undefined);
});

test("challenge payload round-trips with max", () => {
  const decoded = decodeChallenge("#c=" + encodeChallenge({ g: "vrio-quiz", l: "Boardroom-ready", s: 8, m: 10 }));
  assert.equal(decoded.m, 10);
});

test("decodeChallenge rejects garbage", () => {
  assert.equal(decodeChallenge(""), null);
  assert.equal(decodeChallenge("#c="), null);
  assert.equal(decodeChallenge("#c=!!!not-base64!!!"), null);
  assert.equal(decodeChallenge("#other=abc"), null);
  // valid base64url of JSON missing required fields
  const noG = encodeChallenge({ g: "x", l: "y", s: 1 }).slice(0, -4);
  assert.equal(decodeChallenge("#c=" + noG + "AAAA"), null); // corrupted tail
  assert.equal(decodeChallenge("#c=" + Buffer.from('{"v":2,"g":"x","l":"y","s":1}').toString("base64url")), null); // wrong version
  assert.equal(decodeChallenge("#c=" + Buffer.from('{"v":1,"g":"x","l":"y","s":"high"}').toString("base64url")), null); // s not a number
});

test("beats: ratio when max present, raw otherwise, ties to challenger", () => {
  assert.equal(beats({ s: 9, m: 10 }, { s: 8, m: 10 }), true);
  assert.equal(beats({ s: 8, m: 10 }, { s: 8, m: 10 }), false); // tie
  assert.equal(beats({ s: 24, m: 40 }, { s: 7, m: 10 }), false); // 0.6 < 0.7
  assert.equal(beats({ s: 31 }, { s: 12 }), true);   // raw scores (wedge/money)
  assert.equal(beats({ s: -4 }, { s: 2 }), false);
});

test("bestOf keeps the better result, first achievement wins ties", () => {
  const a = { s: 8, m: 10, l: "Solid", d: "8/10" };
  const b = { s: 9, m: 10, l: "Boardroom-ready", d: "9/10" };
  assert.equal(bestOf(a, b), b);
  assert.equal(bestOf(b, a), b);
  assert.equal(bestOf(a, { ...a, l: "later tie" }), a);
  assert.equal(bestOf(undefined, a), a);
  assert.equal(bestOf(a, undefined), a);
});
