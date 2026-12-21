"""Locust load test for the restaurant app.

Each simulated customer browses the website like a real person:
mostly the menu, sometimes the categories and the home page,
with a short pause between clicks.

The load shape runs normal traffic first, then increases it:
  0-2 min   10 customers   (normal workload)
  2-4 min   50 customers   (increased workload)
  4-7 min  100 customers   (high workload)
  7-8 min   10 customers   (back to normal)
"""
from locust import HttpUser, LoadTestShape, between, task


class Customer(HttpUser):
    wait_time = between(0.5, 1.5)  # seconds between clicks

    @task(5)
    def view_menu(self):
        self.client.get("/api/menu", name="menu API")

    @task(2)
    def view_categories(self):
        self.client.get("/api/categories", name="categories API")

    @task(1)
    def open_home_page(self):
        self.client.get("/", name="home page")


class NormalThenIncreasedLoad(LoadTestShape):
    # (end time in seconds, number of customers)
    stages = [
        (120, 10),
        (240, 50),
        (420, 100),
        (480, 10),
    ]
    spawn_rate = 10  # customers added per second

    def tick(self):
        run_time = self.get_run_time()
        for end, users in self.stages:
            if run_time < end:
                return users, self.spawn_rate
        return None  # stop the test
