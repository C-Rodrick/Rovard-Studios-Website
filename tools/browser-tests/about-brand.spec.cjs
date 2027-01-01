const {test,expect}=require('@playwright/test');
test('studio purpose, values and promise remain readable on desktop and mobile',async({page})=>{
  await page.goto('/about/');
  await expect(page.getByRole('heading',{name:'Our vision',exact:true})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Our mission',exact:true})).toBeVisible();
  await expect(page.locator('.brand-values-list > li')).toHaveCount(7);
  await expect(page.locator('.brand-promise blockquote')).toHaveText("We don't just create designs. We create meaningful brand experiences that distinguish, connect and inspire.");
  await expect(page.locator('.about-tagline')).toHaveText('Creativity Beyond Artificial');
  await expect(page.locator('.ftr-brand .brand-tagline')).toHaveText('Creativity Beyond Artificial');
  for(const width of [1440,820,390,360]){
    await page.setViewportSize({width,height:1000});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
    await page.locator('.about-purpose').evaluate(el=>window.scrollTo({top:el.offsetTop-110,behavior:'instant'}));
    await page.screenshot({path:test.info().outputPath('about-purpose-'+width+'.png'),animations:'disabled'});
    await page.locator('.brand-values').evaluate(el=>window.scrollTo({top:el.offsetTop-110,behavior:'instant'}));
    await page.screenshot({path:test.info().outputPath('about-values-'+width+'.png'),animations:'disabled'});
  }
});
