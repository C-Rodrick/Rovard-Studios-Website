const {test,expect}=require('@playwright/test');
test('mobile bottom navigation replaces the hamburger and avoids floating controls',async({page})=>{
  await page.setViewportSize({width:390,height:844});await page.goto('/contact/');
  const dock=page.getByRole('navigation',{name:'Mobile navigation'});
  await expect(dock).toBeVisible();await expect(page.locator('.menu')).toBeHidden();
  await expect(dock.getByRole('link')).toHaveCount(5);
  await expect(dock.getByRole('link',{name:'Contact',exact:true})).toHaveAttribute('aria-current','page');
  const bar=await dock.boundingBox();const chat=await page.locator('.fab-wa').boundingBox();expect(chat.y+chat.height).toBeLessThan(bar.y);
  await dock.getByRole('link',{name:'Services',exact:true}).click();await expect(page).toHaveURL(/\/services\/$/);
  await page.screenshot({path:test.info().outputPath('mobile-bottom-nav.png'),fullPage:false});
});
test('review form uses confirmed status, retains failed drafts and offers Google separately',async({page})=>{
  await page.goto('/#reviews');
  const form=page.locator('#review-form');
  await expect(page.getByRole('link',{name:/Review us on Google/})).toHaveAttribute('href','https://g.page/r/Cf-VTK2b_AP5EBM/review');
  await form.getByRole('radio',{name:'4 stars',exact:true}).check();
  await page.getByLabel('Your name *',{exact:true}).fill('TEST reviewer');
  await page.getByLabel('What did we work on? *',{exact:true}).selectOption('Graphic design');
  await page.getByLabel('Your review *',{exact:true}).fill('TEST: clear communication and careful design work.');
  await expect(page.locator('[name="consent"]')).not.toBeChecked();
  await page.route('**/api/reviews',route=>route.fulfill({status:502,contentType:'application/json',body:JSON.stringify({ok:false,message:'TEST delivery unavailable'})}));
  await form.getByRole('button',{name:'Submit review'}).click();await expect(page.locator('#review-status')).toContainText('TEST delivery unavailable');
  await expect(page.locator('#review-text')).toHaveValue(/TEST: clear/);
  await page.unroute('**/api/reviews');
  await page.route('**/api/reviews',route=>route.fulfill({status:202,contentType:'application/json',body:JSON.stringify({ok:true,message:'TEST received for moderation'})}));
  await form.getByRole('button',{name:'Submit review'}).click();await expect(page.locator('#review-status')).toContainText('TEST received for moderation');
  await expect(page.locator('#review-text')).toHaveValue('');
  await page.locator('#reviews').screenshot({path:test.info().outputPath('review-section-desktop.png')});
});
