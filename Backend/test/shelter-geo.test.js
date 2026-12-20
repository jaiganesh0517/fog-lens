const test=require("node:test");
const assert=require("node:assert/strict");
const {geo4,cover,queryCells}=require("../src/utils/shelterGeo");
test("known geohash",()=>assert.equal(geo4(42.6,-5.6),"ezs4"));
test("shelter model writes hash",()=>assert.equal(require("../src/models/shelter.model").createShelter({latitude:0,longitude:0}).geo4,"s000"));
test("invalid latitude",()=>assert.throws(()=>geo4(91,0)));
test("cell boundaries",()=>assert.ok(cover(0,0,10).includes(geo4(-0.01,-0.01))));
test("date line",()=>assert.ok(cover(0,179.99,10).includes(geo4(0,-179.99))));
test("polar fallback",()=>assert.equal(cover(90,0,10),null));
test("Lucknow",()=>assert.ok(cover(26.8467,80.9462,10).includes(geo4(26.85,80.95))));
test("pagination and duplicate records",async()=>{
  const item={PK:"a",SK:"b"};
  const rows=await queryCells(["a"],async (_,cursor)=>cursor?
    {Items:[item,{...item,SK:"c"}]}:{Items:[item],LastEvaluatedKey:item});
  assert.equal(rows.length,2);
});
