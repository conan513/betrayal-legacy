const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ZIP = '/tmp/dropbox.zip';
const OUT = path.resolve(__dirname, '../public/assets');

fs.mkdirSync(`${OUT}/tiles`, { recursive: true });
fs.mkdirSync(`${OUT}/characters`, { recursive: true });
fs.mkdirSync(`${OUT}/events`, { recursive: true });
fs.mkdirSync(`${OUT}/items`, { recursive: true });
fs.mkdirSync(`${OUT}/omens`, { recursive: true });
fs.mkdirSync(`${OUT}/purgatory`, { recursive: true });
fs.mkdirSync(`${OUT}/tokens`, { recursive: true });

function run(cmd) {
  // console.log(cmd);
  execSync(cmd, { stdio: 'inherit' });
}

console.log("=== Processing Room Tiles ===");
run(`unzip -p "${ZIP}" httpcloud3steamusercontentcomugc9563491292082702577ED2908B9488D6C3A6F97246D921EF189737EA3E.jpg > /tmp/raw_tiles.jpg`);
run(`convert /tmp/raw_tiles.jpg -crop 10x7@ +repage -resize 480x480 -quality 85 "${OUT}/tiles/tile_%d.webp"`);
run(`unzip -p "${ZIP}" httpcloud3steamusercontentcomugc9563491292082772817D9ACB0DC05882C1B95FCB6C87110269DF2A0BF4.jpg > /tmp/raw_tiles_back.jpg`);
run(`convert /tmp/raw_tiles_back.jpg -crop 10x7@ +repage -resize 480x480 -quality 85 "${OUT}/tiles/tile_back_%d.webp"`);

console.log("=== Processing Characters ===");
run(`unzip -p "${ZIP}" httpcloud3steamusercontentcomugc95634912920619779702ABE6B7866345EF6928EED5A7DADE326F3CB976.jpg > /tmp/raw_chars.jpg`);
run(`convert /tmp/raw_chars.jpg -crop 7x2@ +repage -resize 540x960 -quality 85 "${OUT}/characters/char_%d.webp"`);
run(`unzip -p "${ZIP}" httpcloud3steamusercontentcomugc956349129206202461E8F365DFA5C5D7896C7AE6460EA8AC9449E06EDA.jpg > /tmp/raw_chars_back.jpg`);
run(`convert /tmp/raw_chars_back.jpg -resize 540x960 -quality 85 "${OUT}/characters/char_back.webp"`);

console.log("=== Processing Events ===");
run(`unzip -p "${ZIP}" httpcloud3steamusercontentcomugc956349129206217792186B208A412A2871ADAC84BDA8535FF6660194A5.jpg > /tmp/raw_events.jpg`);
run(`convert /tmp/raw_events.jpg -crop 10x7@ +repage -resize 360x520 -quality 85 "${OUT}/events/event_%d.webp"`);
run(`unzip -p "${ZIP}" httpcloud3steamusercontentcomugc956349129206223421A8888679CD0FA51D1FD1877E5DF1676CCECACE17.jpg > /tmp/raw_events_back.jpg`);
run(`convert /tmp/raw_events_back.jpg -resize 360x520 -quality 85 "${OUT}/events/event_back.webp"`);

console.log("=== Processing Items ===");
run(`unzip -p "${ZIP}" httpcloud3steamusercontentcomugc9563491292062973320389068502F2B86B85C7F8D0136B6BF329A8E82C.jpg > /tmp/raw_items.jpg`);
run(`convert /tmp/raw_items.jpg -crop 10x4@ +repage -resize 360x520 -quality 85 "${OUT}/items/item_%d.webp"`);
run(`unzip -p "${ZIP}" httpcloud3steamusercontentcomugc956349129206304664C6A51DC90AA5C76817595D40213373C81FAD7A2B.jpg > /tmp/raw_items_back.jpg`);
run(`convert /tmp/raw_items_back.jpg -resize 360x520 -quality 85 "${OUT}/items/item_back.webp"`);

console.log("=== Processing Omens ===");
run(`unzip -p "${ZIP}" httpcloud3steamusercontentcomugc95634912920625312686018F1DDDA64159A029B973A59A7B79A68A302F.jpg > /tmp/raw_omens.jpg`);
run(`convert /tmp/raw_omens.jpg -crop 10x3@ +repage -resize 360x520 -quality 85 "${OUT}/omens/omen_%d.webp"`);
run(`unzip -p "${ZIP}" httpcloud3steamusercontentcomugc956349129206257498CEDE8AC85F520D18B60890A1DD54CB26B9CCFE83.jpg > /tmp/raw_omens_back.jpg`);
run(`convert /tmp/raw_omens_back.jpg -resize 360x520 -quality 85 "${OUT}/omens/omen_back.webp"`);

console.log("=== Processing Purgatory ===");
run(`unzip -p "${ZIP}" httpcloud3steamusercontentcomugc956349129206345438AFF0C5C32DCA6B0FC718283E1D20EF9670D4972B.jpg > /tmp/raw_purgatory.jpg`);
run(`convert /tmp/raw_purgatory.jpg -crop 10x7@ +repage -resize 360x520 -quality 85 "${OUT}/purgatory/purgatory_%d.webp"`);
run(`unzip -p "${ZIP}" httpcloud3steamusercontentcomugc9563491292063778096D082D0D43A9263CBF5234473B8B25FF929CD631.jpg > /tmp/raw_purgatory_back.jpg`);
run(`convert /tmp/raw_purgatory_back.jpg -resize 360x520 -quality 85 "${OUT}/purgatory/purgatory_back.webp"`);

console.log("=== Processing Crests & Tokens ===");
run(`unzip -p "${ZIP}" httpcloud3steamusercontentcomugc957476100390532229E1222A7AE8069B913A201247F0BD26F7A81042DF.png > "${OUT}/tokens/crest_red.png"`);
run(`unzip -p "${ZIP}" httpcloud3steamusercontentcomugc957476100390536127CA42C04722A43C086455CC3163D3B6025926C117.png > "${OUT}/tokens/crest_purple.png"`);
run(`unzip -p "${ZIP}" httpcloud3steamusercontentcomugc957476100390539902CC41CCBDC4C0DA6F0E1CD931F7AA6144BAD855DA.png > "${OUT}/tokens/crest_blue.png"`);
run(`unzip -p "${ZIP}" httpcloud3steamusercontentcomugc957476100390541811BD41D2C2B56C4DC59719128AC15C78FF81EC81F9.png > "${OUT}/tokens/crest_green.png"`);

// Clean up temporary large raws
try {
  run(`rm -f /tmp/raw_*.jpg`);
} catch(e) {}

console.log("=== Asset slicing completed successfully! ===");
