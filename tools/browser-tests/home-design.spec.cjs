const {test,expect}=require('@playwright/test');
const TITLE='Whatever you’re putting out there, we’ll make it look right.';

test('signature title, enquiry routes and project presentation survive the redesign',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('h1')).toHaveText(TITLE);
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('.home-hero .hero-act .btn')).toHaveAttribute('href','contact/index.html');
  await expect(page.locator('.home-hero .hero-act .link')).toHaveAttribute('href','#featured');
  await expect(page.locator('.hero-art img')).toBeVisible();
  expect(await page.locator('.hero-art img').evaluate(el=>el.complete && el.naturalWidth>0)).toBe(true);
  await expect(page.locator('.featured .project-image')).toHaveCount(3);
  await expect(page.locator('.featured .project-image[tabindex="-1"]')).toHaveCount(0);
  await page.locator('.home-hero .hero-act .link').click();
  await expect(page).toHaveURL(/#featured$/);
  await page.locator('.featured .project-image').first().click();
  await expect(page).toHaveURL(/\/work\/flyer-wall\//);
  expect(errors).toEqual([]);
});

test('homepage composition fits desktop, tablet and small phones',async({page})=>{
  for(const width of [1440,820,390,360]){
    await page.setViewportSize({width,height:1000});await page.goto('/');
    await page.evaluate(()=>document.fonts.ready);
    const boxes=await page.locator('.home-hero-grid,.hero-art,.featured .preview-card,#review-form').evaluateAll(els=>els.map(el=>{const box=el.getBoundingClientRect();return {x:box.x,right:box.right};}));
    for(const box of boxes){expect(box.x).toBeGreaterThanOrEqual(-1);expect(box.right).toBeLessThanOrEqual(width+1);}
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
    await page.screenshot({path:test.info().outputPath('homepage-'+width+'.png'),animations:'disabled'});
    if(width===1440 || width===390){
      await page.locator('#featured').evaluate(el=>window.scrollTo({top:el.offsetTop-90,behavior:'instant'}));
      await page.screenshot({path:test.info().outputPath('selected-work-'+width+'.png'),animations:'disabled'});
    }
  }
});

test('reduced-motion and no-script visitors retain content and navigation',async({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false,reducedMotion:'reduce',viewport:{width:390,height:844}});
  const page=await context.newPage();await page.goto('http://127.0.0.1:8765/');
  await expect(page.locator('h1')).toHaveText(TITLE);
  await expect(page.locator('.hero-art img')).toBeVisible();
  await expect(page.locator('#review-form')).toHaveAttribute('action','/api/reviews');
  await page.getByRole('navigation',{name:'Mobile navigation'}).getByRole('link',{name:'Work',exact:true}).click();
  await expect(page).toHaveURL(/\/work\/$/);await context.close();
  await page.close().catch(()=>{});
});
