const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const p=JSON.parse(read('_data/diary.json')),style=read('diary-design.css'),studio=read('admin/studio.js'),motion=read('footer-motion.js'),layout=read('_layouts/default.html');
const ctx={require,Buffer,process,URL,AbortSignal,console,module:{exports:{}}};vm.createContext(ctx);vm.runInContext(read('api/admin.js')+'\nmodule.exports.validateProfile=validateProfile;',ctx);
for(const fit of ['cover','contain'])assert.doesNotThrow(()=>ctx.module.exports.validateProfile({...p,cardFit:fit}));
assert.equal(p.cardFit,'cover');assert.match(style,/data-fit=cover\] \.featured \.entry-card:first-child \.entry-photo/);
for(const pattern of ['none','custom','circuit','nautical','reactor','electric','ai','doodle','paper','grid','hex','stars','contours','waves','dots']){
 assert.doesNotThrow(()=>ctx.module.exports.validateProfile({...p,backgroundStyle:pattern}));assert.ok(style.includes('data-pattern='+pattern));
}
assert.throws(()=>ctx.module.exports.validateProfile({...p,backgroundStyle:'jarvis'}));
for(const art of ['/images/diary-hud-round-core.svg','/images/diary-hud-core.svg','/images/reactor-triangle-shell.svg','/images/reactor-neural-shell.svg']){
 assert.doesNotThrow(()=>ctx.module.exports.validateProfile({...p,footerArt:art}));assert.ok(motion.includes(art));
}
assert.throws(()=>ctx.module.exports.validateProfile({...p,footerArt:'/images/music.jpg'}));
const brands=JSON.parse(read('_data/reactors.json'));assert.equal(brands.length,4);
for(const brand of brands){assert.ok(read(brand.logo.slice(1)).includes('<svg'));assert.ok(read(brand.favicon.slice(1)).includes('<svg'))}
assert.doesNotThrow(()=>ctx.module.exports.validateProfile({...p,footerReactorText:'CAPTAIN',footerReactorLink:'https://example.com',footerReactorSound:false}));
assert.throws(()=>ctx.module.exports.validateProfile({...p,footerReactorText:'x'.repeat(29)}));
assert.throws(()=>ctx.module.exports.validateProfile({...p,footerReactorLink:'javascript:alert(1)'}));
assert.throws(()=>ctx.module.exports.validateProfile({...p,footerReactorSound:'true'}));
assert.ok(p.nav.some(x=>x.label==='Dashboard'&&x.url==='/admin/'));assert.ok(!p.nav.some(x=>x.url==='/contact/'));
assert.ok(!p.activity[0].image);assert.deepEqual(p.socials.slice(0,5).map(x=>x.label),['GitHub','LinkedIn','X','Instagram','Email']);
assert.match(layout,/id="contact"/);assert.match(layout,/footer-motion\.js\?v=13/);assert.match(studio,/window\.DiaryMotion\.render/);
assert.ok(!read('index.html').includes('↗'));assert.ok(!read('_includes/diary-activity.html').includes('↗'));
assert.equal(JSON.parse(read('vercel.json')).redirects[0].destination,'/#contact');
console.log('PASS: fit, 15 static background choices, 4 motion variants, Dashboard/contact, portfolio activity, social ordering and schema.');
