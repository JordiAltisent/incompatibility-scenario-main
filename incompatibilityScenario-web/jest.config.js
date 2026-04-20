module.exports = {
  // Use Angular's Jest preset for TS + template compilation.
  preset: 'jest-preset-angular',
  // Run setup to configure Angular testing utilities.
  setupFilesAfterEnv: ['<rootDir>/setup-jest.ts'],
  // Skip compiled output and dependencies.
  testPathIgnorePatterns: ['/node_modules/', '/dist/'],
  // Where Jest writes coverage reports.
  coverageDirectory: 'coverage',
  
  transformIgnorePatterns: [
    // Allow transpiling modern Angular/EUI/Translate packages.
    'node_modules/(?!(@angular|@eui|@ngx-translate|lodash-es)/)'
  ],
  
  transform: {
    // Delegate TS/HTML transforms to jest-preset-angular.
    '^.+\\.(ts|mjs|js|html)$': [
      'jest-preset-angular',
      {
        // Align test compilation with the Angular spec tsconfig.
        tsconfig: '<rootDir>/tsconfig.spec.json',
        stringifyContentPathRegex: '\\.(html|svg)$',
      },
    ],
  },
  
  moduleNameMapper: {
    // Keep path aliases in sync with tsconfig paths.
    '^src/(.*)$': '<rootDir>/src/$1',
    '^@shared/(.*)$': '<rootDir>/src/app/shared/$1',
  },
  
  // Supported extensions for module resolution in tests.
  moduleFileExtensions: ['ts', 'html', 'js', 'json', 'mjs'],
};
