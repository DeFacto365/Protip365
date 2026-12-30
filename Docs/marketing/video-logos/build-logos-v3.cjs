const fs = require('fs');
const path = require('path');
const opentype = require('/tmp/protip365-logo-tools/node_modules/opentype.js');
const sharp = require('/Users/jacquesbolduc/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const root = path.resolve(__dirname, '../../..');
const source = fs.readFileSync(path.join(root, 'app/assets/logo.svg'), 'utf8');
const mark = source.match(/<path d="([^"]+)"/)[1];
const font = opentype.parse(fs.readFileSync(path.join(root, 'app/node_modules/@expo-google-fonts/work-sans/600SemiBold/WorkSans_600SemiBold.ttf')));
const initial = font.getPath('ProTip365', 0, 0, 100);
const bb = initial.getBoundingBox();
const size = 100 * 440 / (bb.x2 - bb.x1);
const lettering = font.getPath('ProTip365', 0, 0, size);
const b = lettering.getBoundingBox();
const name = `<g transform="translate(${512-(b.x1+b.x2)/2} ${842-b.y2})">${lettering.toSVG(4).replace(/<path /, '<path fill="currentColor" ')}</g>`;
(async () => {
  for (const [variant,bg,fg,border] of [
    ['sage','#8A9C7D','#FBFAF6',false],
    ['white','#FFFFFF','#8A9C7D',true],
    ['transparent','none','#8A9C7D',true]
  ]) {
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="4096" height="4096" viewBox="0 0 1024 1024" role="img" aria-label="ProTip365"><title>ProTip365 video logo — ${variant}</title><rect x="32" y="32" width="960" height="960" rx="240" fill="${bg}"${border?' stroke="#8A9C7D" stroke-width="8"':''}/><g fill="${fg}" color="${fg}"><path d="${mark}" transform="translate(262 190) scale(${500/26.224}) translate(-9.616 -18.48)"/>${name}</g></svg>`;
    fs.writeFileSync(path.join(__dirname,`protip365-video-logo-${variant}-v3.svg`),svg);
    await sharp(Buffer.from(svg)).png().toFile(path.join(__dirname,`protip365-video-logo-${variant}-v3-4096.png`));
    await sharp(Buffer.from(svg)).resize(768,768).png().toFile(path.join(__dirname,`preview-${variant}-v3.png`));
    const {data,info}=await sharp(Buffer.from(svg)).resize(1024,1024).raw().toBuffer({resolveWithObject:true});
    console.log(variant,{channels:info.channels,cornerAlpha:data[3],centerRGBA:Array.from(data.subarray((512*1024+512)*4,(512*1024+512)*4+4))});
  }
})();
