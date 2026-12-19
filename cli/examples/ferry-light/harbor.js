"use strict";

// An opaque, repeatable print at 1200 × 750. Only the light changes.
function paintHarbor(c, light) {
  let seed = 2027;
  function noise() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function tone(a, b) {
    const channels = [16, 8, 0].map(shift => {
      const night = (a >> shift) & 255;
      return Math.round(night + (((b >> shift) & 255) - night) * light);
    });
    return "rgb(" + channels.join(",") + ")";
  }
  function fill(path, color) {
    c.fillStyle = color;
    c.fill(new Path2D(path));
  }
  function ink(path, color, width = 3) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke(new Path2D(path));
  }
  function box(x, y, width, height, color) {
    c.fillStyle = color;
    c.fillRect(x, y, width, height);
  }
  function disc(x, y, radius, color) {
    c.beginPath();
    c.arc(x, y, radius, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
  }
  function wash(y1, y2, colors) {
    const gradient = c.createLinearGradient(0, y1, 0, y2);
    colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
    box(0, y1, 1200, y2 - y1, gradient);
  }
  const foam = tone(0x9cacc3, 0xffefc6);
  const dark = tone(0x06192d, 0x102c45);
  const shadow = tone(0x162940, 0x234965);
  const ember = tone(0x71313c, 0xf04425);

  wash(0, 440, [
    tone(0x081732, 0xff7c62), tone(0x142650, 0xffbf75), tone(0x3b3d69, 0xffe8ac)
  ]);
  const sunY = 165 + light * 60;
  const sunX = 740 + (1 - light) * 155;
  disc(sunX, sunY, 148, tone(0x7d8db6, 0xffefb5));
  disc(sunX, sunY, 140, tone(0xbbcfe6, 0xfff9d8));
  const cloud = tone(0x28385d, 0xffdab2);
  fill("M-10 172Q26 142 120 146Q178 114 242 136Q306 129 355 155L462 160L281 168H-10Z", cloud);
  fill("M925 105L986 93Q1021 67 1098 77Q1130 55 1210 57V105Z", cloud);
  fill("M381 286L505 276Q558 239 621 258Q649 249 704 261L768 265L630 273L583 286Z", cloud);
  fill("M678 305L785 292Q852 262 917 279L1035 293L943 304Z", cloud);
  for (let i = 0; i < 34; i++) {
    box(noise() * 1200, 192 + noise() * 198, 18 + noise() * 136, noise() * 4, cloud);
  }
  fill("M0 380L95 369L198 389L344 353L367 358L460 326L527 352L580 350L658 380L750 365L970 418L1200 352V445H0Z",
    tone(0x2c3e62, 0xe68970));
  fill("M0 322L63 334L92 356L156 360L249 409L327 402L374 391L452 420L497 424L520 443H0Z",
    tone(0x183457, 0xa95d61));
  fill("M0 337L88 381L140 383L190 413L230 415L268 447H0Z", shadow);
  wash(434, 750, [tone(0x194560, 0x55a4a8), tone(0x163054, 0x116981), dark]);
  for (let i = 0; i < 550; i++) {
    const z = noise();
    const x = noise() * 1200;
    const length = (6 + noise() * 115) * (.35 + z);
    box(x, 434 + 316 * z, length, 1 + z * 3,
      noise() > .5 ? "rgba(3,24,60,.29)" : "rgba(255,239,182,.26)");
  }
  for (let i = 0; i < 81; i++) {
    const z = noise();
    const length = 10 + noise() * 85;
    box(740 + (noise() - .5) * (165 + z * 180) - length / 2, 434 + 270 * z, length, 1 + noise() * 5, foam);
  }

  // Headland and the tower on the point.
  fill("M740 476L794 452L814 419L886 398L928 352L972 340L1043 351L1079 377L1120 355L1210 317V515L1072 547L921 497Z", dark);
  fill("M752 473L799 446L814 418L888 396L926 355L967 334L1045 349L1074 370L961 363L949 396L889 405L862 442L802 463Z", ember);
  fill("M894 407L922 400L890 461L838 472ZM974 378L998 373L965 460L923 463ZM1074 383L1146 352L1101 467L997 469Z", shadow);
  for (let i = 0; i < 17; i++) {
    const x = 1064 + i * 9;
    const height = 24 + noise() * 78;
    const y = 375 - (x - 1064) * .32;
    fill("M" + x + " " + (y - height) + "l16 " + height + "h-32Z", dark);
  }
  fill("M963 179H1009L1032 353H937Z", foam);
  fill("M996 182H1009L1032 353H1008Z", tone(0x5d6682, 0xeab09a));
  fill("M957 222H1015L1020 262H951ZM946 303H1025L1032 353H937Z", ember);
  box(953, 166, 66, 17, dark);
  box(966, 121, 40, 46, dark);
  box(971, 126, 13, 33, "#fff28e");
  box(989, 126, 12, 33, "#ffba59");
  fill("M952 121L986 91L1020 121Z", ember);
  box(984, 74, 4, 25, dark);
  disc(986, 76, 5, dark);
  box(978, 198, 10, 17, dark);
  box(977, 275, 12, 17, dark);
  box(974, 321, 19, 32, dark);
  ink("M946 165V146H1026V165M955 146V166M1017 146V166", dark, 4);
  box(1021, 319, 59, 43, foam);
  fill("M1014 324L1031 299H1063L1089 324Z", ember);
  box(1041, 332, 12, 30, dark);

  // A small packet ferry. Keep the main lights clear against the hull.
  fill("M174 548H197L219 564H593L639 532L598 611H203Z", dark);
  fill("M198 583H610L593 612H207Z", ember);
  fill("M176 541H270L306 551H583L642 523L636 545L587 568H184Z", foam);
  fill("M248 540V504H304V469H353V450H387V480H475V447H555L541 488H565V540Z", foam);
  box(271, 490, 285, 17, dark);
  box(294, 478, 174, 10, ember);
  box(347, 437, 50, 43, ember);
  box(345, 432, 54, 12, dark);
  box(472, 441, 91, 8, dark);
  box(502, 386, 4, 57, dark);
  box(481, 406, 45, 4, dark);
  fill("M501 382L455 392L501 400Z", ember);
  box(249, 538, 334, 8, dark);
  for (let i = 0; i < 11; i++) box(264 + i * 27, 513, 17, 17, dark);
  for (let i = 0; i < 3; i++) box(483 + i * 22, 456, 15, 16, dark);
  for (let i = 0; i < 5; i++) disc(484 + i * 21, 579, 4, foam);
  fill("M0 590L55 600L119 596L196 607L450 604L565 598L611 581L635 587L608 590L660 606L580 601L510 613L271 616L157 622L83 609L19 616Z", foam);
  for (let i = 0; i < 42; i++) {
    box(70 + noise() * 602, 607 + noise() * 59, 9 + noise() * 116, 1 + noise() * 3, foam);
  }
  for (const [x, y, size] of [[753,115,1],[729,178,.5],[811,162,.45],[831,98,.35],[871,225,.32]]) {
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    fill("M-49 -12Q-12 -13 0 3Q14 -23 52 -24Q17 -15 3 14L-3 15Q-15 -1 -49 -12", dark);
    c.restore();
  }

  // Printed grain. Reuse a small pattern so changing the slider stays quick.
  if (!paintHarbor.paper) {
    const tile = document.createElement("canvas");
    tile.width = tile.height = 180;
    const paper = tile.getContext("2d");
    for (let i = 0; i < 10500; i++) {
      paper.fillStyle = noise() > .5 ? "#fff2ca13" : "#2d101310";
      paper.fillRect(noise() * 180, noise() * 180, 1.2, 1.5);
    }
    paintHarbor.paper = c.createPattern(tile, "repeat");
  }
  box(0, 0, 1200, 750, paintHarbor.paper);
}
