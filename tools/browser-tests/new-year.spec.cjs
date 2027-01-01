const {test,expect}=require('@playwright/test');
const january=Date.now()>=Date.parse('2027-01-01T00:00:00Z')&&Date.now()<Date.parse('2027-02-01T00:00:00Z');
test.beforeEach(async({page})=>{
  test.skip(!january,'The January 2027 build intentionally omits seasonal markup outside its date window.');
  await page.addInitScript(()=>{
    const mode=new URL(location.href).searchParams.get('season-test');
    const origin=performance.now();
    Date.now=()=>mode==='expired'?Date.parse('2027-02-01T00:00:01Z'):mode==='midnight'?Date.parse('2027-01-31T23:59:58Z')+performance.now()-origin:Date.parse('2027-01-15T12:00:00Z');
  });
});

test('New Year greetings replace Christmas on studio pages and fit phones',async({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  for(const width of [1440,390]){
    await page.setViewportSize({width,height:900});
    for(const route of ['/','/work/royalty-2026/']){
      await page.goto(route,{waitUntil:'domcontentloaded'});
      await expect(page.getByRole('complementary',{name:'New Year greeting'})).toBeVisible();
      await expect(page.locator('.christmas-hat,.christmas-ribbon,.christmas-wishes')).toHaveCount(0);
      await expect(page.locator('link[href*="christmas"],script[src*="christmas"]')).toHaveCount(0);
      await expect(page.locator('#new-year-confetti')).toBeVisible();
      await expect(page.locator('#new-year-confetti')).toHaveAttribute('aria-hidden','true');
      expect(await page.locator('#new-year-confetti').evaluate(el=>getComputedStyle(el).pointerEvents)).toBe('none');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
      await expect.poll(()=>page.locator('#new-year-confetti').evaluate(el=>{
        const pixels=el.getContext('2d').getImageData(0,0,el.width,el.height).data;
        for(let i=3;i<pixels.length;i+=4)if(pixels[i])return true;
        return false;
      })).toBe(true);
      await page.screenshot({path:test.info().outputPath('new-year-'+(route==='/'?'home':'project')+'-'+width+'.png')});
    }
  }
  await expect(page.locator('.new-year-art img')).toHaveAttribute('src','/img/new-year-2027.webp');
  const image=await page.request.get('/img/new-year-2027.webp');expect(image.ok()).toBe(true);
});

test('confetti replays on fresh loads and disappears while navigation remains usable',async({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/',{waitUntil:'domcontentloaded'});
  await expect(page.locator('#new-year-confetti')).toBeVisible();
  await page.reload({waitUntil:'domcontentloaded'});
  await expect(page.locator('#new-year-confetti')).toBeVisible();
  await page.locator('.hdr a[href*="about"]').click();
  await expect(page).toHaveURL(/\/about(?:\/|\/index\.html)?$/);
  await expect(page.locator('#new-year-confetti')).toBeVisible();
  await expect(page.locator('#new-year-confetti')).toHaveCount(0,{timeout:6000});
  await expect(page.getByRole('complementary',{name:'New Year greeting'})).toBeVisible();
});

test('reduced motion keeps the greeting and stops any active burst',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  await expect(page.getByRole('complementary',{name:'New Year greeting'})).toBeVisible();
  await expect(page.locator('#new-year-confetti')).toHaveCount(0);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.reload({waitUntil:'domcontentloaded'});
  await expect(page.locator('#new-year-confetti')).toBeVisible();
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(page.locator('#new-year-confetti')).toHaveCount(0);
});

test('February removes the greeting and confetti, including across midnight',async({page})=>{
  await page.goto('/?season-test=expired');
  await expect(page.locator('body')).not.toHaveAttribute('data-seasonal','new-year');
  await expect(page.locator('.new-year-ribbon')).toBeHidden();
  await expect(page.locator('.new-year-wishes')).toBeHidden();
  await expect(page.locator('#new-year-confetti')).toHaveCount(0);
  await page.goto('/?season-test=midnight',{waitUntil:'domcontentloaded'});
  await expect(page.locator('body')).toHaveAttribute('data-seasonal','new-year');
  await expect(page.locator('body')).not.toHaveAttribute('data-seasonal','new-year',{timeout:5000});
  await expect(page.locator('#new-year-confetti')).toHaveCount(0);
});

test('a missing canvas context leaves the website usable',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=()=>null;});
  await page.goto('/');
  await expect(page.getByRole('complementary',{name:'New Year greeting'})).toBeVisible();
  await expect(page.locator('#new-year-confetti')).toHaveCount(0);
  await expect(page.locator('h1')).toHaveText('Whatever you’re putting out there, we’ll make it look right.');
  expect(errors).toEqual([]);
});
