require("dotenv").config();
const db = require("../src/config/dynamodb");
const {ScanCommand,UpdateCommand} = require("@aws-sdk/lib-dynamodb");
const {geo4} = require("../src/utils/shelterGeo");
const TableName = process.env.SHELTERS_TABLE;
const apply = process.argv[2] === "--apply";
async function run() {
  if (!TableName || !process.env.AWS_REGION) throw Error("Set SHELTERS_TABLE and AWS_REGION");
  let cursor, scanned=0, pending=0, invalid=0, updated=0;
  do {
    const page = await db.send(new ScanCommand({ TableName, ExclusiveStartKey:cursor,
      ConsistentRead:true, ProjectionExpression:"PK, SK, latitude, longitude, geo4" }));
    for (const row of page.Items || []) {
      scanned++;
      const {PK,SK,latitude,longitude} = row;
      let hash;
      try { hash=geo4(latitude,longitude); } catch { invalid++; continue; }
      if (row.geo4===hash) continue;
      pending++;
      if (apply) {
        await db.send(new UpdateCommand({TableName,Key:{PK,SK},
          UpdateExpression:"SET geo4 = :hash",
          ConditionExpression:"latitude = :lat AND longitude = :lon",
          ExpressionAttributeValues:{":lat":latitude,":lon":longitude,":hash":hash}}));
        updated++;
      }
    }
    cursor=page.LastEvaluatedKey;
  } while(cursor);
  console.log({TableName,region:process.env.AWS_REGION,apply,scanned,pending,invalid,updated});
  if(invalid) process.exitCode=1;
}
run().catch(e=>{console.error(e.message);process.exitCode=1;});
