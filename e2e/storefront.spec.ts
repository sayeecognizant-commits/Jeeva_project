import { test, expect } from "@playwright/test";

test.describe("COREF Storefront Smoke Tests", () => {
  test("homepage renders brand navigation, hero, and footer", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/COREF/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Precision objects for focused work"
    );
    await expect(page.getByRole("link", { name: /Explore Collection/i })).toBeVisible();
  });

  test("shop page loads and shows filter controls", async ({ page }) => {
    await page.goto("/shop");
    await expect(page.getByRole("heading", { name: "All Products" })).toBeVisible();
    await expect(page.getByLabel("Sort products")).toBeVisible();
  });

  test("cart and track order pages render empty/lookup states", async ({ page }) => {
    await page.goto("/cart");
    await expect(page.getByText(/Your cart is empty/i)).toBeVisible();

    await page.goto("/track-order");
    await expect(page.getByRole("heading", { name: "Track Your Order" })).toBeVisible();
  });

  test("contact and policy pages are accessible", async ({ page }) => {
    for (const path of ["/about", "/contact", "/policies/privacy", "/policies/terms", "/policies/shipping", "/policies/refunds"]) {
      const resp = await page.goto(path);
      expect(resp?.status()).toBeLessThan(400);
    }
  });

  test("admin API returns 401 or 503 for unauthenticated callers", async ({ request }) => {
    const resp = await request.get("/api/v1/admin/analytics");
    expect([401, 503]).toContain(resp.status());
  });
});
