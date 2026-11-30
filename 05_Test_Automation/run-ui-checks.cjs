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
let readCatalog = () => products;
require.cache[axiosPath].exports = {
  get: async (url) => ({ data: url.endsWith('/api/products') ? readCatalog() : [] }),
  interceptors: { response: { use() {}, eject() {} } },
};
const { cleanup, fireEvent, render, screen, waitForElementToBeRemoved, within } = dependency('@testing-library/react');
const App = require(path.join(src, 'App')).default;

const card = (name) => screen.getByRole('heading', { name }).closest('.product-card');
const addProduct = (name) => fireEvent.click(within(card(name)).getByRole('button', { name: 'Add to Cart' }));
const addRunner = () => addProduct('Portfolio Runner');
const openCart = () => fireEvent.click(screen.getByText('Cart', { exact: true }));
const search = (value) => fireEvent.change(screen.getByPlaceholderText('Search shoes...'), { target: { value } });
const quantity = () => document.querySelector('.quantity-number').textContent.trim();
const total = () => document.querySelector('.total-price').textContent.trim();
const checkout = () => fireEvent.click(screen.getByRole('button', { name: 'Checkout' }));
const visibleNames = () => [...document.querySelectorAll('.product-card h2')].map((item) => item.textContent.trim()).sort();
const confirmation = /Confirm Your Order/;

const cases = [
  ['UI-01', () => {
    for (const product of products) {
      const view = within(card(product.name));
      for (const text of [product.brand, product.description, '₹' + product.price]) assert.ok(view.getByText(text));
    }
    return 'All three fixture cards displayed their brand, description, and price';
  }],
  ['UI-02', () => {
    search('rUnNeR');
    assert.deepEqual(visibleNames(), ['Portfolio Runner']);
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
  ['UI-09', () => {
    search('trail test');
    assert.deepEqual(visibleNames(), ['Portfolio Hiker']);
    return 'Brand search showed only Portfolio Hiker';
  }],
  ['UI-10', () => {
    search('casual');
    assert.deepEqual(visibleNames(), ['Portfolio Walker']);
    return 'Category search showed only Portfolio Walker';
  }],
  ['UI-11', () => {
    search('shm-no-such-shoe');
    assert.deepEqual(visibleNames(), []);
    search('');
    assert.deepEqual(visibleNames(), products.map(({ name }) => name).sort());
    return 'Clearing an unmatched search restored all three cards';
  }],
  ['UI-12', () => {
    addRunner();
    addRunner();
    openCart();
    assert.equal(quantity(), '2');
    fireEvent.click(screen.getByRole('button', { name: '-' }));
    assert.equal(quantity(), '1');
    assert.equal(total(), 'Total: ₹1200');
    return 'Minus reduced the quantity from 2 to 1 and the total to ₹1200';
  }],
  ['UI-13', () => {
    addRunner();
    addRunner();
    openCart();
    assert.equal(document.querySelectorAll('.cart-item').length, 1);
    assert.equal(quantity(), '2');
    assert.equal(total(), 'Total: ₹2400');
    return 'Two adds produced one cart row with quantity 2 and total ₹2400';
  }],
  ['UI-14', async () => {
    addRunner();
    addRunner();
    await waitForElementToBeRemoved(document.querySelector('.top-message'), { timeout: 4500 });
    addRunner();
    const feedback = document.querySelector('.top-message')?.textContent || '';
    openCart();
    assert.equal(quantity(), '2');
    assert.equal(total(), 'Total: ₹2400');
    assert.doesNotMatch(feedback, /added to cart/i,
      'The third add kept quantity at 2 and total at ₹2400, but the storefront said: ' + feedback);
    return 'The third add was blocked and feedback did not claim success';
  }],
  ['UI-15', () => {
    addRunner();
    addProduct('Portfolio Hiker');
    openCart();
    assert.equal(document.querySelectorAll('.cart-item').length, 2);
    assert.equal(total(), 'Total: ₹2700');
    const runner = screen.getByRole('heading', { name: 'Portfolio Runner' }).closest('.cart-item');
    fireEvent.click(within(runner).getByRole('button', { name: 'Remove' }));
    assert.equal(document.querySelectorAll('.cart-item').length, 1);
    assert.ok(screen.getByRole('heading', { name: 'Portfolio Hiker' }));
    assert.equal(total(), 'Total: ₹1500');
    return 'Two products totaled ₹2700; removing the runner left the hiker at ₹1500';
  }],
  ['UI-16', async () => {
    addRunner();
    openCart();
    checkout();
    const heading = await screen.findByRole('heading', { name: confirmation });
    const popup = within(heading.closest('.payment-popup'));
    assert.ok(popup.getByText('COD'));
    assert.ok(popup.getByText('Total: ₹1200'));
    fireEvent.click(popup.getByRole('button', { name: 'Cancel' }));
    assert.equal(screen.queryByRole('heading', { name: confirmation }), null);
    assert.equal(quantity(), '1');
    assert.equal(total(), 'Total: ₹1200');
    return 'COD confirmation showed ₹1200; Cancel closed it and preserved the cart';
  }],
  ['UI-17', async () => {
    addRunner();
    addRunner();
    openCart();
    readCatalog = () => products.map((product) =>
      product.name === 'Portfolio Runner' ? { ...product, countInStock: 1 } : product);
    checkout();
    assert.ok(await screen.findByText('Portfolio Runner Out Of Stock'));
    assert.equal(screen.queryByRole('heading', { name: confirmation }), null);
    assert.equal(quantity(), '2');
    return 'Latest stock dropped to 1; checkout showed a stock warning and kept confirmation closed';
  }],
  ['UI-18', async () => {
    addRunner();
    openCart();
    readCatalog = () => { throw new Error('Simulated catalog outage'); };
    checkout();
    assert.ok(await screen.findByText(/Stock Check Failed/));
    assert.equal(screen.queryByRole('heading', { name: confirmation }), null);
    assert.equal(quantity(), '1');
    return 'Checkout showed Stock Check Failed and preserved the cart';
  }],
];

(async () => {
  for (const [id, check] of cases) {
    try {
      localStorage.setItem('userInfo', JSON.stringify({ name: 'Portfolio Customer', token: 'fixture-token' }));
      render(React.createElement(App));
      await screen.findByRole('heading', { name: 'Portfolio Runner' });
      console.log(JSON.stringify({ id, status: 'Pass', actual: await check() }));
    } catch (error) {
      console.log(JSON.stringify({ id, status: 'Fail', actual: error.message }));
      process.exitCode = 1;
    } finally {
      cleanup();
      localStorage.clear();
      readCatalog = () => products;
    }
  }
  window.close();
})();
