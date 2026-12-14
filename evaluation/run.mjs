import { readFile } from "node:fs/promises";
import process from "node:process";
import { checkpointInput, score } from "./score.mjs";

const readJson = async (file) => JSON.parse(await readFile(file, "utf8"));

try {
  const stages = await readJson(new URL("./case.json", import.meta.url));
  const [command, argument, ...extra] = process.argv.slice(2);
  let result;

  if (command === undefined) {
    const runs = await readJson(new URL("./comparison.json", import.meta.url));
    result = runs.map(({ name, choices }) => ({
      name,
      ...score(stages, choices),
    }));
  } else if (
    command === "input" &&
    /^[1-9]\d*$/.test(argument ?? "") &&
    extra.length === 0
  ) {
    result = checkpointInput(stages, Number(argument));
  } else if (command === "score" && argument && extra.length === 0) {
    result = score(stages, await readJson(argument));
  } else {
    throw new Error(
      "Usage: node evaluation/run.mjs [input STEP | score CHOICES.json]",
    );
  }

  console.log(JSON.stringify(result, null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
