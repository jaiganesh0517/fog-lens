const alphabet = "0123456789bcdefghjkmnpqrstuvwxyz";
const x = lon => Math.floor((lon+180)*1024/360);
const y = lat => Math.min(1023,Math.floor((lat+90)*1024/180));
function cell(i,j) {
  let bits = 0;
  for (let b=9;b>=0;b--) bits = bits*4 + 2*((i>>b)&1) + ((j>>b)&1);
  return [15,10,5,0].map(b=>alphabet[(bits>>b)&31]).join("");
}
function geo4(lat,lon) {
  if (!Number.isFinite(lat)||Math.abs(lat)>90||!Number.isFinite(lon)||Math.abs(lon)>180)
    throw new RangeError("Invalid shelter coordinates");
  return cell(x(lon)%1024,y(lat));
}
function cover(lat,lon,radius) {
  geo4(lat,lon);
  if (!Number.isFinite(radius)||radius<0) throw new RangeError("Invalid radius");
  const rad = radius/6371;
  const dy = rad*180/Math.PI + 1e-9;
  if (Math.abs(lat)+dy>=90) return null;
  const dx = Math.asin(Math.sin(rad)/Math.cos(lat*Math.PI/180))*180/Math.PI + 1e-9;
  const cells = [];
  for(let i=x(lon-dx);i<=x(lon+dx);i++)
    for(let j=y(lat-dy);j<=y(lat+dy);j++) {
      if(cells.length>=16) return null;
      cells.push(cell((i+1024)%1024,j));
    }
  return cells;
}
async function queryCells(cells,read) {
  const items = new Map();
  for (const hash of cells) {
    let cursor;
    do {
      const page = await read(hash,cursor);
      for(const row of page.Items || []) items.set(JSON.stringify([row.PK,row.SK]),row);
      cursor = page.LastEvaluatedKey;
    } while(cursor);
  }
  return [...items.values()];
}
module.exports = {geo4,cover,queryCells};
