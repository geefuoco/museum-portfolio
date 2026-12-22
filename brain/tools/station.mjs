import { balcony } from "./station/balcony.mjs";
import { furniture } from "./station/furniture.mjs";
import { exhibits } from "./station/exhibits.mjs";
import { width, height, pixels } from "./station/pixels.mjs";
import { room } from "./station/room.mjs";
import { atmosphere, backdrop, decorate, focus, bloom } from "./station/lighting.mjs";
import { writeRgbPng } from "./png.mjs";
function gallery(daylight) {
  room();
  backdrop(daylight);
  decorate(exhibits);
  decorate(furniture, true);
  atmosphere();
  focus();
  bloom();
  return pixels.slice();
}
function save(file, swatches, w, h) {
  const data = Buffer.alloc(w * h * 3);
  swatches.forEach((color, i) => data.writeUIntBE(color, i * 3, 3));
  writeRgbPng("src/render/" + file + ".png", w, h, data);
}
balcony();
const shade = gallery(false);
save("station-shade", shade.subarray(width * 160, width * 240), width, 80);
save("station-gallery", gallery(true), width, height);
