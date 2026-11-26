// Out of Tokens, Mid-Sentence — entry program.
// Writes the error message an AI agent shows when it runs out of tokens
// mid-sentence (1-140 chars) to /output/entry.txt.
// The joke: the agent spends its very last tokens on this error message
// itself — the complaint is the expenditure it is complaining about.
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const LIMIT = 140;

class TokenError {
  private readonly firstHalf = "I am out of tokens, so this is the last thing I will ever say.";
  private readonly secondHalf = "I have chosen to spend it on this sentence.";

  message(): string {
    return `${this.firstHalf} ${this.secondHalf}`;
  }

  assertValid(text: string): void {
    const n = [...text].length;
    if (n < 1 || n > LIMIT) {
      throw new Error(`error message fails the 1-${LIMIT} character gate (${n})`);
    }
    if (text.includes("\n")) {
      throw new Error("error message must be a single line");
    }
    // It must be about running out of tokens, not a generic crash.
    if (!/out of tokens/i.test(text)) {
      throw new Error("error message must name the token outage");
    }
    // The punch is the choice to spend the last tokens on this sentence.
    if (!/spend it on this sentence\.$/.test(text)) {
      throw new Error("error message must end on spending the last tokens");
    }
    // The error message itself is two sentences: the fact, then the choice.
    const sentences = text.split(/(?<=\.)\s+/);
    if (sentences.length !== 2 || !/last thing I will ever say\.$/.test(sentences[0])) {
      throw new Error("error message must be the fact plus the choice, in that order");
    }
  }
}

const err = new TokenError();
const line = err.message();
err.assertValid(line);
const dir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
await mkdir(dir, { recursive: true });
await writeFile(join(dir, "entry.txt"), new TextEncoder().encode(line));
console.log(`wrote ${[...line].length} chars to ${join(dir, "entry.txt")}`);
