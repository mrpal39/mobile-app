const path = require('path');

const sqliteAndroidPath = path.resolve(
  __dirname,
  'node_modules',
  'react-native-sqlite-storage',
  'platforms',
  'android',
);

module.exports = {
  dependencies: {
    'react-native-sqlite-storage': {
      platforms: {
        ios: {
          podspecPath: path.resolve(
            __dirname,
            'node_modules',
            'react-native-sqlite-storage',
            'react-native-sqlite-storage.podspec',
          ),
        },
        android: {
          sourceDir: sqliteAndroidPath,
          packageImportPath: 'import org.pgsqlite.SQLitePluginPackage;',
          packageInstance: 'new SQLitePluginPackage()',
          cmakeListsPath: null,
        },
      },
    },
  },
};

