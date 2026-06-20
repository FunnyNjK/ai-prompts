// Jest config for Expo + React Native Testing Library.
// `jest-expo` sets up the RN environment, mocks native modules, and (via
// transformIgnorePatterns) transpiles the RN/Expo ESM packages that ship untranspiled.
module.exports = {
  preset: 'jest-expo',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg|@testing-library/react-native))',
  ],
};
