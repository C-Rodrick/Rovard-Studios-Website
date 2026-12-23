const {test,expect}=require('@playwright/test');
const inSeason=Date.now()>=Date.parse('2026-11-15T00:00:00Z')&&Date.now()<Date.parse('2027-01-07T00:00:00Z');
test('Christmas decoration keeps the signature hero and works across studio pages',async({page})=>{
  await page.goto('/');
  await expect(page.locator('h1')).toHaveText('Whatever you’re putting out there, we’ll make it look right.');
  await expect(page.locator('.hero .hstrip')).toBeVisible();
  await expect(page.locator('.clients .lmq-t')).toBeVisible();
  if(!inSeason){await expect(page.locator('body')).not.toHaveAttribute('data-seasonal','christmas');return;}
  for(const path of ['/','/work/book-cover-design/']){
    await page.goto(path);
    await expect(page.locator('.logo .christmas-hat')).toBeVisible();
    await expect(page.getByRole('complementary',{name:'Christmas greeting'})).toBeVisible();
    await expect(page.locator('.christmas-wishes')).toHaveCount(1);
    await expect(page.locator('.hdr .logo')).toHaveAttribute('aria-label','ROVARD STUDIOS, home');
    for(const width of [1440,390,360]){
      await page.setViewportSize({width,height:900});
      const hat=await page.locator('.hdr .christmas-hat').boundingBox();
      const logo=await page.locator('.hdr .logo').boundingBox();
      expect(hat.y).toBeGreaterThanOrEqual(0);
      expect(hat.y).toBeLessThan(logo.y);
      expect(hat.height).toBeGreaterThan(logo.height*.25);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
      await page.screenshot({path:test.info().outputPath((path==='/'?'christmas-home-':'christmas-project-')+width+'.png'),animations:'disabled'});
    }
  }
});
test('seasonal details automatically disappear after January 6',async({page})=>{
  await page.addInitScript(()=>{Date.now=()=>Date.parse('2027-01-07T00:00:01Z');});
  await page.goto('/');
  await expect(page.locator('body')).not.toHaveAttribute('data-seasonal','christmas');
  if(inSeason){
    await expect(page.locator('.christmas-hat')).toBeHidden();
    await expect(page.locator('.christmas-ribbon')).toBeHidden();
    await expect(page.locator('.christmas-wishes')).toBeHidden();
  }
  await expect(page.locator('.hero')).toBeVisible();
  await expect(page.locator('.hdr .logo')).toBeVisible();
});
