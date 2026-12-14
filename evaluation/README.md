# Clinical timeline evaluation

This synthetic MRI case tests whether a model can distinguish a new finding from an unknown change. An outside scan is requested on Day 01. The first report arrives on Day 04. The comparison becomes available on Day 08.

The evaluator awards one point per supported answer. The two sample runs contain hand-written choice indices. Run A scores 2/3 because it calls the finding new on Day 04. Run B scores 3/3. Both correctly summarize the comparison on Day 08.

## Run the example

Use Node.js 18 or later. The example has no package dependencies. Run the commands below from the repository root.

```sh
node evaluation/run.mjs
node evaluation/run.mjs input 1
node evaluation/run.mjs input 2
node evaluation/run.mjs input 3
node evaluation/run.mjs score choices.json
```

Give your model one checkpoint input per request. The exported JSON contains the question, the records available through that checkpoint and the current choices. Use a fresh model context for each input so subsequent checkpoints cannot affect earlier answers. Save the returned indices in order as a JSON array such as `[0, 1, 0]`. Run the scoring command on that file.

## Data dictionary

| Field | Meaning |
| --- | --- |
| `time` | Relative day when the record becomes available |
| `type` | Kind of clinical record |
| `evidence` | Synthetic text supplied at that checkpoint |
| `answers` | Ordered choices for the question |
| `correct` | Zero-based index of the supported answer |
| `reason` | Explanation for the answer key |

The full fixture in [case.json](case.json) includes all three checkpoints and the answer key. Use the `input` command to prepare requests for a model.
