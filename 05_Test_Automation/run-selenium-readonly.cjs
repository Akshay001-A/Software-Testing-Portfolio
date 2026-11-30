const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { spawn } = require('node:child_process');

if (!process.argv[2]) {
  console.error('Usage: node run-selenium-readonly.cjs <ShoeMart source folder>');
  process.exit(2);
}

const project = path.resolve(process.argv[2]);
const client = path.join(project, 'client');
const backend = path.join(project, 'server');
const frontend = (name) => require(require.resolve(name, { paths: [client] }));
const resolveFrontend = (name) => require.resolve(name, { paths: [client] });
const serverDependency = (name) => require(require.resolve(name, { paths: [backend] }));

async function readCatalog() {
  const uri = process.env.SHOEMART_READONLY_MONGO_URI
    || serverDependency('dotenv').parse(fs.readFileSync(path.join(backend, '.env'))).MONGO_URI;
  if (!uri) throw new Error('No ShoeMart MongoDB connection URI was configured.');
  const { MongoClient } = serverDependency('mongodb');
  const mongo = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 });
  try {
    const projection = { name: 1, brand: 1, category: 1, description: 1, price: 1, countInStock: 1 };
    const catalog = await mongo.db().collection('products').find({}, { projection }).toArray();
    return catalog.map((product) => ({ ...product, image: '/logo192.png' }));
  } catch (error) {
    throw new Error('Original catalog read failed (' + error.name + '). Check the configured URI and MongoDB access.');
  } finally {
    await mongo.close();
  }
}

async function buildClient(url) {
  const webpack = frontend('webpack');
  const { Volume, createFsFromVolume } = frontend('memfs');
  const src = path.join(client, 'src');
  const output = path.join(__dirname, 'selenium-assets');
  const compiler = webpack({
    mode: 'production',
    entry: path.join(src, 'index.js'),
    output: { path: output, filename: 'index.js', publicPath: '/' },
    optimization: { minimize: false },
    module: { rules: [
      { test: /\.js$/, include: src, use: {
        loader: resolveFrontend('babel-loader'),
        options: { babelrc: false, configFile: false,
          presets: [[resolveFrontend('@babel/preset-react'), { runtime: 'automatic' }]] },
      } },
      { test: /\.css$/, use: ['style-loader', 'css-loader'].map(resolveFrontend) },
      { test: /\.svg$/, type: 'asset/inline' },
    ] },
    plugins: [new webpack.DefinePlugin({ 'process.env.REACT_APP_API_URL': JSON.stringify(url) })],
  });
  const assets = createFsFromVolume(new Volume());
  compiler.outputFileSystem = assets;
  await new Promise((resolve, reject) => {
    compiler.run((error, stats) => {
      compiler.close((closeError) => {
        if (error || closeError) reject(error || closeError);
        else if (stats.hasErrors()) reject(new Error(stats.toString({ all: false, errors: true })));
        else resolve();
      });
    });
  });
  return (name) => assets.readFileSync(path.join(output, name));
}

const send = (res, type, body) => res.writeHead(200, { 'Content-Type': type }).end(body);

async function main() {
  const catalog = await readCatalog();
  if (!catalog.length) throw new Error('The original products collection is empty.');
  console.log('Read ' + catalog.length + ' products from the configured MongoDB collection.');
  let readAsset;
  const bridge = http.createServer((req, res) => {
    if (req.method !== 'GET') return res.writeHead(405).end();
    const route = new URL(req.url, 'http://127.0.0.1').pathname;
    if (route === '/api/products') return send(res, 'application/json', JSON.stringify(catalog));
    if (route === '/api/orders/myorders') return send(res, 'application/json', '[]');
    if (route === '/logo192.png') {
      return send(res, 'image/png', fs.readFileSync(path.join(client, 'public', 'logo192.png')));
    }
    if (route === '/') {
      return send(res, 'text/html; charset=utf-8', '<!doctype html><html lang="en"><meta charset="utf-8"><title>ShoeMart</title><div id="root"></div><script src="/index.js"></script></html>');
    }
    if (/^\/[\w.-]+\.js$/.test(route)) {
      try { return send(res, 'application/javascript', readAsset(route.slice(1))); }
      catch (error) { if (error.code !== 'ENOENT') console.error(error.message); }
    }
    return res.writeHead(404).end();
  });
  await new Promise((resolve, reject) => {
    bridge.once('error', reject).listen(0, '127.0.0.1', resolve);
  });
  try {
    const url = 'http://127.0.0.1:' + bridge.address().port;
    readAsset = await buildClient(url);
    process.exitCode = await new Promise((resolve, reject) => {
      const test = spawn(process.env.SHOEMART_PYTHON || 'python', [
        path.join(__dirname, 'selenium-readonly.py'), url,
      ], { stdio: 'inherit', windowsHide: true });
      test.once('error', reject);
      test.once('exit', (code) => resolve(code ?? 1));
    });
  } finally {
    bridge.close();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
