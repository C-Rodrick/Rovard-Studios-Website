const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
const path=require('node:path');

test('every case study finishes its content before next-project navigation',async({page})=>{
  const root=path.resolve(__dirname,'../../dist/work');
  const routes=fs.readdirSync(root,{withFileTypes:true}).filter(d=>d.isDirectory()&&fs.existsSync(path.join(root,d.name,'index.html'))).map(d=>'/work/'+d.name+'/');
  await page.goto('/work/');
  const results=await page.evaluate(async routes=>Promise.all(routes.map(async route=>{
    const response=await fetch(route);const doc=new DOMParser().parseFromString(await response.text(),'text/html');
    const next=doc.querySelector('nav.next');if(!next)return {route,skip:true};
    const article=doc.querySelector('main article');
    const material=[...doc.querySelectorAll('.royalty-chapter,.g-project-notes')];
    return {route,status:response.status,last:article?.lastElementChild===next,inside:material.every(el=>article.contains(el)),after:material.every(el=>Boolean(el.compareDocumentPosition(next)&Node.DOCUMENT_POSITION_FOLLOWING)),count:doc.querySelectorAll('nav.next').length,href:next.querySelector('a')?.getAttribute('href')};
  })),routes);
  const checked=results.filter(r=>!r.skip);expect(checked.length).toBeGreaterThan(20);
  for(const r of checked){expect(r.status,r.route).toBe(200);expect(r.last,r.route).toBe(true);expect(r.inside,r.route).toBe(true);expect(r.after,r.route).toBe(true);expect(r.count,r.route).toBe(1);expect(r.href,r.route).toBeTruthy();}
});

test('next-project links follow final assets on desktop and mobile',async({page})=>{
  for(const width of [1440,390]){
    await page.setViewportSize({width,height:900});
    for(const slug of ['royalty-2026','green-blueprint']){
      await page.goto('/work/'+slug+'/');
      const next=page.getByRole('navigation',{name:'Next project',exact:true});
      const final=page.locator('main article > :nth-last-child(2)');
      const end=await final.boundingBox();const nav=await next.boundingBox();
      expect(nav.y,slug).toBeGreaterThanOrEqual(end.y+end.height-1);
      const banner=await page.locator('section.band').boundingBox();expect(banner.y).toBeGreaterThanOrEqual(nav.y+nav.height-1);
      await next.evaluate(el=>window.scrollTo({top:el.offsetTop-110,behavior:'instant'}));
      await expect.poll(()=>next.locator('img').evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
      await page.screenshot({path:test.info().outputPath('next-project-'+slug+'-'+width+'.png'),animations:'disabled'});
    }
  }
  const link=page.getByRole('navigation',{name:'Next project',exact:true}).getByRole('link');
  const href=await link.getAttribute('href');await link.click();await expect(page).toHaveURL(new URL(href,'http://127.0.0.1:8765/work/green-blueprint/').href);
});
