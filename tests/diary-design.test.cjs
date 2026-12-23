const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const profile=JSON.parse(read('_data/diary.json')),css=read('diary-design.css'),studio=read('admin/studio.js'),api=read('api/admin.js');
const ctx={require,Buffer,process,URL,AbortSignal,console,module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(api+'\nmodule.exports.validateProfile=validateProfile;',ctx);
const fonts=[...studio.match(/const fonts=(\[.*?\]);/s)[1].matchAll(/\["([^"]+)","[^"]+"\]/g)].map(x=>x[1]);
assert.ok(fonts.length>=18);for(const font of fonts){assert.doesNotThrow(()=>ctx.module.exports.validateProfile({...profile,bodyFont:font,headingFont:font,navFont:font}));for(const role of ['body','heading','nav'])assert.ok(css.includes('data-'+role+'-font='+font));}
const colors=[...css.matchAll(/--tag-light-color:(#[\da-f]+);--tag-dark-color:(#[\da-f]+)/g)];
assert.equal(colors.length,11);assert.equal(new Set(colors.map(x=>x[1])).size,11);assert.equal(new Set(colors.map(x=>x[2])).size,11);
assert.match(read('_includes/moments.html'),/moment-top[\s\S]+data-tag[\s\S]+moment-symbol/);
assert.match(read('_includes/diary-social.html'),/<\/svg><\/a>/);
assert.match(read('_layouts/default.html'),/diary-design\.css\?v=12/);
assert.match(studio,/diary-design\.css\?v=12/);
assert.match(studio,/preview\.srcdoc/);
const thumbs=JSON.parse(read('_data/diary-thumbnails.json'));for(const [source,target] of Object.entries(thumbs)){assert.ok(source.endsWith('.jpg'));assert.ok(fs.statSync(path.join(__dirname,'..',target.slice(1))).size<150000);}
assert.match(read('_includes/journal-card.html'),/diary-thumbnails\[cover\]/);
assert.match(css,/height:9\.75rem;min-height:9\.75rem;max-height:9\.75rem/);
console.log('PASS: 18 fonts across all font roles, 11 unique category colors, shared production preview, thumbnail assets, fixed grid geometry, icon-only social and timeline markup.');
