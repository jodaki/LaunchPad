import { ChartPie } from '@strapi/icons';

import { PERMISSIONS } from './permissions';

const PLUGIN_ID = 'launchpad-insights';

export default {
  register(app) {
    app.customFields.register({
      name: 'formula-expression',
      pluginId: PLUGIN_ID,
      type: 'text',
      intlLabel: { id: 'launchpad-insights.formula.label', defaultMessage: 'Formula builder' },
      intlDescription: { id: 'launchpad-insights.formula.description', defaultMessage: 'Build arithmetic expressions' },
      components: {
        Input: () => import('./components/FormulaBuilder'),
      },
    });
    app.addMenuLink({
      to: `plugins/${PLUGIN_ID}`,
      icon: ChartPie,
      intlLabel: {
        id: `${PLUGIN_ID}.plugin.name`,
        defaultMessage: 'LaunchPad Insights',
      },
      Component: () => import('./pages/InsightsPage'),
      permissions: PERMISSIONS.read,
    });

    app.registerPlugin({
      id: PLUGIN_ID,
      name: 'LaunchPad Insights',
    });
  },
};
