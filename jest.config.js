module.exports = {
  testEnvironment: 'jsdom',
  roots: ['<rootDir>/app/javascript'],
  moduleNameMapper: {
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
    '^@/(.*)$': '<rootDir>/app/javascript/$1',
  },
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testMatch: ['**/__tests__/**/*.test.[jt]s?(x)'],
  transform: {
    '^.+\\.(js|jsx|ts|tsx)$': ['babel-jest', { presets: ['@babel/preset-env', '@babel/preset-react'] }],
  },
  coverageDirectory: 'coverage',
  collectCoverageFrom: [
    'app/javascript/**/*.{js,jsx}',
    '!app/javascript/**/*.test.{js,jsx}',
    '!app/javascript/packs/**/*',
    '!**/node_modules/**',
  ],
}; 