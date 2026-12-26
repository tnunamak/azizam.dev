// Matches gateway/product_identity.json on gateway main; all site naming uses this constant.
export const PRODUCT_NAME = 'Azizam';
export const SITE_URL = 'https://azizam.dev';
export const DESCRIPTION =
  'Azizam is a private AI website you run at home. It puts the models you run, and any paid providers you choose, behind one OpenAI-compatible address, with an account for each person and a key for each app.';

// The public code. The clone command and every link to the code use this address.
export const CODE_URL = 'https://github.com/tnunamak/azizam';

export const NAV = [
  { key: 'docs', label: 'Docs', href: '/docs/' },
  { key: 'api', label: 'API', href: '/docs/api/' },
  { key: 'code', label: 'GitHub', href: CODE_URL },
] as const;
export const GET_STARTED = '/docs/start/install/';
