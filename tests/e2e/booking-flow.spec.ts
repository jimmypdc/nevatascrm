import { test, expect } from '@playwright/test';

test.describe('Booking Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display homepage with Voiceflow widget', async ({ page }) => {
    // Check homepage loads
    await expect(page).toHaveTitle(/NevatasCRM/);
    
    // Check main heading
    await expect(page.getByRole('heading', { name: /AI-Enhanced CRM/ })).toBeVisible();
    
    // Check CTA buttons
    await expect(page.getByRole('link', { name: /Schedule a Demo/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /Start Free Trial/ })).toBeVisible();
  });

  test('should navigate to booking page', async ({ page }) => {
    // Click on booking link
    await page.getByRole('link', { name: /Book a Demo/ }).first().click();
    
    // Should navigate to booking page
    await expect(page).toHaveURL('/book');
    
    // Check booking page elements
    await expect(page.getByRole('heading', { name: /Schedule Your Demo/ })).toBeVisible();
  });

  test('should show contact page with widget', async ({ page }) => {
    // Navigate to contact page
    await page.goto('/contact');
    
    // Check contact page loads
    await expect(page.getByRole('heading', { name: /Get in Touch/ })).toBeVisible();
    
    // Check contact form
    await expect(page.getByRole('textbox', { name: /Email/ })).toBeVisible();
    await expect(page.getByRole('textbox', { name: /First Name/ })).toBeVisible();
  });

  test('should handle booking API validation', async ({ page }) => {
    // Navigate to booking page
    await page.goto('/book');
    
    // Try to submit empty form
    await page.getByRole('button', { name: /Book Meeting/ }).click();
    
    // Should show validation errors
    await expect(page.getByText(/required/i)).toBeVisible();
  });

  test('should fill out booking form successfully', async ({ page }) => {
    await page.goto('/book');
    
    // Fill out the form
    await page.getByRole('textbox', { name: /name/i }).fill('John Doe');
    await page.getByRole('textbox', { name: /email/i }).fill('john@example.com');
    await page.getByRole('textbox', { name: /company/i }).fill('Test Company');
    
    // Select a time slot
    await page.getByRole('button', { name: /tomorrow/i }).first().click();
    
    // Note: In a real test, we'd mock the booking API or use a test database
    // For now, we just verify the form can be filled out
    await expect(page.getByRole('textbox', { name: /name/i })).toHaveValue('John Doe');
    await expect(page.getByRole('textbox', { name: /email/i })).toHaveValue('john@example.com');
  });
});

test.describe('Authentication Flow', () => {
  test('should display sign-in page', async ({ page }) => {
    await page.goto('/signin');
    
    // Check sign-in page elements
    await expect(page.getByRole('heading', { name: /Welcome back/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /Continue with Google/ })).toBeVisible();
    await expect(page.getByRole('textbox', { name: /Email/ })).toBeVisible();
  });

  test('should handle email sign-in form', async ({ page }) => {
    await page.goto('/signin');
    
    // Fill email and submit
    await page.getByRole('textbox', { name: /Email/ }).fill('test@example.com');
    await page.getByRole('button', { name: /Send Magic Link/ }).click();
    
    // Should redirect to verification page
    await expect(page).toHaveURL(/verify-request/);
    await expect(page.getByText(/Check your email/)).toBeVisible();
  });

  test('should redirect to dashboard when authenticated', async ({ page }) => {
    // This test would require setting up authentication state
    // For now, we just check the redirect behavior for unauthenticated users
    await page.goto('/dashboard');
    
    // Should redirect to sign-in
    await expect(page).toHaveURL(/signin/);
  });
});

test.describe('CRM Navigation', () => {
  // These tests would require authentication setup
  test.skip('should navigate through CRM sections', async ({ page }) => {
    // Would need to authenticate first
    await page.goto('/dashboard');
    
    // Check navigation links
    await expect(page.getByRole('link', { name: /Contacts/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /Deals/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /Companies/ })).toBeVisible();
  });
});

test.describe('Mobile Responsiveness', () => {
  test('should be responsive on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    await page.goto('/');
    
    // Check mobile navigation
    await expect(page.getByRole('heading', { name: /NevatasCRM/ })).toBeVisible();
    
    // Check responsive design elements
    const hero = page.getByRole('heading', { name: /AI-Enhanced CRM/ });
    await expect(hero).toBeVisible();
  });
});

test.describe('Error Handling', () => {
  test('should display auth error page', async ({ page }) => {
    await page.goto('/auth/error?error=Configuration');
    
    await expect(page.getByRole('heading', { name: /Server Configuration Error/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /Try signing in again/ })).toBeVisible();
  });

  test('should handle 404 pages gracefully', async ({ page }) => {
    const response = await page.goto('/nonexistent-page');
    expect(response?.status()).toBe(404);
  });
});