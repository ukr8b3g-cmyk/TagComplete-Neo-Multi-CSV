
"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const source = fs.readFileSync(path.join(__dirname, "../javascript/tagAutocomplete.js"), "utf8");
const start = source.indexOf("function bindTacApplySettingsButtons()");
const end = source.indexOf("// One-time setup", start);
const code = source.slice(start, end);
let callback, currentArea, currentButton, syncs = 0;
function createButton() {return {dataset:{}, callbacks:[], addEventListener(name, cb){assert.equal(name,"click");this.callbacks.push(cb);}};}
function createArea() {return {bound:0};}
currentArea = createArea();
currentButton = createButton();
const ctx = vm.createContext({
    TAC_CFG: null, tacLoading:false,
    getTextAreas: () => currentArea ? [currentArea] : [],
    addAutocompleteToArea: area => {area.bound = 1;},
    gradioApp: () => ({querySelector: () => currentButton}),
    onElementMounted: () => {},
    onAfterUiUpdate: cb => {callback = cb;},
    setTimeout: cb => cb(),
    syncOptions: async () => { syncs++; },
});
vm.runInContext(code,ctx);
assert.equal(typeof callback,"function");
callback(); assert.equal(currentArea.bound,0);
ctx.TAC_CFG = {};
callback(); callback();
assert.equal(currentArea.bound,1);
assert.equal(currentButton.callbacks.length,1);
currentButton.callbacks[0](); assert.equal(syncs,1);
currentArea = null; currentButton = null; callback();
currentArea = createArea(); currentButton = createButton(); callback();
assert.equal(currentArea.bound,1); assert.equal(currentButton.callbacks.length,1);
assert.ok(source.includes("if (!tacLazyUi && TAC_CFG && !gradioApp().querySelector('.autocompleteParent'))"));
const legacy=vm.createContext({});
vm.runInContext(code,legacy);
assert.equal(vm.runInContext("tacLazyUi",legacy),false);
console.log("lazy UI remount: initial/legacy, remount, no duplicate settings handlers passed");
