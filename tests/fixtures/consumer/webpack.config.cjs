const path = require('node:path');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const HtmlWebpackPlugin = require('html-webpack-plugin');

// Standard webpack React/CSS configuration with no euler-specific transpilation or resolver rules.
module.exports = {
  entry: './main.jsx',
  output: { path: path.resolve(__dirname, 'webpack-dist'), filename: '[name].[contenthash].js' },
  module: {
    rules: [
      { test: /\.jsx$/, exclude: /node_modules/, use: { loader: 'babel-loader', options: { presets: [['@babel/preset-react', { runtime: 'automatic' }]] } } },
      { test: /\.css$/, use: [MiniCssExtractPlugin.loader, 'css-loader'] },
    ],
  },
  plugins: [
    new MiniCssExtractPlugin({ filename: '[name].[contenthash].css' }),
    new HtmlWebpackPlugin({ templateContent: '<!doctype html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><title>euler-ui webpack Verification</title></head><body><div id="root"></div></body></html>' }),
  ],
  performance: { hints: false },
};
