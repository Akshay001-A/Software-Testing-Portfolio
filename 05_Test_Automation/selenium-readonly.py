import json
import os
import sys
from pathlib import Path
from urllib.request import urlopen

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.edge.options import Options
from selenium.webdriver.edge.service import Service
from selenium.webdriver.support.ui import WebDriverWait


base_url = sys.argv[1]
with urlopen(base_url + "/api/products", timeout=10) as response:
    products = json.load(response)

options = Options()
options.add_argument("--headless=new")
options.add_argument("--window-size=1280,900")
options.add_argument("--disable-background-networking")
options.add_argument("--no-first-run")
driver_path = os.environ.get("SHOEMART_EDGE_DRIVER")
service = Service(executable_path=driver_path) if driver_path else Service()
driver = webdriver.Edge(options=options, service=service)
wait = WebDriverWait(driver, 15)

def capture(filename):
    directory = os.environ.get("SHOEMART_SCREENSHOTS")
    if directory:
        path = Path(directory) / filename
        path.parent.mkdir(parents=True, exist_ok=True)
        if not driver.save_screenshot(str(path)):
            raise OSError(f"Could not save {path.name}")


def cards():
    return driver.find_elements(By.CSS_SELECTOR, ".product-card")


def names():
    return [card.find_element(By.CSS_SELECTOR, "h2").text for card in cards()]


def product_card(name):
    return next(card for card in cards() if card.find_element(By.CSS_SELECTOR, "h2").text == name)


def catalog_home():
    driver.get(base_url)
    wait.until(lambda _: len(cards()) == len(products))


def catalog_case():
    actual = sorted(names())
    assert actual == sorted(product["name"] for product in products), "Catalog names did not match MongoDB."
    first = products[0]
    assert first["brand"] in product_card(first["name"]).text, "The first product brand did not match."
    return f"Rendered {len(actual)} catalog cards matching the original MongoDB snapshot."


def search_case():
    query = products[0]["name"].swapcase()
    expected = sorted(
        product["name"] for product in products
        if any(query.lower() in product[field].lower() for field in ("name", "brand", "category"))
    )
    field = driver.find_element(By.CSS_SELECTOR, ".navbar-search")
    field.send_keys(query)
    wait.until(lambda _: sorted(names()) == expected)
    field.send_keys(Keys.CONTROL, "a", Keys.NULL, Keys.BACKSPACE)
    wait.until(lambda _: len(cards()) == len(products))
    return "Mixed-case search returned the matching products. Clearing it restored the catalog."


def add_and_open_cart():
    product = next((item for item in products if item["countInStock"] > 0), None)
    if product is None:
        return None
    product_card(product["name"]).find_element(By.CSS_SELECTOR, ".add-cart-btn").click()
    driver.find_element(By.XPATH, "//button[normalize-space()='Cart']").click()
    wait.until(lambda _: driver.find_element(By.CSS_SELECTOR, ".cart-item h2").text.strip())
    return product


def cart_case():
    product = add_and_open_cart()
    if product is None:
        return None
    rows = driver.find_elements(By.CSS_SELECTOR, ".cart-item")
    assert len(rows) == 1 and rows[0].find_element(By.CSS_SELECTOR, "h2").text == product["name"], (
        "The cart did not show exactly the selected product."
    )
    assert driver.find_element(By.CSS_SELECTOR, ".quantity-number").text == "1", "Expected quantity 1."
    price = format(product["price"], "g") if isinstance(product["price"], float) else str(product["price"])
    assert driver.find_element(By.CSS_SELECTOR, ".total-price").text == f"Total: ₹{price}", "Wrong cart total."
    capture("SEL-03-original-catalog-cart.png")
    return "The selected shoe appeared once at quantity 1 and its catalog price."


def remove_case():
    if add_and_open_cart() is None:
        return None
    driver.find_element(By.CSS_SELECTOR, ".remove-btn").click()
    wait.until(lambda _: driver.find_element(By.CSS_SELECTOR, ".empty-cart").text == "No items in cart")
    return "Removing the sole product restored the empty cart."


def minimum_quantity_case():
    if add_and_open_cart() is None:
        return None
    initial_total = driver.find_element(By.CSS_SELECTOR, ".total-price").text
    wait.until(lambda _: not driver.find_elements(By.CSS_SELECTOR, ".top-message"))
    driver.find_element(By.XPATH, "//div[contains(@class,'quantity-controls')]//button[normalize-space()='-']").click()
    assert driver.find_element(By.CSS_SELECTOR, ".quantity-number").text == "1", "Expected quantity to stay at 1."
    assert driver.find_element(By.CSS_SELECTOR, ".total-price").text == initial_total, "Cart total changed."
    messages = driver.find_elements(By.CSS_SELECTOR, ".cart-message")
    if messages:
        wait.until(lambda _: messages[0].text.strip())
    capture("SEL-05-original-catalog-minimum-quantity.png")
    assert not any("Quantity Reduced" in message.text for message in messages), (
        "The cart reported Quantity Reduced while the quantity stayed at 1 and the total was unchanged."
    )
    return "Quantity and total stayed the same without misleading feedback."


failed = False
try:
    driver.execute_cdp_cmd("Network.enable", {})
    driver.execute_cdp_cmd("Network.setBlockedURLs", {"urls": ["https://*"]})
    driver.execute_cdp_cmd("Page.addScriptToEvaluateOnNewDocument", {
        "source": (
            "if (location.origin === " + json.dumps(base_url) + ") "
            "localStorage.setItem('userInfo', JSON.stringify({name:'Selenium Customer',isAdmin:false}));"
        )
    })
    for case_id, check in [
        ("SEL-01", catalog_case),
        ("SEL-02", search_case),
        ("SEL-03", cart_case),
        ("SEL-04", remove_case),
        ("SEL-05", minimum_quantity_case),
    ]:
        try:
            catalog_home()
            actual = check()
            result = {"status": "Pass", "actual": actual} if actual else {
                "status": "Skipped", "actual": "The original catalog had no in-stock products."
            }
        except Exception as error:
            failed = True
            result = {"status": "Fail", "actual": str(error).split("\n", 1)[0] or type(error).__name__}
        print(json.dumps({"id": case_id, **result}, ensure_ascii=False), flush=True)
finally:
    driver.quit()

sys.exit(int(failed))
