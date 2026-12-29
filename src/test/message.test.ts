import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { normalizeCommitMessage } from "../message";

const SUBJECT = "feat(hotel-management): redesign the rooms board around room state";
const PARAGRAPH =
  "The rooms board now gives each room one state word and a coloured sign, so a room reads at a glance on a phone too.";
const WRAPPED =
  "The rooms board now gives each room one state word and a coloured sign,\nso a room reads at a glance on a phone too.";

describe("normalizeCommitMessage, concise", () => {
  test("keeps the subject and the description, wrapped at 72 columns", () => {
    assert.equal(normalizeCommitMessage(`${SUBJECT}\n\n${PARAGRAPH}`, "concise"), `${SUBJECT}\n\n${WRAPPED}`);
  });

  test("puts a blank line before the description when the model left it out", () => {
    assert.equal(normalizeCommitMessage(`${SUBJECT}\n${PARAGRAPH}`, "concise"), `${SUBJECT}\n\n${WRAPPED}`);
  });

  test("drops bullets, further paragraphs and footers", () => {
    const raw = `${SUBJECT}\n\n${PARAGRAPH}\n- one\n- two\n\nAnother paragraph.\n\nRefs: ACC-1`;
    assert.equal(normalizeCommitMessage(raw, "concise"), `${SUBJECT}\n\n${WRAPPED}`);
  });

  test("does not use a footer as the description", () => {
    assert.equal(normalizeCommitMessage(`${SUBJECT}\n\nRefs: ACC-1`, "concise"), SUBJECT);
  });

  test("keeps a lone subject", () => {
    assert.equal(normalizeCommitMessage(`${SUBJECT}.`, "concise"), SUBJECT);
  });
});

test("detailed keeps bullets and footers", () => {
  const message = `${SUBJECT}\n\n${WRAPPED}\n\n- one\n- two\n\nRefs: ACC-1`;
  assert.equal(normalizeCommitMessage(message, "detailed"), message);
});
