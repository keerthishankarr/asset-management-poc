const singleSpaAngularWebpack = require('single-spa-angular/lib/webpack').default;
const ModuleFederationPlugin = require('@module-federation/webpack');

module.exports = (config, options) => {
  const singleSpaWebpackConfig = singleSpaAngularWebpack(config, options);

  singleSpaWebpackConfig.plugins.push(
    new ModuleFederationPlugin({
      name: 'assetManagement',
      filename: 'remoteEntry.js',
      exposes: {
        './Module': './src/app/app.module.ts',
      },
      shared: {
        '@angular/core': { singleton: true, strictVersion: true },
        '@angular/common': { singleton: true, strictVersion: true },
        '@angular/common/http': { singleton: true, strictVersion: true },
        '@angular/router': { singleton: true, strictVersion: true },
        '@angular/forms': { singleton: true, strictVersion: true },
        'rxjs': { singleton: true, strictVersion: true },
        'ng-zorro-antd': { singleton: true, strictVersion: true },
        'single-spa': { singleton: true, strictVersion: true },
      },
    })
  );

  // Disable vendor chunks for micro frontend
  singleSpaWebpackConfig.optimization = {
    ...singleSpaWebpackConfig.optimization,
    splitChunks: false,
  };

  return singleSpaWebpackConfig;
};