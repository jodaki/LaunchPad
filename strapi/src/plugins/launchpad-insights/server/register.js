'use strict';

const { registerMcpTools } = require('./mcp');

// MCP tools must be registered before the MCP server starts. The docs
// recommend the register() phase:
// https://docs.strapi.io/cms/plugins-development/extend-mcp-server
const register = ({ strapi }) => {
  strapi.customFields.register({
    name: 'formula-expression',
    plugin: 'launchpad-insights',
    type: 'text',
  });
  registerMcpTools(strapi);
};

module.exports = { register };
