const serverlessExpress = require("@codegenie/serverless-express");
const app = require("./app");

const serverlessHandler = serverlessExpress({ app });

exports.handler = async (event, context) => {
  context.callbackWaitsForEmptyEventLoop = false;

  return serverlessHandler(event, context);
};
