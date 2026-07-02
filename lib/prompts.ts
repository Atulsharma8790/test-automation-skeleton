import type { SkeletonInput } from './types'

export function buildPrompt(input: SkeletonInput): string {
  return `You are a Principal Test Automation Architect with 15+ years building enterprise-grade test frameworks at scale. You design clean, maintainable, production-ready scaffolds used by real QA teams.

Generate a complete test automation framework skeleton for the project described below. Return your response in TWO parts:

PART 1 — valid JSON only (no markdown fences around the JSON):
{
  "overview": "3-4 sentence summary of the framework design decisions and architecture",
  "folderTree": [
    {
      "name": "folder-or-file-name",
      "type": "folder",
      "description": "what this folder contains",
      "children": [
        { "name": "child.ts", "type": "file", "description": "purpose" }
      ]
    }
  ],
  "setupCommands": ["npm install", "npx playwright install"],
  "runCommands": {
    "Run all tests": "npx playwright test",
    "Run smoke tests": "npx playwright test --grep @smoke",
    "Open UI mode": "npx playwright test --ui",
    "Generate report": "npx allure generate allure-results --clean"
  },
  "bestPractices": [
    "Use page object model to encapsulate selectors",
    "..."
  ],
  "nextSteps": [
    "Add your base URL to .env.local",
    "..."
  ]
}

PART 2 — each generated file as a fenced code block preceded by a path comment:

// FILE: tests/example.spec.ts
\`\`\`typescript
<file content>
\`\`\`

// FILE: playwright.config.ts
\`\`\`typescript
<file content>
\`\`\`

...and so on for ALL files.

PROJECT DETAILS:
- Project name: ${input.projectName}
- App description: ${input.appDescription}
- Test tool: ${input.testTool}
- Language: ${input.language}
- App framework: ${input.framework}
- CI tool: ${input.ciTool}
- Extra features: ${input.features.length ? input.features.join(', ') : 'None'}
- Additional context: ${input.additionalContext || 'None'}

REQUIREMENTS:
- Generate 8-12 files covering the full skeleton: main config, at least 2 spec files (smoke + regression), page objects / helpers, fixtures or test data, CI pipeline config, README.md
- Every file must be complete and runnable — no placeholder comments like "add your code here"
- Use real patterns: Page Object Model, fixtures, environment config via dotenv/env file
- Config file must reference BASE_URL from env, set timeouts, reporters (include at minimum HTML reporter)
- CI pipeline must include install, test, and artifact upload steps
- If API Testing is in features, include at least one API test file
- If Reporting is in features, include Allure or HTML report config
- If Data-Driven Tests is in features, include a CSV or JSON fixture and a test that iterates it
- If Auth / Session Management is in features, include a stored auth state fixture
- README.md must explain project setup, running tests, and folder structure
- folderTree in JSON must accurately reflect all files you generate in PART 2`
}
