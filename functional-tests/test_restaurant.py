import os
import time

from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import Select, WebDriverWait

APP_URL = os.environ.get("APP_URL", "http://localhost:8080")
ADMIN_EMAIL = os.environ.get("ADMIN_EMAIL", "admin@dastarkhwan.local")
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "admin123")


def wait(driver, seconds=20):
    return WebDriverWait(driver, seconds)


def by_testid(name):
    return (By.CSS_SELECTOR, f'[data-testid="{name}"]')


def click(driver, name):
    wait(driver).until(EC.element_to_be_clickable(by_testid(name))).click()


def text_shows(driver, name, text):
    wait(driver).until(EC.text_to_be_present_in_element(by_testid(name), text))


def log_in(driver, email, password):
    driver.get(f"{APP_URL}/login")
    wait(driver).until(EC.presence_of_element_located((By.NAME, "email"))).send_keys(email)
    driver.find_element(By.NAME, "password").send_keys(password)
    click(driver, "submit")


def test_1_home_page_shows_all_categories(driver):
    driver.get(APP_URL)
    wait(driver).until(lambda d: len(d.find_elements(By.CSS_SELECTOR, ".spread li")) == 6)
    assert driver.title == "Dastarkhwan"


def test_2_menu_lists_dishes_and_search_works(driver):
    driver.get(f"{APP_URL}/menu")
    wait(driver).until(lambda d: len(d.find_elements(*by_testid("dish"))) == 13)
    driver.find_element(*by_testid("search")).send_keys("tofu")
    wait(driver).until(lambda d: len(d.find_elements(*by_testid("dish"))) == 1)


def test_3_customer_registers_orders_and_tracks_it(driver):
    driver.get(f"{APP_URL}/register")
    details = {
        "name": "Selenium Customer",
        "email": f"customer{int(time.time() * 1000)}@example.com",
        "phone": "03001234567",
        "password": "secret123",
    }
    for field, value in details.items():
        wait(driver).until(EC.presence_of_element_located((By.NAME, field))).send_keys(value)
    click(driver, "submit")
    wait(driver).until(EC.url_to_be(f"{APP_URL}/menu"))

    click(driver, "add-to-cart")
    text_shows(driver, "cart-count", "1")

    click(driver, "nav-cart")
    text_shows(driver, "cart-total", "650")
    driver.find_element(*by_testid("address")).send_keys("House 12, Street 4, Islamabad")
    click(driver, "place-order")

    wait(driver).until(EC.url_to_be(f"{APP_URL}/my-orders"))
    text_shows(driver, "order-status", "Pending")


def test_4_wrong_password_shows_an_error(driver):
    log_in(driver, ADMIN_EMAIL, "wrong-password")
    text_shows(driver, "form-error", "Wrong email or password")


def test_5_admin_changes_the_order_status(driver):
    log_in(driver, ADMIN_EMAIL, ADMIN_PASSWORD)
    wait(driver).until(EC.url_to_be(f"{APP_URL}/admin"))
    driver.get(f"{APP_URL}/admin/orders")
    status = wait(driver).until(EC.presence_of_element_located(by_testid("status-select")))
    Select(status).select_by_visible_text("Preparing")
    text_shows(driver, "toast", "Preparing")def test_6_fails_on_purpose(driver): driver.get(APP_URL + "/menu"); wait(driver).until(lambda d: d.find_elements(*by_testid("dish"))); assert driver.title == "Wrong title"
