import { test } from "node:test";
import assert from "node:assert/strict";
import { cpf } from "../src/lib/cpf.js";

test("valida CPFs corretos e rejeita incorretos", () => {
  assert.equal(cpf.isValid("529.982.247-25"), true);
  assert.equal(cpf.isValid("11144477735"), true);
  assert.equal(cpf.isValid("111.111.111-11"), false);
  assert.equal(cpf.isValid("123"), false);
  assert.equal(cpf.isValid("529.982.247-26"), false);
});

test("formata o CPF enquanto digita", () => {
  assert.equal(cpf.format("52998224725"), "529.982.247-25");
  assert.equal(cpf.format("5299"), "529.9");
  assert.equal(cpf.format("529982"), "529.982");
});
