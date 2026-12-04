// Gaya bersama formulir langkah-per-langkah (HP dulu): /daftar dan /lahan/baru.
// Font 16px di input supaya HP tidak zoom otomatis saat mengetik.
export const WIZ_CSS = `
html,body{background:#0a0a0a}
.wz{--bg:#0a0a0a;--card:#141413;--line:#2a2a28;--txt:#f4f4f0;--mut:#9a9a96;--acc:#5db26f;min-height:100vh;background:var(--bg);color:var(--txt);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;font-size:16px;line-height:1.5;padding:0 16px 120px;max-width:720px;margin:0 auto}
.wz .hero{padding:22px 0 6px}.wz .logo{font-weight:800;line-height:.95;font-size:18px;letter-spacing:-.02em;margin-bottom:14px}
.wz h1{font-family:Anton,Impact,"Arial Narrow",sans-serif;font-weight:400;font-size:34px;line-height:1.05;margin:0 0 10px;letter-spacing:.01em}
.wz .hero p{color:#c4c4be;margin:0;font-size:15px}
.wz .prog{position:sticky;top:0;z-index:5;background:var(--bg);padding:12px 0 8px}
.wz .prog .bar{height:6px;border-radius:9px;background:#24352a;overflow:hidden}.wz .prog .bar i{display:block;height:100%;background:var(--acc);transition:width .3s}
.wz .prog .lb{display:flex;justify-content:space-between;font-size:13px;color:var(--mut);margin-top:6px}
.wz section{background:var(--card);border:1px solid var(--line);border-radius:6px 18px 6px 18px;padding:16px;margin-top:12px}
.wz h2{font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:var(--mut);margin:0 0 12px}
.wz h3{font-size:20px;margin:0 0 4px}
.wz label{display:flex;flex-direction:column;gap:5px;font-size:13px;color:var(--mut);margin-bottom:12px}
.wz input,.wz select,.wz textarea{width:100%;box-sizing:border-box;min-height:48px;padding:12px;border-radius:12px;border:1px solid var(--line);background:#0f0f0e;color:var(--txt);font:inherit;font-size:16px}
.wz textarea{min-height:96px}
.wz select option{color:#111}
.wz .g2{display:grid;gap:0 10px;grid-template-columns:1fr 1fr}.wz .g3{display:grid;gap:0 10px;grid-template-columns:1fr 1fr 1fr}
@media(max-width:560px){.wz .g3,.wz .g2{grid-template-columns:1fr}}
.wz .chips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}
.wz .chips button,.wz .ghost,.wz .mini{border:1px solid var(--line);background:#0f0f0e;color:var(--txt);border-radius:999px;padding:11px 16px;font:inherit;font-size:15px;cursor:pointer;min-height:44px}
.wz .chips button.on{background:var(--acc);border-color:var(--acc);color:#08150b;font-weight:700}
.wz .mini{padding:6px 12px;font-size:13px;min-height:0}
.wz .list{display:flex;flex-direction:column;gap:8px}
.wz .opt{text-align:left;border:1px solid var(--line);background:#0f0f0e;color:var(--txt);border-radius:14px;padding:14px;font:inherit;cursor:pointer}
.wz .opt.on{border-color:var(--acc);background:rgba(93,178,111,.12)}
.wz .opt small{display:block;color:var(--mut);font-size:13px}
.wz .card{border:1px solid var(--line);border-radius:14px;padding:12px;margin-bottom:10px;background:#0f0f0e}
.wz .card .top{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:13px;color:var(--mut)}
.wz .x{border:0;background:none;color:var(--mut);font-size:15px;cursor:pointer;padding:4px 8px}
.wz .mut{color:var(--mut);font-size:14px}
.wz .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.wz .big{width:100%;min-height:56px;border-radius:14px;border:1px solid var(--acc);background:rgba(93,178,111,.12);color:var(--txt);font:inherit;font-size:17px;font-weight:700;cursor:pointer}
.wz .foto{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px;margin-top:10px}
.wz .foto>div{border:1px solid var(--line);border-radius:12px;overflow:hidden;padding-bottom:6px}.wz .foto>div.sampul{border-color:var(--acc)}
.wz .foto img{width:100%;height:110px;object-fit:cover;display:block}
.wz .foto input{border:0;border-radius:0;border-bottom:1px solid var(--line);font-size:14px;min-height:40px;padding:8px}
.wz .foto .row{padding:6px 6px 0}
.wz .sum{display:grid;grid-template-columns:130px 1fr;gap:6px 12px;font-size:15px}.wz .sum span{color:var(--mut)}
@media(max-width:420px){.wz .sum{grid-template-columns:1fr}.wz .sum span{margin-top:6px}}
.wz .nav{position:fixed;left:0;right:0;bottom:0;z-index:10;background:rgba(10,10,10,.96);border-top:1px solid var(--line);padding:10px 16px calc(10px + env(safe-area-inset-bottom))}
.wz .nav .in{max-width:720px;margin:0 auto;display:flex;gap:10px}
.wz .nav button{flex:1;min-height:52px;border-radius:14px;font:inherit;font-size:17px;font-weight:700;cursor:pointer;border:1px solid var(--line);background:#141413;color:var(--txt)}
.wz .nav button.go{background:var(--acc);border-color:var(--acc);color:#08150b}
.wz .nav button:disabled{opacity:.5}
.wz .err{margin-top:12px;padding:12px;border-radius:12px;border:1px solid #e05545;color:#ff8a80;font-size:15px}
.wz .ok{padding:14px;border-radius:14px;border:1px solid var(--acc);background:rgba(93,178,111,.12)}
.wz .hp-trap{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}
.wz .draft{font-size:13px;color:var(--mut);margin-top:8px}.wz .draft button{background:none;border:0;color:var(--acc);font:inherit;cursor:pointer;text-decoration:underline}
`
