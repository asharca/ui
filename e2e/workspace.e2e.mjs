import { expect, test } from '@playwright/test';

const workspace = (page) => page.locator('[data-workspace-sidebar-shell]');
const nav = (page, name) => workspace(page).getByRole('button', { name, exact: true });

async function ready(page) {
  await page.goto('/workspace');
  await expect(workspace(page)).toBeVisible();
  await expect(workspace(page)).toHaveAttribute('data-slot', 'sidebar-wrapper');
  await expect(page.getByRole('textbox', { name: '概览便签' })).toBeVisible();
  // An interaction confirms hydration instead of relying on static server text.
  await nav(page, 'Agents').click();
  await nav(page, '全部 Agents').click();
  await expect(page.getByRole('textbox', { name: '全部 Agents便签' })).toBeVisible();
  await nav(page, '概览').click();
  await expect(page.getByRole('textbox', { name: '概览便签' })).toBeVisible();
}

for (const colorScheme of ['light', 'dark']) {
  test(`inset surface and fixed controls align (${colorScheme})`, async ({ page }, info) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    // beUI intentionally defaults to dark. Set the actual next-themes preference
    // rather than labelling two dark screenshots as a light/dark comparison.
    await page.addInitScript((theme) => localStorage.setItem('theme', theme), colorScheme);
    await ready(page);
    await expect(page.locator('html')).toHaveClass(new RegExp(`(?:^|\\s)${colorScheme}(?:\\s|$)`));
    const shell = workspace(page);
    const surface = page.locator('[data-slot="workspace-surface"]');
    await expect(page.locator('[data-slot="workspace-tab-strip"]')).toHaveCount(0);
    await expect(surface).toHaveCSS('border-top-left-radius', '12px');
    const a = await surface.boundingBox();
    const b = await shell.boundingBox();
    expect(Math.abs(a.y - b.y - 8)).toBeLessThan(1);
    await shell.screenshot({ path: info.outputPath(`workspace-${colorScheme}.png`) });
    await page.getByRole('button', { name: '折叠工作区侧栏', exact: true }).click();
    await expect(page.getByRole('button', { name: '展开工作区侧栏', exact: true })).toBeVisible();
    const collapsed = await surface.boundingBox();
    expect(collapsed.x).toBeCloseTo(64, 0);
    await shell.screenshot({ path: info.outputPath(`workspace-${colorScheme}-compact.png`) });
    expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1)).toBe(true);
  });
}

test('drafts survive sidebar navigation and folding', async ({ page }) => {
  await ready(page);
  await page.getByRole('textbox', { name: '概览便签' }).fill('切换页面，保持这份草稿');
  await nav(page, '全部 Agents').click();
  await page.getByRole('textbox', { name: '全部 Agents便签' }).fill('另一份草稿');
  await expect(workspace(page).getByText('2 个便签未保存')).toBeVisible();
  await page.getByRole('button', { name: '折叠工作区侧栏', exact: true }).click();
  await page.getByRole('button', { name: '展开工作区侧栏', exact: true }).click();
  await nav(page, '概览').click();
  await expect(page.getByRole('textbox', { name: '概览便签' })).toHaveValue('切换页面，保持这份草稿');
  await page.getByRole('button', { name: '保存便签', exact: true }).click();
  await expect(workspace(page).getByText('1 个便签未保存')).toBeVisible();
  await page.getByRole('button', { name: /^Agent 对话/ }).click();
  await expect(page.getByRole('textbox', { name: '全部 Agents便签' })).toHaveValue('另一份草稿');
});

test('mobile sidebar is usable and returns focus with no page overflow', async ({ page }, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/workspace');
  await expect(page.getByRole('textbox', { name: '概览便签' })).toBeVisible();
  const trigger = page.getByRole('button', { name: '打开工作区导航', exact: true });
  await page.screenshot({ path: info.outputPath('workspace-phone.png') });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Asharca Workspace导航' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: '项目文件', exact: true })).toBeVisible();
  await page.screenshot({ path: info.outputPath('workspace-phone-navigation.png') });
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await dialog.getByRole('button', { name: '项目文件', exact: true }).click();
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: '项目文件', exact: true })).toHaveAttribute('aria-expanded', 'true');
  await dialog.getByRole('button', { name: '全部文件', exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('textbox', { name: '全部文件便签' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
});

test('workspace Registry and docs use the beUI graph but a local install URL', async ({ page, request }) => {
  for (const slug of ['workspace-sidebar', 'workspace-tab-bar']) {
    const response = await request.get(`/r/${slug}.json`);
    expect(response.ok()).toBe(true);
    const payload = await response.json();
    expect(payload.files.some((file) => file.path.includes(`components/workspace/${slug}.tsx`))).toBe(true);
    expect(payload.files.some((file) => /agent-internal|registry\/ui|site\/preview/.test(file.path))).toBe(false);
    expect(payload.files.some((file) => file.path.includes('components/motion/'))).toBe(true);
    await page.goto(`/components/blocks/${slug}`);
    await expect(page.getByRole('heading', { name: slug === 'workspace-sidebar' ? 'Workspace Sidebar' : 'Workspace Tab Bar', exact: true }).first()).toBeVisible();
    await expect(page.getByText(`http://localhost:3000/r/`, { exact: true }).first()).toBeVisible();
  }
});
