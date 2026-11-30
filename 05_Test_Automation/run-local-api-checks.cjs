const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(process.argv[2]);
const fixture = require('../01_Test_Plan/products.fixture.json');
const collection = require('../05_Test_Automation/ShoeMart.postman_collection.json');
const tempRoot = fs.realpathSync(os.tmpdir());
const temporary = fs.mkdtempSync(path.join(tempRoot, 'shoemart-portfolio-'));
const children = [];

function start(command, args, env = {}) {
  const processChild = spawn(command, args, {
    cwd: temporary, env: { ...process.env, ...env }, windowsHide: true,
  });
  children.push(processChild);
  processChild.on('error', (error) => console.error(error.message));
  processChild.stderr.pipe(process.stderr);
  return processChild;
}

function port() {
  return new Promise((resolve, reject) => {
    const server = net.createServer().on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const number = server.address().port;
      server.close(() => resolve(number));
    });
  });
}

async function apiReady(url) {
  for (let attempt = 0; attempt < 80; attempt++) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error('The Express API did not start');
}

async function run() {
  const mongoPort = await port();
  const apiPort = await port();
  const db = path.join(temporary, 'db');
  const mongoUri = 'mongodb://127.0.0.1:' + mongoPort + '/shoemart_portfolio';
  fs.mkdirSync(db);
  start(process.env.SHOEMART_MONGOD || 'mongod', [
    '--dbpath', db, '--bind_ip', '127.0.0.1', '--port', String(mongoPort),
    '--logpath', path.join(temporary, 'mongod.log'),
  ]);

  const mongoose = require(path.join(root, 'server/node_modules/mongoose'));
  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 12000 });
  try {
    const Product = require(path.join(root, 'server/models/Product'));
    await Product.create(fixture.map((product) => ({ ...product, _id: product._id.$oid })));
  } finally {
    await mongoose.disconnect();
  }

  const baseUrl = 'http://127.0.0.1:' + apiPort;
  const backend = start(process.execPath, [path.join(root, 'server/server.js')], {
    MONGO_URI: mongoUri, PORT: String(apiPort), JWT_SECRET: 'portfolio-test-only',
  });
  backend.stdout.pipe(process.stdout);
  await apiReady(baseUrl);

  const vars = Object.fromEntries(collection.variable.map(({ key, value }) => [key, value]));
  vars.baseUrl = baseUrl;
  const expected = [
    (body) => assert.deepEqual(body.map((p) => p._id).sort(), [vars.runnerId, vars.walkerId].sort()),
    (body) => assert.deepEqual([body._id, body.name, body.price, body.countInStock], [vars.runnerId, 'Portfolio Runner', 1200, 2]),
    (body) => assert.deepEqual(body.map((p) => p._id), [vars.runnerId]),
    (body) => assert.deepEqual(body, []),
    (body) => assert.equal(body.message, 'Product not found'),
  ];
  for (const [index, item] of collection.item.entries()) {
    const url = item.request.url.replace(/{{(\w+)}}/g, (_, key) => vars[key]);
    const response = await fetch(url);
    const body = await response.json();
    try {
      assert.equal(response.status, index === 4 ? 404 : 200);
      expected[index](body);
      console.log(JSON.stringify({ id: item.name.split(' ')[0], status: 'Pass', http: response.status,
        actual: Array.isArray(body) ? body.map(({ name }) => name) : body.message || {
          id: body._id, name: body.name, price: body.price, stock: body.countInStock,
        },
      }));
    } catch (error) {
      console.log(JSON.stringify({ id: item.name.split(' ')[0], status: 'Fail', http: response.status, actual: error.message }));
      process.exitCode = 1;
    }
  }
}

run().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(async () => {
  await Promise.all(children.map((child) => {
    if (child.exitCode !== null || !child.pid) return;
    return new Promise((resolve) => {
      child.once('exit', resolve);
      child.kill();
    });
  }));
  try {
    const resolved = fs.realpathSync(temporary);
    if (path.dirname(resolved) !== tempRoot || !path.basename(resolved).startsWith('shoemart-portfolio-')) {
      throw new Error('Temporary directory did not match the expected location');
    }
    fs.rmSync(resolved, { recursive: true, force: true, maxRetries: 3 });
  }
  catch (error) { console.error('Temporary test directory: ' + temporary, error.message); }
});
