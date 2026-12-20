const test = require("node:test");
const assert = require("node:assert/strict");
const origins = require("../src/origins");
test("Vite default",()=>assert.deepEqual(origins({}),["http://localhost:5173"]));
test("production without origins",()=>assert.deepEqual(origins({NODE_ENV:"production"}),[]));
test("multiple origins",()=>assert.deepEqual(origins({CORS_ORIGINS:"https://example.org, http://localhost:5173"}),["https://example.org","http://localhost:5173"]));
for(const value of ["*","https://example.org/path","http://example.org"])
  test("reject "+value,()=>assert.throws(()=>origins({CORS_ORIGINS:value})));
