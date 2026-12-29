// Opt-in capability probe only: npx playwright test -c playwright.native.config.js
import config from './playwright.config.js';

export default { ...config, testMatch: '**/native.probe.js' };
