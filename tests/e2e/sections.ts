import type { Page } from '@playwright/test';

/** Open a section from the one menu, which every page has. */
export async function openSection(page: Page, tab: string): Promise<void> {
  await page.locator('[data-action="more-sections"]').click();
  await page.locator(`[data-tab="${tab}"]`).click();
}

/** Whether the board shakes from now on: the shake lasts 0.4 seconds, less than the time between two looks of an assertion. */
export function boardShakes(page: Page): Promise<boolean> {
  return page.evaluate(
    () =>
      new Promise<boolean>((resolve) => {
        document.addEventListener('animationstart', (e) => e.animationName === 'shake' && resolve(true));
        setTimeout(() => resolve(false), 15_000);
      })
  );
}
