import assert from "node:assert/strict"
import test from "node:test"
import { readBoundedBody, readBoundedJson, RequestBodyError } from "../lib/security/request-body"

test("valid JSON is parsed", async () => {
  assert.deepEqual(await readBoundedJson(new Request("http://localhost", { method: "POST", body: '{"ok":true}' })), { ok: true })
})

test("invalid JSON returns 400", async () => {
  await assert.rejects(readBoundedJson(new Request("http://localhost", { method: "POST", body: "{" })), (error) => error instanceof RequestBodyError && error.status === 400)
})

test("declared oversized body returns 413", async () => {
  await assert.rejects(readBoundedBody(new Request("http://localhost", { method: "POST", body: "abc", headers: { "content-length": "100" } }), 10), (error) => error instanceof RequestBodyError && error.status === 413)
})

test("actual body size is enforced without content-length", async () => {
  await assert.rejects(readBoundedBody(new Request("http://localhost", { method: "POST", body: "12345678901" }), 10), (error) => error instanceof RequestBodyError && error.status === 413)
})

test("body at exact limit is accepted", async () => {
  assert.equal((await readBoundedBody(new Request("http://localhost", { method: "POST", body: "12345" }), 5)).byteLength, 5)
})
