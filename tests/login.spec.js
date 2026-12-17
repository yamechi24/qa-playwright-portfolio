import { test, expect } from '@playwright/test';
import { users } from '../test-data/users.js';

test.describe('Login functionality', () => {

    test.beforeEach(async ({ page }) => {
        await page.goto('https://www.saucedemo.com/');
    });

    test ('Verify login page loads successfully', async ({ page }) => {

        await expect(page).toHaveURL('https://www.saucedemo.com/');
        await expect (page.getByPlaceholder('Username')).toBeVisible();
        await expect (page.getByPlaceholder('Password')).toBeVisible();
        await expect (page.getByRole('button', { name: 'Login' })).toBeVisible();

    });

    test ('Verify successful login with valid credentials', async ({ page }) => {

        await expect(page.getByRole('button', { name: 'Login' })).toBeEnabled();
        
        await page.getByPlaceholder('Username').fill(users.valid.username);
        await page.getByPlaceholder('Password').fill(users.valid.password);
        await expect(page.getByPlaceholder('Username')).toHaveValue(users.valid.username);
        
        await page.getByRole('button', { name: 'Login' }).click();
        await expect(page).toHaveURL('https://www.saucedemo.com/inventory.html');

        const productsLabel = page.getByText('Products', { exact: true });

        await expect(productsLabel).toBeVisible();
        await expect(productsLabel).toHaveText('Products');
   
    });

    test('Verify login fails with invalid password', async ({ page }) => {

        await expect(page.getByRole('button', { name: 'Login' })).toBeEnabled();
        
        await page.getByPlaceholder('Username').fill(users.invalid.username);
        await page.getByPlaceholder('Password').fill(users.invalid.password);
        await expect(page.getByPlaceholder('Username')).toHaveValue(users.invalid.username);
        await expect(page.getByPlaceholder('Password')).toHaveValue(users.invalid.password);

        await page.getByRole('button', { name: 'Login' }).click();
        await expect(page).toHaveURL('https://www.saucedemo.com/');

        const errorMsg = page.getByText(
            'Epic sadface: Username and password do not match any user in this service', {exact: true }
        );

        await expect(errorMsg).toHaveText(
            'Epic sadface: Username and password do not match any user in this service'
        );
    
    });

    test('Verify login fails with empty credentials', async ({ page }) => {
    
        await expect(page.getByPlaceholder('Username')).toHaveValue('');
        await expect(page.getByPlaceholder('Password')).toHaveValue('');

        const loginButton = page.getByRole('button', { name: 'Login' });
        await expect(loginButton).toBeEnabled();
        
        await loginButton.click();
        await expect(page).toHaveURL('https://www.saucedemo.com/');
        await expect(loginButton).toBeVisible();

        const errorMsg = page.getByText(
            'Epic sadface: Username is required', 
            {exact: true }
        );

        await expect(errorMsg).toHaveText('Epic sadface: Username is required');
   
    });

    test('Verify login fails with empty username', async ({ page }) => {

        await expect(page.getByPlaceholder('Username')).toHaveValue('');
        await page.getByPlaceholder('Password').fill(users.valid.password);
        await expect(page.getByPlaceholder('Password')).toHaveValue(users.valid.password);

        const loginButton = page.getByRole('button', { name: 'Login' });
        await expect(loginButton).toBeEnabled();
        await loginButton.click();

        await expect(page).toHaveURL('https://www.saucedemo.com/');
        await expect(loginButton).toBeVisible();

        const errorMsg = page.getByText(
            'Epic sadface: Username is required', 
            {exact: true }
    );

        await expect(errorMsg).toHaveText('Epic sadface: Username is required');

    });

    test('Verify login fails with empty password', async ({ page }) => {

        await page.getByPlaceholder('Username').fill(users.valid.username);
        await expect(page.getByPlaceholder('Username')).toHaveValue(users.valid.username);
        await expect(page.getByPlaceholder('Password')).toHaveValue('');

        const loginButton = page.getByRole('button', { name: 'Login' });
        await expect(loginButton).toBeEnabled();
        await loginButton.click();

        await expect(page).toHaveURL('https://www.saucedemo.com/');

        const errorMsg = page.getByText(
            'Epic sadface: Password is required', 
            {exact: true }
        );

        await expect(errorMsg).toHaveText('Epic sadface: Password is required');

    });

    test('Verify locked out user cannot login', async ({ page }) => {

        await page.getByPlaceholder('Username').fill(users.locked.username);
        await expect(page.getByPlaceholder('Username')).toHaveValue(users.locked.username);
        await page.getByPlaceholder('Password').fill(users.locked.password);
        await expect(page.getByPlaceholder('Password')).toHaveValue(users.locked.password);

        const loginButton = page.getByRole('button', { name: 'Login' });
        await expect(loginButton).toBeEnabled();
        await loginButton.click();

        await expect(page).toHaveURL('https://www.saucedemo.com/');

        const errorMsg = page.getByText(
            'Epic sadface: Sorry, this user has been locked out.', 
            {exact: true }
        );

        await expect(errorMsg).toHaveText(
            'Epic sadface: Sorry, this user has been locked out.'
        );

    });

    test ('Verify add to cart buttons are displayed', async ({ page}) => {

        await page.getByPlaceholder('Username').fill(users.valid.username);
        await page.getByPlaceholder('Password').fill(users.valid.password);
        await page.getByRole('button', { name: 'Login' }).click();
        await expect(page).toHaveURL('https://www.saucedemo.com/inventory.html');
        await expect(page.getByText('Products', { exact: true })).toBeVisible();

        await expect(
            page.getByRole('button', { name: 'Add to cart' })
        ).toHaveCount(6);

        const backpackAddToCart = page.locator('.inventory_item')
        .filter({ hasText: 'Sauce Labs Backpack' })
        .getByRole('button', { name: 'Add to cart' });
        
        await expect(backpackAddToCart).toBeVisible();

        await expect(
            page.getByRole('button', { name: 'Add to cart' }).nth(2)
        ).toBeVisible();

    })

});

    test('Verify unauthenticated user cannot access inventory', async ({ page }) => {


        await page.goto('https://www.saucedemo.com/inventory.html');
        await expect(page).toHaveURL('https://www.saucedemo.com/');

        const errorMsg = page.getByText(
            "Epic sadface: You can only access '/inventory.html' when you are logged in.", 
            {exact: true }
        );

        await expect(errorMsg).toHaveText(
            "Epic sadface: You can only access '/inventory.html' when you are logged in."
        );

    });