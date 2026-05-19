const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  await page.goto('http://localhost:3000');
  await page.waitForTimeout(2000);
  
  await page.screenshot({ path: 'screenshot_home.png', fullPage: false });
  
  await browser.close();
  console.log('截图已保存: screenshot_home.png');
})();