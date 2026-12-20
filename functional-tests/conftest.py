import os
import time
import urllib.request

import pytest
from selenium import webdriver

APP_URL = os.environ.get("APP_URL", "http://localhost:8080")
SELENIUM_URL = os.environ.get("SELENIUM_URL", "http://localhost:4444")
SCREENSHOTS = os.path.join(os.path.dirname(__file__), "screenshots")


def wait_until_up(url, seconds=180):
    end = time.time() + seconds
    while time.time() < end:
        try:
            with urllib.request.urlopen(url, timeout=5) as response:
                if response.status == 200:
                    return
        except Exception:
            pass
        time.sleep(3)
    raise RuntimeError(f"{url} did not start within {seconds} seconds")


@pytest.fixture(scope="session", autouse=True)
def app_is_running():
    wait_until_up(f"{APP_URL}/api/menu")
    wait_until_up(f"{SELENIUM_URL}/status")


@pytest.fixture
def driver():
    options = webdriver.ChromeOptions()
    options.add_argument("--window-size=1366,900")
    browser = webdriver.Remote(command_executor=SELENIUM_URL, options=options)
    yield browser
    browser.quit()


# Save a screenshot of every failed test, for debugging
@pytest.hookimpl(hookwrapper=True)
def pytest_runtest_makereport(item, call):
    outcome = yield
    report = outcome.get_result()
    if report.when == "call" and report.failed:
        browser = item.funcargs.get("driver")
        if browser:
            os.makedirs(SCREENSHOTS, exist_ok=True)
            browser.save_screenshot(os.path.join(SCREENSHOTS, f"{item.name}.png"))