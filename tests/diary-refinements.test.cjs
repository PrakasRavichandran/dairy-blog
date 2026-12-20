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
for(const art of ['/images/diary-hud-core.svg','motion:hex','motion:turbine','motion:diamond','motion:coil','motion:orbit']){
 assert.doesNotThrow(()=>ctx.module.exports.validateProfile({...p,footerArt:art}));assert.ok(motion.includes(art));
}
assert.throws(()=>ctx.module.exports.validateProfile({...p,footerArt:'/images/music.jpg'}));
assert.ok(p.nav.some(x=>x.label==='Dashboard'&&x.url==='/admin/'));assert.ok(!p.nav.some(x=>x.url==='/contact/'));
assert.ok(!p.activity[0].image);assert.deepEqual(p.socials.slice(0,5).map(x=>x.label),['GitHub','LinkedIn','X','Instagram','Email']);
assert.match(layout,/id="contact"/);assert.match(layout,/footer-motion\.js\?v=11/);assert.match(studio,/window\.DiaryMotion\.render/);
assert.ok(!read('index.html').includes('↗'));assert.ok(!read('_includes/diary-activity.html').includes('↗'));
assert.equal(JSON.parse(read('vercel.json')).redirects[0].destination,'/#contact');
console.log('PASS: fit, 15 static background choices, 6 motion variants, Dashboard/contact, portfolio activity, social ordering and schema.');
