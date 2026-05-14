module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    [
      'module:react-native-dotenv',
      {
        moduleName: '@env',
        path: '.env',
        allowUndefined: true,  // ✅ Optional but recommended
        safe: false,           // Set to true if you want to enforce `.env.example`
      },
    ],
    '@babel/plugin-transform-runtime',
  ],
};