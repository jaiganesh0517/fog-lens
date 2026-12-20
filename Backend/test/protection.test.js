const test = require("node:test");
const assert = require("node:assert/strict");
const { rateLimit } = require("../src/middlewares/rateLimit");
const handle = require("../src/middlewares/error.middleware");
const sanitize = require("../src/utils/publicShelter");
const response = () => ({
  headers: {}, set(k,v) { this.headers[k]=v; }, status(n) { this.code=n; return this; },
  json(body) { this.body=body; },
});
for (const [name,max,seconds] of [["login",10,900],["register",5,3600],
  ["weather",60,60],["route",20,60],["fog",20,60],["shelter",60,60]]) {
  test(name+" allows limit then returns 429", async () => {
    let count=0, args;
    const limit=rateLimit(name,async()=>({eval:(_,n,key,ttl)=>{
      args=[n,key,ttl]; return [++count,8];
    }}));
    for(let i=1;i<=max+1;i++) {
      const res=response();
      await limit({ip:"local",user:{userId:"abc"}},res,()=>res.status(200));
      assert.equal(res.code,i<=max ? 200 : 429);
      if(i>max) assert.equal(res.headers["Retry-After"],"8");
    }
    assert.deepEqual(args,[1,"foglens:limit:v1:"+name+":"+(seconds>60?"local":"abc"),seconds]);
  });
}
test("limiter fails closed",async()=>{
  const res=response();
  await rateLimit("login",async()=>{throw Error();})({ip:"local"},res,assert.fail);
  assert.equal(res.code,503);
});
test("shelter fields are allowlisted",()=>{
  assert.deepEqual(sanitize({name:"test",PK:"a",SK:"b",testRecord:true,geo4:"hash",internal:1}),{name:"test"});
});
for(const [err,code] of [[{name:"TimeoutError"},504],[{type:"entity.parse.failed"},400],
  [{type:"entity.too.large"},413]]) test("safe error "+code,()=>{
    const res=response();
    handle({...err,message:"private"}, {}, res, assert.fail);
    assert.equal(res.code,code);
    assert.ok(!res.body.message.includes("private"));
  });
