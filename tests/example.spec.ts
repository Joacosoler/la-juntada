import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('http://localhost:5173');
});

test('CP001 - Registrar ingreso', async ({ page }) => {
  await page.getByLabel('Tipo', { exact: true })
    .selectOption('Ingreso');

  await page.getByLabel('Descripción')
    .fill('Sueldo de prueba');

  await page.getByLabel('Monto en ARS')
    .fill('1000000');

  await page.getByRole('button', {
    name: 'Registrar movimiento'
  }).click();

  await expect(
    page.getByRole('row').filter({
      hasText: 'Sueldo de prueba'
    })
  ).toBeVisible();
});

test('CP002 - Registrar gasto', async ({ page }) => {
  await page.getByLabel('Tipo', { exact: true })
    .selectOption('Gasto');

  await page.getByLabel('Descripción')
    .fill('Supermercado de prueba');

  await page.getByLabel('Monto en ARS')
    .fill('25000');

  await page.getByRole('button', {
    name: 'Registrar movimiento'
  }).click();

  await expect(
    page.getByRole('row').filter({
      hasText: 'Supermercado de prueba'
    })
  ).toContainText('$25.000');
});

test('CP003 - Validar persistencia', async ({ page }) => {
  await page.getByLabel('Descripción')
    .fill('Internet de prueba');

  await page.getByLabel('Categoría')
    .selectOption('Servicios');

  await page.getByLabel('Monto en ARS')
    .fill('15000');

  await page.getByRole('button', {
    name: 'Registrar movimiento'
  }).click();

  await page.reload();

  await expect(
    page.getByRole('row').filter({
      hasText: 'Internet de prueba'
    })
  ).toBeVisible();
});
test('CP004 - Editar gasto', async ({ page }) => {
  await page.getByLabel('Descripción')
    .fill('Supermercado');

  await page.getByLabel('Monto en ARS')
    .fill('25000');

  await page.getByRole('button', {
    name: 'Registrar movimiento'
  }).click();

  const fila = page.getByRole('row').filter({
    hasText: 'Supermercado'
  });

  await fila.getByRole('button', {
    name: 'Editar'
  }).click();

  await page.getByLabel('Monto en ARS')
    .fill('35000');

  await page.getByRole('button', {
    name: 'Guardar cambios'
  }).click();

  await expect(fila).toContainText('$35.000');
  await expect(fila).toHaveCount(1);
});

test('CP005 - Eliminar gasto', async ({ page }) => {
  await page.getByLabel('Descripción')
    .fill('Gasto para eliminar');

  await page.getByLabel('Monto en ARS')
    .fill('5000');

  await page.getByRole('button', {
    name: 'Registrar movimiento'
  }).click();

  const fila = page.getByRole('row').filter({
    hasText: 'Gasto para eliminar'
  });

  page.once('dialog', dialog => dialog.accept());

  await fila.getByRole('button', {
    name: 'Eliminar'
  }).click();

  await expect(fila).toHaveCount(0);
});
test('CP006 - Rechazar monto negativo', async ({ page }) => {
  await page.getByLabel('Descripción')
    .fill('Gasto invalido');

  const campoMonto = page.getByLabel('Monto en ARS');

  await campoMonto.fill('-5000');

  await page.getByRole('button', {
    name: 'Registrar movimiento'
  }).click();

  await expect(
    page.getByRole('row').filter({
      hasText: 'Gasto invalido'
    })
  ).toHaveCount(0);

  expect(
    await campoMonto.evaluate(
      (input: HTMLInputElement) => input.validity.valid
    )
  ).toBe(false);
});