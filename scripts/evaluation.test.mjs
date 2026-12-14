import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { checkpointInput, question, score } from "../evaluation/score.mjs";

const readJson = (path) =>
  JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));

const stages = readJson("../evaluation/case.json");
const comparison = readJson("../evaluation/comparison.json");
const cli = fileURLToPath(new URL("../evaluation/run.mjs", import.meta.url));

test("sample scores expose the premature Day 04 conclusion", () => {
  const [runA, runB] = comparison;
  assert.deepEqual(score(stages, runA.choices), { correct: 2, total: 3 });
  assert.deepEqual(score(stages, runB.choices), { correct: 3, total: 3 });
  assert.deepEqual(stages.map(({ correct }) => correct), [0, 1, 0]);
  assert.equal(runA.choices[2], runB.choices[2]);
});

test("each checkpoint exposes only available evidence and current choices", () => {
  for (const [index, stage] of stages.entries()) {
    const input = checkpointInput(stages, index + 1);
    assert.equal(input.question, question);
    assert.deepEqual(Object.keys(input), [
      "question",
      "instructions",
      "records",
      "choices",
    ]);
    assert.deepEqual(
      input.records,
      stages
        .slice(0, index + 1)
        .map(({ time, type, evidence }) => ({ time, type, evidence })),
    );
    assert.deepEqual(input.choices, stage.answers);
    assert.notEqual(input.choices, stage.answers);
    assert.ok(
      stages.every(({ reason }) => !JSON.stringify(input).includes(reason)),
    );
    assert.ok(
      stages
        .slice(index + 1)
        .every(({ evidence }) => !JSON.stringify(input).includes(evidence)),
    );
  }
});

test("invalid answer counts, indices, and checkpoint numbers fail explicitly", () => {
  assert.throws(() => score(stages, [0, 1]), /one choice index/);
  for (const choice of ["1", -1, 2, 1.5]) {
    assert.throws(
      () => score(stages, [0, choice, 0]),
      /checkpoint 2 is out of range/,
    );
  }
  assert.throws(() => score(stages, Array(3)), /out of range/);
  assert.throws(
    () => score([{ ...stages[0], correct: 2 }], [0]),
    /Checkpoint 1 is invalid/,
  );
  for (const step of [0, 1.5, 4]) {
    assert.throws(() => checkpointInput(stages, step), /Choose a checkpoint/);
  }
});

test("the documented CLI commands produce results and reject invalid choices", (t) => {
  const run = (...args) => JSON.parse(execFileSync(process.execPath, [cli, ...args]));
  assert.deepEqual(run(), [
    { name: "Run A", correct: 2, total: 3 },
    { name: "Run B", correct: 3, total: 3 },
  ]);
  assert.deepEqual(run("input", "2"), checkpointInput(stages, 2));
  const dir = mkdtempSync(join(tmpdir(), "atheon-evaluation-test-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const fixture = join(dir, "choices.json");
  writeFileSync(fixture, "[0, 1, 0]");
  assert.deepEqual(run("score", fixture), { correct: 3, total: 3 });

  writeFileSync(fixture, "[0, 2, 0]");
  const failed = spawnSync(process.execPath, [cli, "score", fixture], {
    encoding: "utf8",
  });
  assert.equal(failed.status, 1);
  assert.equal(failed.stdout, "");
  assert.match(failed.stderr, /checkpoint 2 is out of range/);
});
