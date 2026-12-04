// Gaya halaman profil publik subak (/profil). Font dari app/profil/layout.tsx.
export const PROFIL_CSS = `
html,body{background:#f4efe4}
.pp{--bg:#f4efe4;--card:#fffdf8;--ink:#1d2618;--ink2:#3b4334;--mut:#6d7263;--line:#e3dccb;--soft:#f0eadc;--g:#2f6b3a;--gbtn:#2f6b3a;--leaf:#7aa84f;--gold:#c79a3b;--w:#3c8fb0;
  min-height:100vh;background:var(--bg);color:var(--ink);font-family:var(--f-pop),system-ui,sans-serif;font-size:15px;line-height:1.6}
.pp *{box-sizing:border-box}
.pp[data-theme=dark]{--bg:#10150d;--card:#182014;--ink:#ebe8dd;--ink2:#cfd2c3;--mut:#9ca191;--line:#2a3424;--soft:#212b1c;--g:#8cc46f;--gold:#d9b05a;color-scheme:dark}
@media(prefers-color-scheme:dark){.pp:not([data-theme=light]){--bg:#10150d;--card:#182014;--ink:#ebe8dd;--ink2:#cfd2c3;--mut:#9ca191;--line:#2a3424;--soft:#212b1c;--g:#8cc46f;--gold:#d9b05a;color-scheme:dark}}
.pp .bhs{display:inline-flex;border:1px solid var(--line);border-radius:999px;overflow:hidden}
.pp .bhs button,.pp .tema{border:0;background:transparent;color:inherit;font:inherit;font-size:12px;font-weight:600;padding:5px 9px;cursor:pointer}
.pp .bhs button.on{background:var(--gbtn);color:#fff}
.pp .tema{font-size:16px;padding:4px 6px}
.pp .site.terang .bhs{border-color:rgba(255,255,255,.5)}.pp .site.terang .tema,.pp .site.terang .bhs button{color:#fff}
@media(max-width:520px){.pp .hpSembunyi{display:none}}
.pp a{color:inherit}
.pp .mut{color:var(--mut)}
.pp .top{display:flex;justify-content:space-between;align-items:center;padding:14px 20px;max-width:1120px;margin:0 auto}
.pp .brand{font-family:var(--f-anton);font-size:19px;line-height:.92;letter-spacing:.02em;text-decoration:none}
.pp .pill{border:1px solid var(--ink);border-radius:999px;padding:8px 16px;font-size:13px;font-weight:600;text-decoration:none;background:transparent;cursor:pointer;font-family:inherit;color:var(--ink)}
.pp .pill.isi{background:var(--gbtn);border-color:var(--gbtn);color:#fff}
.pp .wrap{max-width:1120px;margin:0 auto;padding:0 20px 60px}
.pp .eyebrow{text-transform:uppercase;letter-spacing:.14em;font-size:12px;font-weight:600;color:var(--g);margin:24px 0 6px}
.pp .judul{font-family:var(--f-anton);font-weight:400;font-size:clamp(40px,8vw,76px);line-height:.98;margin:0 0 14px;letter-spacing:.005em;text-transform:uppercase}
.pp .lead{font-family:var(--f-lora);font-size:18px;max-width:640px;color:var(--ink2)}
.pp .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:18px;margin-top:30px}
.pp .kartu{background:var(--card);border:1px solid var(--line);border-radius:6px 22px 6px 22px;overflow:hidden;text-decoration:none;display:block;transition:transform .2s}
.pp .kartu:hover{transform:translateY(-3px)}
.pp .kartu .img{height:170px;background:linear-gradient(135deg,#2f6b3a,#7aa84f) center/cover;display:flex;align-items:center;justify-content:center}
.pp .kartu .img span{font-family:var(--f-anton);font-size:54px;color:rgba(255,255,255,.85)}
.pp .kartu .isi{padding:14px 16px 16px;display:flex;flex-direction:column;gap:2px}
.pp .kartu small{text-transform:uppercase;letter-spacing:.1em;font-size:11px;color:var(--g);font-weight:600}
.pp .kartu b{font-size:19px;line-height:1.25}

/* menu situs */
.pp .site{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 20px;max-width:1120px;margin:0 auto}
.pp .site .logo{display:flex;background:#fff;border-radius:12px;padding:3px}
.pp .site .logo img{width:52px;height:52px;object-fit:contain;display:block}
.pp .site nav{display:flex;gap:14px;align-items:center;font-size:14px;font-weight:500}
.pp .site nav a{text-decoration:none;color:var(--mut)}
.pp .site nav a.on{color:var(--ink);border-bottom:2px solid var(--g);padding-bottom:2px}
.pp .site nav a.masuk{border:1px solid currentColor;border-radius:999px;padding:6px 14px;color:var(--ink)}
.pp .site.terang nav a{color:rgba(255,255,255,.85)}.pp .site.terang nav a.on{color:#fff;border-color:#cfe3a6}.pp .site.terang nav a.masuk{color:#fff}
.pp .site .logo{flex:none}
@media(max-width:420px){.pp .site{padding:10px 14px}.pp .site nav{gap:8px;font-size:13px}.pp .site nav a.masuk{padding:5px 10px}.pp .site .logo img{width:44px;height:44px}}
.pp .cariSubak{width:100%;margin-top:24px;padding:14px 16px;border-radius:14px;border:1px solid var(--line);background:var(--card);font:inherit;font-size:16px;color:var(--ink)}
.pp .kabGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}
.pp .kab{position:relative;display:flex;flex-direction:column;gap:2px;background:var(--card);border:1px solid var(--line);border-radius:6px 22px 6px 22px;padding:16px 44px 16px 18px;text-decoration:none}
.pp .kab b{font-family:var(--f-anton);font-weight:400;font-size:26px;line-height:1.05;text-transform:uppercase}
.pp .kab span{font-size:14px;color:var(--g);font-weight:600}.pp .kab small{font-size:12px;color:var(--mut)}
.pp .kab i{position:absolute;right:18px;top:50%;transform:translateY(-50%);font-style:normal;font-size:20px;color:var(--g)}
.pp .filter{display:flex;gap:8px;flex-wrap:wrap;margin-top:18px}
.pp .filter button{border:1px solid var(--line);background:var(--card);border-radius:999px;padding:8px 14px;font:inherit;font-size:14px;cursor:pointer;color:var(--ink)}
.pp .filter button.on{background:var(--gbtn);border-color:var(--gbtn);color:#fff}
.pp .kartu .img{position:relative}
.pp .kartu .img em{position:absolute;left:10px;bottom:10px;font-style:normal;font-size:12px;font-weight:600;color:#fff;border-radius:999px;padding:3px 10px}

/* hero */
.pp .hero{position:relative;min-height:62vh;display:flex;align-items:flex-end;color:#fff;background:#24401f center/cover}
.pp .hero:before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,20,8,.15) 0%,rgba(10,20,8,.25) 40%,rgba(10,20,8,.82) 100%)}
.pp .hero.polos{background:radial-gradient(ellipse at 20% 0%,#5f8f3c 0%,#24401f 60%,#152812 100%)}
.pp .hero.polos:after{content:"";position:absolute;inset:0;opacity:.18;background:repeating-linear-gradient(170deg,transparent 0 38px,rgba(255,255,255,.5) 38px 40px)}
.pp .hero .site{position:absolute;top:0;left:0;right:0;z-index:2;max-width:none}
.pp .hero .in{position:relative;z-index:2;max-width:1120px;width:100%;margin:0 auto;padding:110px 20px 34px}
.pp .hero .eyebrow{color:#cfe3a6}
.pp .hero .judul{color:#fff;text-shadow:0 2px 24px rgba(0,0,0,.35)}
.pp .badges{display:flex;gap:8px;flex-wrap:wrap}
.pp .badge{border:1px solid rgba(255,255,255,.6);border-radius:999px;padding:5px 12px;font-size:13px;backdrop-filter:blur(6px);background:rgba(255,255,255,.08)}
.pp .badge.org{background:var(--leaf);border-color:var(--leaf);color:#11200b;font-weight:600}
.pp .pratinjau{background:#fff3c4;color:#5b4500;text-align:center;padding:9px 14px;font-size:13px;font-weight:500}

/* angka */
.pp .angka{display:flex;flex-wrap:wrap;gap:1px;background:var(--line);border:1px solid var(--line);border-radius:6px 22px 6px 22px;overflow:hidden;margin:-30px 0 0;position:relative;z-index:3}
.pp .angka>div{background:var(--card);padding:16px 18px;flex:1 1 140px}
.pp .angka b{display:block;font-family:var(--f-anton);font-weight:400;font-size:32px;line-height:1.05;color:var(--g)}
.pp .angka span{font-size:12px;color:var(--mut);text-transform:uppercase;letter-spacing:.08em}

/* tab */
.pp .tabs{display:flex;gap:6px;margin:28px 0 20px;border-bottom:1px solid var(--line);position:sticky;top:0;background:var(--bg);z-index:10;padding-top:8px}
.pp .tabs button{border:0;background:none;padding:12px 16px;font:inherit;font-weight:600;color:var(--mut);cursor:pointer;border-bottom:3px solid transparent;margin-bottom:-1px}
.pp .tabs button.on{color:var(--ink);border-color:var(--g)}

.pp .dua{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:22px}
@media(max-width:860px){.pp .dua{grid-template-columns:1fr}}
.pp .kotak{background:var(--card);border:1px solid var(--line);border-radius:6px 22px 6px 22px;padding:20px 22px;margin-bottom:22px}
.pp h2{font-size:12px;text-transform:uppercase;letter-spacing:.14em;color:var(--g);margin:0 0 12px;font-weight:700;display:flex;align-items:center;gap:8px}
.pp h2:before{content:"";width:16px;height:3px;background:var(--gold);border-radius:2px}
.pp .cerita{font-family:var(--f-lora);font-size:18px;line-height:1.75;white-space:pre-line;margin:0}
.pp .cerita.kutip{font-style:italic;border-left:3px solid var(--gold);padding-left:16px}
.pp .kosong{color:var(--mut);font-style:italic;font-size:14px}
.pp .fakta{display:grid;grid-template-columns:auto 1fr;gap:8px 14px;font-size:14px}
.pp .fakta span{color:var(--mut)}
.pp .orang{display:flex;flex-direction:column;gap:10px}
.pp .orang>div{display:flex;gap:12px;align-items:center}
.pp .ava{width:40px;height:40px;border-radius:50%;background:var(--soft);color:var(--g);display:flex;align-items:center;justify-content:center;font-weight:700;flex:none}
.pp .orang small{display:block;color:var(--mut);font-size:12px;line-height:1.3}
.pp .kompas{display:grid;grid-template-columns:1fr 1fr 1fr;grid-template-rows:auto auto auto;gap:6px;text-align:center;font-size:13px}
.pp .kompas div{background:var(--soft);border-radius:10px;padding:8px 6px}
.pp .kompas small{display:block;font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--g);font-weight:700}
.pp .kompas .u{grid-column:2}.pp .kompas .b{grid-column:1;grid-row:2}.pp .kompas .t{grid-column:3;grid-row:2}.pp .kompas .s{grid-column:2;grid-row:3}
.pp .kompas .c{grid-column:2;grid-row:2;background:var(--gbtn);color:#fff;display:flex;align-items:center;justify-content:center;font-family:var(--f-anton);font-size:15px}
.pp .galeri{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px}
.pp .galeri figure{margin:0;border-radius:12px;overflow:hidden;background:var(--soft);cursor:zoom-in}
.pp .galeri img{width:100%;height:150px;object-fit:cover;display:block}
.pp .galeri figcaption{font-size:12px;padding:6px 8px;color:var(--mut)}
.pp .lb{position:fixed;inset:0;background:rgba(0,0,0,.88);z-index:50;display:flex;align-items:center;justify-content:center;padding:20px;cursor:zoom-out}
.pp .lb img{max-width:100%;max-height:85vh;border-radius:8px}

/* data lahan */
.pp .peta{height:440px;border-radius:6px 22px 6px 22px;overflow:hidden;border:1px solid var(--line)}
@media(max-width:600px){.pp .peta{height:340px}}
.pp .legend{display:flex;gap:12px;flex-wrap:wrap;font-size:12px;color:var(--mut);margin:10px 0 0}
.pp .legend i{display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:5px;vertical-align:-1px}
.pp .bar{display:flex;height:14px;border-radius:9px;overflow:hidden;background:var(--soft);margin:6px 0 12px}
.pp .baris{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid var(--line);font-size:14px}
.pp .baris:last-child{border:0}
.pp .baris b{font-weight:600}
.pp .note{font-size:12px;color:var(--mut);margin-top:10px}

.pp .ajak{background:var(--gbtn);color:#fff;border-radius:6px 26px 6px 26px;padding:28px 26px;display:flex;justify-content:space-between;align-items:center;gap:18px;flex-wrap:wrap;margin-top:10px}
.pp .ajak h3{font-family:var(--f-anton);font-weight:400;font-size:30px;line-height:1.05;margin:0 0 4px;text-transform:uppercase}
.pp .ajak p{margin:0;opacity:.85}
.pp .ajak .pill{border-color:#fff;color:#fff}
.pp .ajak .pill.isi{background:#fff;color:var(--gbtn);border-color:#fff}
.pp footer{text-align:center;font-size:12px;color:var(--mut);padding:26px 20px 40px}
`
