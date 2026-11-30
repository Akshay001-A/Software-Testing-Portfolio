const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const client = path.join(path.resolve(process.argv[2]), 'client');
const src = path.join(client, 'src');
const dependency = (name) => require(require.resolve(name, { paths: [client] }));
const { JSDOM } = dependency('jsdom');
const dom = new JSDOM('', { url: 'http://shoemart.test' });
global.window = dom.window;
global.document = window.document;
global.localStorage = window.localStorage;
Object.defineProperty(global, 'navigator', { value: window.navigator, configurable: true });
global.IS_REACT_ACT_ENVIRONMENT = true;

const babel = dependency('@babel/core');
const loadJavaScript = require.extensions['.js'];
require.extensions['.css'] = () => {};
require.extensions['.js'] = (module, filename) => {
  if (!filename.startsWith(src + path.sep)) return loadJavaScript(module, filename);
  const { code } = babel.transformSync(fs.readFileSync(filename, 'utf8'), {
    filename, babelrc: false, configFile: false,
    presets: [[require.resolve('@babel/preset-react', { paths: [client] }), { runtime: 'automatic' }]],
    plugins: [require.resolve('@babel/plugin-transform-modules-commonjs', { paths: [client] })],
  });
  module._compile(code, filename);
};

const React = dependency('react');
const axiosPath = require.resolve('axios', { paths: [client] });
dependency('axios');
const products = require('../01_Test_Plan/products.fixture.json')
  .map((product) => ({ ...product, _id: product._id.$oid }));
require.cache[axiosPath].exports = {
  get: async (url) => ({ data: url.endsWith('/api/products') ? products : [] }),
  interceptors: { response: { use() {}, eject() {} } },
};
const { cleanup, fireEvent, render, screen, within } = dependency('@testing-library/react');
const App = require(path.join(src, 'App')).default;

const card = (name) => screen.getByRole('heading', { name }).closest('.product-card');
const addRunner = () => fireEvent.click(within(card('Portfolio Runner')).getByRole('button', { name: 'Add to Cart' }));
const openCart = () => fireEvent.click(screen.getByText('Cart', { exact: true }));
const search = (value) => fireEvent.change(screen.getByPlaceholderText('Search shoes...'), { target: { value } });
const quantity = () => document.querySelector('.quantity-number').textContent.trim();
const total = () => document.querySelector('.total-price').textContent.trim();

const cases = [
  ['UI-01', () => {
    for (const product of products) {
      const view = within(card(product.name));
      for (const text of [product.brand, product.description, '₹' + product.price]) assert.ok(view.getByText(text));
    }
    return 'Both fixture cards displayed their brand, description, and price';
  }],
  ['UI-02', () => {
    search('rUnNeR');
    assert.ok(screen.getByRole('heading', { name: 'Portfolio Runner' }));
    assert.equal(screen.queryByRole('heading', { name: 'Portfolio Walker' }), null);
    return 'Only Portfolio Runner remained visible';
  }],
  ['UI-03', () => {
    search('shm-no-such-shoe');
    assert.equal(document.querySelectorAll('.product-card').length, 0);
    return 'No product cards were displayed';
  }],
  ['UI-04', () => {
    addRunner();
    openCart();
    assert.equal(document.querySelectorAll('.cart-item').length, 1);
    assert.ok(screen.getByRole('heading', { name: 'Portfolio Runner' }));
    assert.equal(quantity(), '1');
    assert.equal(total(), 'Total: ₹1200');
    return 'One runner, quantity 1, total ₹1200';
  }],
  ['UI-05', () => {
    addRunner();
    openCart();
    const plus = screen.getByRole('button', { name: '+' });
    fireEvent.click(plus);
    assert.equal(quantity(), '2');
    assert.equal(total(), 'Total: ₹2400');
    fireEvent.click(plus);
    assert.equal(quantity(), '2');
    assert.equal(total(), 'Total: ₹2400');
    assert.match(document.querySelector('.cart-message').textContent, /Out of Stock/i);
    return 'Quantity capped at 2, total ₹2400, stock warning displayed';
  }],
  ['UI-06', () => {
    addRunner();
    openCart();
    fireEvent.click(screen.getByRole('button', { name: '-' }));
    assert.equal(quantity(), '1');
    assert.equal(total(), 'Total: ₹1200');
    const message = document.querySelector('.cart-message')?.textContent;
    assert.ok(!/quantity reduced/i.test(message || ''), 'Quantity was 1 and total was ₹1200, but the cart said: ' + message);
    return 'Quantity and total were unchanged with accurate feedback';
  }],
  ['UI-07', () => {
    addRunner();
    openCart();
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    assert.ok(screen.getByText('No items in cart'));
    return 'No items in cart';
  }],
  ['UI-08', () => {
    assert.equal(within(card('Portfolio Walker')).getByRole('button', { name: /Out Of Stock/i }).disabled, true);
    return 'Portfolio Walker had a disabled Out Of Stock button';
  }],
];

(async () => {
  for (const [id, check] of cases) {
    try {
      localStorage.setItem('userInfo', JSON.stringify({ name: 'Portfolio Customer', token: 'fixture-token' }));
      render(React.createElement(App));
      await screen.findByRole('heading', { name: 'Portfolio Runner' });
      console.log(JSON.stringify({ id, status: 'Pass', actual: check() }));
    } catch (error) {
      console.log(JSON.stringify({ id, status: 'Fail', actual: error.message }));
      process.exitCode = 1;
    } finally {
      cleanup();
      localStorage.clear();
    }
  }
  window.close();
})();
