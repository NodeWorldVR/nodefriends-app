import { expect, test } from "vitest";
import { mentionNames } from "../app/notifications/mentions";

test("reconnaît les pseudos NodeWorld, sans doublon ni adresse e-mail", () => {
  expect([...mentionNames("Salut @Alice, @bo_b ! @ALICE ; un@example.org ; @ab ; @abcdefghijklmnopqrstu")])
    .toEqual(["alice", "bo_b"]);
  expect([...mentionNames("(@alice). et @@bob ; débuté@charlie ; @carol.example ; @Karen")]).toEqual(["alice"]);
});
