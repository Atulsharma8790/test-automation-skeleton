export const PORTFOLIO_URL = process.env.NEXT_PUBLIC_PORTFOLIO_URL ?? 'https://atulsharma.vercel.app'

export const TEST_TOOLS = ['Playwright', 'Cypress', 'Selenium', 'WebdriverIO', 'Robot Framework']

export const LANGUAGES: Record<string, string[]> = {
  Playwright:       ['TypeScript', 'JavaScript', 'Python', 'Java', 'C#'],
  Cypress:          ['TypeScript', 'JavaScript'],
  Selenium:         ['Python', 'Java', 'C#', 'JavaScript'],
  WebdriverIO:      ['TypeScript', 'JavaScript'],
  'Robot Framework': ['Python'],
}

export const CI_TOOLS = ['GitHub Actions', 'GitLab CI', 'Jenkins', 'CircleCI', 'Azure DevOps', 'Bitbucket Pipelines']

export const FEATURES = [
  'API Testing',
  'Visual Regression',
  'Accessibility (a11y)',
  'Performance Assertions',
  'Mobile / Responsive',
  'Data-Driven Tests',
  'Auth / Session Management',
  'Reporting (Allure / HTML)',
]

export const EXAMPLE_INPUT = {
  projectName: 'ShopStream E2E',
  appDescription: 'Next.js 14 e-commerce frontend with a Node.js/Express REST API backend and PostgreSQL. Authentication via JWT. Deployed on AWS via Docker.',
  testTool: 'Playwright',
  language: 'TypeScript',
  framework: 'Next.js',
  ciTool: 'GitHub Actions',
  features: ['API Testing', 'Auth / Session Management', 'Reporting (Allure / HTML)', 'Data-Driven Tests'],
  additionalContext: 'Multi-environment support (dev/staging/prod). Tests should be parallelised. Include fixtures for authenticated user state.',
}
