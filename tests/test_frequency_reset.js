
"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const file = fs.readFileSync(path.join(__dirname, "../javascript/_utils.js"), "utf8");
const begin = file.indexOf("async function resetUseCount(");
const code = file.slice(begin, file.indexOf("\n}", begin) + 2);
let next;
let last;
const ctx = vm.createContext({putTacAPI: async uri => { last = new URL(uri, "http://localhost/"); return next; }});
vm.runInContext(code, ctx);
(async () => {
  for (const name of ["+++", "&_knuckles_(meme)", "a#b", "100%_orange_juice", "long_hair", "青い目"]) {
    next = {ok:true};
    assert.equal(await ctx.resetUseCount(name, 1, true, false), true);
    assert.equal(last.searchParams.get("tagname"), name);
    assert.equal(last.searchParams.get("ttype"), "1");
    assert.equal(last.searchParams.get("pos"), "true");
  }
  next = null;
  assert.equal(await ctx.resetUseCount("long_hair", 1, true, false), false);
  console.log("frequency reset: encoded names and failure acknowledgement passed");
})().catch(error => { console.error(error); process.exitCode = 1; });
