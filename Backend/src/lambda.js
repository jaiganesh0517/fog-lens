// Read SecureStrings before loading the app, which initializes Redis on import.
let ready;
async function initialize() {
  const { SSMClient, GetParametersCommand } = require("@aws-sdk/client-ssm");
  const names = ["/foglens/demo/JWT_SECRET", "/foglens/demo/REDIS_URL"];
  const client = new SSMClient({maxAttempts: 2});
  const { Parameters } = await client.send(new GetParametersCommand({
    Names: names, WithDecryption: true
  }));
  for (const name of names) {
    const p = Parameters?.find(item => item.Name === name);
    if (!p?.Value || p.Type !== "SecureString") throw new Error("Missing FogLens SecureString");
    process.env[name.split("/").pop()] = p.Value;
  }
  if (!process.env.REDIS_URL.startsWith("rediss://")) throw new Error("TLS Redis required");
  return require("./handler").handler;
}
exports.handler = async (event, context) => {
  ready ??= initialize().catch(error => { ready = undefined; throw error; });
  return (await ready)(event, context);
};
