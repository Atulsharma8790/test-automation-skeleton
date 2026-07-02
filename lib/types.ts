export interface SkeletonInput {
  projectName: string
  appDescription: string
  testTool: string          // Playwright | Cypress | Selenium | WebdriverIO | Robot Framework
  language: string          // TypeScript | JavaScript | Python | Java | C#
  framework: string         // e.g. Next.js, Spring Boot, Django, .NET
  ciTool: string            // GitHub Actions | GitLab CI | Jenkins | CircleCI | Azure DevOps
  features: string[]        // e.g. API testing, Visual testing, Accessibility, Mobile
  additionalContext: string
}

export interface SkeletonFile {
  path: string              // relative path e.g. tests/login.spec.ts
  content: string           // full file content
  description: string       // one-line purpose
  category: 'config' | 'test' | 'helper' | 'fixture' | 'ci' | 'docs'
}

export interface FolderNode {
  name: string
  type: 'file' | 'folder'
  children?: FolderNode[]
  description?: string
}

export interface SkeletonOutput {
  overview: string                  // 3-4 sentence summary
  folderTree: FolderNode[]          // visual tree
  files: SkeletonFile[]             // all generated files with content
  setupCommands: string[]           // npm install / pip install etc
  runCommands: Record<string, string> // { "Run all tests": "npx playwright test", ... }
  bestPractices: string[]           // 4-6 bullet points
  nextSteps: string[]               // what to do after scaffolding
}
