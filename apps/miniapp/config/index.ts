import { defineConfig } from '@tarojs/cli';

export default defineConfig(async (merge) => {
  const baseConfig: any = {
    projectName: 'miniapp',
    date: '2026-1-1',
    designWidth: 750,
    deviceRatio: { 640: 2.34 / 2, 750: 1, 828: 1.81 / 2 },
    sourceRoot: 'src',
    outputRoot: 'dist',
    plugins: [],
    defineConstants: {},
    copy: { patterns: [], options: {} },
    framework: 'react',
    compiler: 'webpack5',
    cache: { enable: false },
    mini: {
      postcss: {
        pxtransform: { enable: true, config: {} },
        cssModules: { enable: false },
      },
    },
    h5: {
      publicPath: '/',
      staticDirectory: 'static',
      postcss: {
        autoprefixer: { enable: true },
        cssModules: { enable: false },
      },
      devServer: {
        port: 10086,
        proxy: {
          '/api': { target: 'http://localhost:3000', changeOrigin: true },
        },
      },
    },
  };
  return merge({}, baseConfig);
});
