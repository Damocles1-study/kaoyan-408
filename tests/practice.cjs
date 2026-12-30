/* 先启动静态服务器。所有操作使用 Playwright 新建的临时上下文。 */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');

const root = process.argv[2] || 'http://127.0.0.1:8000/';
const url = file => new URL(file, root).href;
async function test(browser) {
  const context = await browser.newContext({viewport:{width:390,height:844}});
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror',e => errors.push(e.message));
  page.on('response',r => { if (r.status() >= 400) errors.push([r.status(), r.url()]); });
  const open = async file => {
    const response = await page.goto(url(file));
    assert.ok(response.ok(), file);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), file);
  };

  await open('模拟器_循环队列.html');
  await page.click('#fill');
  await page.click('#enq');
  assert.match(await page.innerText('#msg'),/入队失败/);
  assert.equal(await page.locator('.slotc.filled').count(),5);
  // 5 种容量，每种交叉验证 3 种指针含义和 3 种判满策略。
  const count = await page.evaluate(() => {
    const select = (id, value) => {
      const el = document.getElementById(id);
      el.value = value;
      el.dispatchEvent(new Event('change'));
    };
    const click = id => document.getElementById(id).click();
    let n = 0;
    for (const option of document.querySelectorAll('#M option')) {
      select('M',option.value);
      for(const conv of ['1','2','3']) for(const method of ['sac','tag','size']) {
        select('conv',conv);
        select('strat',method);
        const max = Number(option.value) - (method==='sac'?1:0);
        const check = expected => {
          const tags = document.getElementById('cond').innerText;
          const ok = document.querySelectorAll('.slotc.filled').length===expected
            && tags.includes('队空')===(expected===0)
            && tags.includes('队满')===(expected===max)
            && document.documentElement.scrollWidth<=innerWidth+1;
          if (!ok) throw new Error([option.value,conv,method,expected,tags].join('/'));
        };
        check(0);
        click('enq'); check(1);
        click('fill'); check(max);
        click('wrap'); check(max);
        for (let i=0;i<max;i++) click('deq');
        check(0);
        n++;
      }
    }
    return n;
  });
  assert.equal(count,45);

  const practice='练习系统/演示练习.html';
  await open(practice);
  const before = await page.evaluate(() => JSON.stringify(localStorage));
  await page.click('#Q_Q1 [data-k=A]');
  await page.click('#Q_Q1 .reveal');
  await page.locator('#Q_Q1 .attrtag').first().click();
  await page.click('#Q_Q2 [data-k=A]');
  await page.click('#btnSettle');
  assert.equal(await page.isDisabled('#btnSettle2'),true);
  assert.equal(await page.evaluate(() => SubjApp.wrongBook().Q1.n),1);
  await page.click('#Q_Q3 [data-m=ok]');
  assert.deepEqual(await page.evaluate(() => SubjApp.attempts().map(r=>[r.correct,r.graded,r.subjPending])),[[2,3,0]]);
  await page.click('nav [data-view=wrong]');
  assert.equal(await page.locator('.q').count(),1);
  await page.click('#Q_Q1 [data-k=B]');
  await page.reload();
  assert.equal(await page.locator('.q').count(),0);
  assert.ok(await page.isDisabled('#btnSettle'));
  await page.click('nav [data-view=stats]');
  assert.equal(await page.locator('.attrlegend span').count(),1);
  assert.ok((await page.locator('.trend i').first().boundingBox()).height>0);
  assert.equal(await page.evaluate(() => JSON.stringify(localStorage)),before);

  await open(practice);
  await page.click('[data-mode=exam]');
  assert.equal(await page.isVisible('#Q_Q1 .reveal'),false);
  await page.click('#Q_Q1 [data-k=B]');
  await page.click('#Q_Q2 [data-k=B]');
  await page.click('#btnSettle2');
  await page.click('#Q_Q3 [data-m=bad]');
  await page.click('#Q_Q3 [data-m=bad]');
  assert.equal(await page.evaluate(() => SubjApp.wrongBook().Q3.n),1);
  await page.click('#Q_Q3 [data-m=ok]');
  assert.deepEqual(await page.evaluate(() => SubjApp.attempts().map(r=>[r.mode,r.correct,r.graded])),[['开卷',2,3],['闭卷',2,3]]);
  assert.equal(await page.evaluate(() => JSON.stringify(localStorage)),before);

  await open('练习系统/封存设置.html');
  await page.click('[data-year="2024"]');
  await page.reload();
  assert.equal(await page.getAttribute('[data-year="2024"]','aria-pressed'),'true');
  const counts=await page.evaluate(()=>window.YEAR_COUNTS);
  for(const [prefix,name] of [['','数构'],['组原_','组原'],['OS_','OS'],['网络_','网络']]) {
    await open('练习系统/'+prefix+'index.html');
    const found=await page.evaluate(()=>({
      all:SubjApp.allData().reduce((out,q)=>{if(q.exam)out[q.exam]=(out[q.exam]||0)+1;return out;},{}),
      visible:SubjApp.pool({type:'exam'}).filter(q=>+q.exam===2024).length
    }));
    assert.deepEqual(found.all,Object.fromEntries(Object.entries(counts).map(([year,c])=>[year,c[name]])));
    assert.equal(found.visible,0);
  }
  // 验证各科综合题的类型别名也有自评区，不保存练习内容。
  const checked=await page.evaluate(() => {
    const expected=SubjApp.allData().filter(q=>q.type!=='choice');
    const sample=expected.find(q=>!q.exam && !q.fig && !q.figA);
    const root=document.createElement('div');
    root.id='test-subjective';document.body.appendChild(root);
    const demo=SubjApp.mount({root:'#test-subjective',scope:{type:'chapter',ch:-100}});
    demo.state.items=[sample];demo.render();
    return {count:expected.length,buttons:root.querySelectorAll('.selfmark button').length};
  });
  assert.ok(checked.count>0);
  assert.equal(checked.buttons,2);
  assert.deepEqual(errors,[]);
  await context.close();
  console.log('通过：45 组循环队列参数、练习与闭卷、自评、错题重做、四科年份过滤及演示存储隔离');
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try {await test(browser);} finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
