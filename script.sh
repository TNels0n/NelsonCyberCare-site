#!/usr/bin/env bash
set -euo pipefail

if [ ! -f "wrangler.jsonc" ]; then
  echo "Error: Run this script from inside your NelsonCyberCare-site-main folder (where wrangler.jsonc lives)."
  exit 1
fi

echo "Removing duplicate file..."
rm -f tech-help-for-seniors-lincoln-ca.html

echo "Writing .assetsignore..."
cat << 'EOF' > .assetsignore
.git
.github
.gitignore
.dev.vars
.dev.vars.*
.wrangler
.DS_Store
node_modules
src
migrations
package.json
package-lock.json
wrangler.jsonc
README.md
*.sql
*.md
apply-updates.sh
EOF

echo "Updating wrangler.jsonc..."
cat << 'EOF' > wrangler.jsonc
{
  "$schema": "./node_modules/wrangler/config-schema.json",
  "name": "nelsoncybercare",
  "main": "./src/worker.js",
  "compatibility_date": "2026-11-01",
  "observability": {
    "logs": {
      "enabled": true,
      "invocation_logs": true,
      "persist": true
    }
  },
  "assets": {
    "directory": "./",
    "binding": "ASSETS",
    "run_worker_first": ["/admin*", "/api/*"]
  },
  "d1_databases": [
    {
      "binding": "DB",
      "database_name": "nelsoncybercare-cms",
      "database_id": "c4fbbd8e-dfaf-443d-9de2-79772746aee6",
      "migrations_dir": "migrations"
    }
  ],
  "vars": {
    "ADMIN_EMAILS": "t.nelson100107@gmail.com,nelsoncybercare@gmail.com",
    "ACCESS_TEAM_DOMAIN": "https://empty-unit-7466.cloudflareaccess.com",
    "ACCESS_AUD": "a8f01db9ed8569da2a31626f81e572a4333ca1de7b98fcd1006c15a642286d39,d8890296164cd7b6ae45d4f989edc85cd1813a3caa83181ab41cab929721740d"
  }
}
EOF

echo "Writing styles.css..."
cat << 'EOF' > styles.css
:root{
  --bg:#f5f8fa; --surface:#ffffff; --ink:#14232f; --muted:#455a69;
  --brand:#17496b; --accent:#1d6b4a; --accent-ink:#ffffff; --line:#cfdae2;
  --c-basic:#8fc3f5; --c-reg:#4f46c8; --c-prem:#b69cf7;
  --l:40%;
  box-sizing:border-box;
  animation:hue 16s ease-in-out infinite alternate;
}
@media (prefers-color-scheme:dark){
  :root:not([data-theme="light"]){
    --bg:#0f1a22; --surface:#17252f; --ink:#eaf1f5; --muted:#adc0cc;
    --brand:#8cc4e8; --accent:#59c28f; --accent-ink:#06150e; --line:#2c404d;
    --c-reg:#7c72f0; --l:68%;
  }
  :root:not([data-theme="light"]) #glink,
  :root:not([data-theme="light"]) #calopen{color:#8fd0ff}
}
*,*::before,*::after{box-sizing:inherit}
html{scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--ink);font-family:"Atkinson Hyperlegible",Verdana,Tahoma,sans-serif;font-size:1.125rem;line-height:1.65}
.wrap{max-width:62rem;margin:0 auto;padding:0 1.25rem}

header{border-bottom:1px solid var(--line);background:var(--surface)}
header .wrap{display:flex;flex-wrap:wrap;gap:.6rem 1.5rem;align-items:center;justify-content:space-between;padding-top:.9rem;padding-bottom:.9rem}
.logo{font-weight:700;font-size:1.25rem;color:var(--brand);text-decoration:none}
.logo::before{content:"";display:inline-block;width:.75rem;height:.75rem;margin-right:.6rem;transform:rotate(45deg);border-radius:2px;background:linear-gradient(135deg,hsl(var(--h) 95% 60%),hsl(calc(var(--h) + 60) 95% 65%));box-shadow:0 0 10px hsl(var(--h) 95% 60% / .7)}
header a.tel{color:var(--ink);font-weight:700;text-decoration:none}

/* Sticky nav */
.tabs{position:sticky;top:0;z-index:20;background:var(--surface);border-bottom:1px solid var(--line)}
.tabs .wrap{display:flex;gap:.35rem;padding-top:.35rem;padding-bottom:.35rem}
.tabs a{flex:1;text-align:center;min-height:48px;display:flex;align-items:center;justify-content:center;padding:.4rem .5rem;font-weight:700;color:var(--ink);text-decoration:none;border-radius:.5rem;border-bottom:4px solid transparent}
.tabs a:hover{background:var(--bg)}
.tabs a[aria-current]{color:var(--brand);border-bottom-color:hsl(var(--h) 90% 60%)}
.tabs a.cta{background:var(--accent);color:var(--accent-ink)}
.tabs a.cta:hover{filter:brightness(1.08)}
.tabs a.cta[aria-current]{color:var(--accent-ink);box-shadow:0 0 0 3px hsl(var(--h) 90% 60% / .6)}
.tabs a:focus-visible{outline:3px solid var(--brand);outline-offset:-3px}

/* Typography & sections */
h1,h2,h3{line-height:1.2;margin:0 0 .6rem}
h1{font-size:clamp(2rem,5.5vw,3.25rem);max-width:20ch}
h2{font-size:clamp(1.55rem,3.5vw,2.1rem)}
h3{font-size:1.3rem}
p{margin:0 0 1rem;max-width:62ch}
section{padding:3.25rem 0;scroll-margin-top:4.5rem}
section h2::after{content:"";display:block;width:3.5rem;height:4px;margin-top:.5rem;border-radius:4px;background:linear-gradient(90deg,hsl(var(--h) 90% 60%),hsl(calc(var(--h) + 60) 90% 65%))}
.band{background:var(--surface);border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.lead{font-size:1.25rem;color:var(--muted)}
.note{color:var(--muted);font-size:1rem;margin-top:1.25rem}

/* Buttons & focus */
.actions{display:flex;flex-wrap:wrap;gap:.85rem;margin-top:1.5rem}
.btn{display:inline-block;padding:.85rem 1.5rem;border-radius:.5rem;font:inherit;font-weight:700;text-decoration:none;border:2px solid var(--accent);background:var(--accent);color:var(--accent-ink);cursor:pointer}
.btn:disabled{opacity:.65;cursor:wait}
.btn.alt{background:transparent;color:var(--ink);border-color:var(--ink)}
a:focus-visible,.btn:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible,summary:focus-visible{outline:3px solid var(--brand);outline-offset:3px}

/* Cyber hero */
@property --h{syntax:'<number>';inherits:true;initial-value:190}
@keyframes hue{from{--h:170}to{--h:270}}
.hero{position:relative;overflow:hidden;color:#eaf6fb;background:#07131d;padding:4rem 0 3.75rem;display:flex;align-items:center}
.hero::before{content:"";position:absolute;inset:0;background-image:linear-gradient(hsl(var(--h) 70% 55% / .12) 1px,transparent 1px),linear-gradient(90deg,hsl(var(--h) 70% 55% / .12) 1px,transparent 1px);background-size:44px 44px;-webkit-mask-image:linear-gradient(#000 40%,transparent);mask-image:linear-gradient(#000 40%,transparent)}
.orb{position:absolute;border-radius:50%;filter:blur(70px);opacity:.42;pointer-events:none}
.o1{width:26rem;height:26rem;top:-9rem;left:-6rem;background:hsl(var(--h) 90% 50%);animation:drift 18s ease-in-out infinite alternate}
.o2{width:22rem;height:22rem;bottom:-10rem;right:-4rem;background:hsl(calc(var(--h) + 60) 90% 50%);animation:drift 22s ease-in-out infinite alternate-reverse}
@keyframes drift{to{transform:translate(4rem,2rem) scale(1.15)}}
@keyframes orbit{
  0%{left:-8%;top:-45%}
  25%{left:68%;top:-45%}
  50%{left:68%;top:55%}
  75%{left:-8%;top:55%}
  100%{left:-8%;top:-45%}
}
@media (prefers-reduced-motion:no-preference){
  .hero .o1,.hero .o2{right:auto;bottom:auto;animation:orbit 56s ease-in-out infinite}
  .hero .o2{animation-delay:-28s}
}
.hero .wrap{position:relative;z-index:1;width:100%}
.hero-grid{display:grid;gap:2.5rem;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);align-items:center}
@media (max-width:52rem){.hero-grid{grid-template-columns:1fr}}
.hero h1{color:#fff}
.hero p.lead{font-size:1.3rem;color:#b9d0dc}
.hero .actions{gap:1rem;margin-top:2rem}
.hero .actions .btn{flex:1 1 17rem;display:flex;align-items:center;justify-content:center;text-align:center;min-height:4.5rem;padding:1rem 1.5rem;font-size:1.35rem;border-radius:.8rem;background:hsl(var(--h) 90% 62%);border-color:transparent;color:#04121a}
.hero .actions .btn.alt{background:transparent;color:#fff;border:2px solid rgba(255,255,255,.65)}
.hero a:focus-visible{outline-color:#fff}
.trust{margin:1.25rem 0 0;color:#9fb8c8;font-size:.98rem;font-weight:700}

.shield{display:block;width:100%;max-width:12rem;margin:0 auto;filter:drop-shadow(0 0 14px hsl(var(--h) 95% 60% / .55))}
.sh-line{fill:hsl(var(--h) 90% 55% / .14);stroke:hsl(var(--h) 95% 66%);stroke-width:4;stroke-linejoin:round}
.sh-check{fill:none;stroke:hsl(var(--h) 95% 72%);stroke-width:8;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:90;stroke-dashoffset:90;animation:draw 2.4s .6s ease forwards}
.sh-ring{fill:none;stroke:hsl(calc(var(--h) + 50) 90% 66% / .75);stroke-width:2;stroke-dasharray:6 10;transform-origin:100px 110px;animation:spin 30s linear infinite}
@keyframes draw{to{stroke-dashoffset:0}}
@keyframes spin{to{transform:rotate(360deg)}}

.term{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.95rem;line-height:1.7;background:rgba(3,10,16,.8);border:1px solid hsl(var(--h) 70% 50% / .5);border-radius:.6rem;padding:1rem 1.1rem;margin-top:1.25rem;box-shadow:0 0 24px hsl(var(--h) 90% 55% / .2);color:#d6e6ee}
.term span{display:block;opacity:0;animation:line .5s forwards}
.term span:nth-child(1){animation-delay:.3s}.term span:nth-child(2){animation-delay:1s}.term span:nth-child(3){animation-delay:1.6s}.term span:nth-child(4){animation-delay:2.2s}.term span:nth-child(5){animation-delay:2.8s}.term span:nth-child(6){animation-delay:3.2s}
.term .ok{color:hsl(var(--h) 90% 72%)}
.term .cur::after{content:"\25AE";color:hsl(var(--h) 90% 72%);animation:blink 1s steps(1) infinite}
@keyframes line{from{opacity:0;transform:translateX(-6px)}to{opacity:1;transform:none}}
@keyframes blink{50%{opacity:0}}
.glow-line{height:3px;background:linear-gradient(90deg,transparent,hsl(var(--h) 95% 60%),hsl(calc(var(--h) + 60) 95% 65%),transparent)}

/* About & portrait */
.about{display:grid;gap:2rem;grid-template-columns:minmax(0,15rem) minmax(0,1fr);align-items:start}
.photo{width:100%;aspect-ratio:1/1;object-fit:cover;object-position:50% 18%;border-radius:.6rem;border:1px solid var(--line);background:var(--surface)}
.photo-ph{display:flex;align-items:center;justify-content:center;font-size:3.5rem;font-weight:700;color:var(--brand)}
@media (max-width:40rem){.about{grid-template-columns:1fr}.photo{max-width:14rem}}

/* Testimonials */
.reviews{border:2px dashed var(--line);border-radius:.6rem;padding:1.5rem;max-width:40rem;color:var(--muted)}
figure.quote{margin:0 0 1.25rem;padding-left:1rem;border-left:4px solid var(--accent);max-width:50rem}
figure.quote blockquote{margin:0 0 .4rem}
figure.quote figcaption{color:var(--muted);font-size:1rem}
.tlist{display:grid;gap:1.25rem;grid-template-columns:repeat(auto-fit,minmax(17rem,1fr));margin-bottom:1rem}
.tlist figure.quote{margin:0;max-width:none;padding:1.1rem 1.2rem;border:1px solid var(--line);border-left:4px solid var(--accent);border-radius:.6rem;background:var(--bg)}
.tlist .stars{color:hsl(var(--h) 75% var(--l));font-size:1.2rem;letter-spacing:.1em;margin-bottom:.4rem}
.tlist blockquote p{margin:0}
.tlist figcaption{margin-top:.6rem}
#glink,#calopen{color:#0b6fa8;font-weight:700;text-decoration:underline;text-underline-offset:3px}
#glink:hover,#calopen:hover{text-decoration-thickness:2px}

/* Packages & pricing */
.plans{display:grid;gap:1.25rem;grid-template-columns:repeat(auto-fit,minmax(15.5rem,1fr));margin-top:1.5rem;align-items:start}
.plan{position:relative;border:2px solid var(--line);border-radius:.6rem;padding:1.4rem;background:var(--surface);transition:transform .2s,box-shadow .2s}
.plan:hover{transform:translateY(-4px);box-shadow:0 8px 28px hsl(var(--h) 80% 50% / .22)}
.plan.feat{border-color:hsl(var(--h) 75% var(--l))}
.plan.p-basic{border-color:var(--c-basic)}
.plan.p-reg{border-color:var(--c-reg)}
.plan.p-prem{border-color:var(--c-prem)}
.plan.p-basic:hover{box-shadow:0 8px 28px rgba(143,195,245,.40)}
.plan.p-reg:hover{box-shadow:0 8px 28px rgba(79,70,200,.35)}
.plan.p-prem:hover{box-shadow:0 8px 28px rgba(182,156,247,.42)}
.badge{position:absolute;top:-.95rem;left:1.2rem;background:#4f46c8;color:#fff;font-weight:700;font-size:.85rem;letter-spacing:.02em;padding:.25rem .8rem;border-radius:999px;box-shadow:0 2px 8px rgba(79,70,200,.35)}
.price{font-size:2.25rem;font-weight:700;color:hsl(var(--h) 75% var(--l));margin:.1rem 0 .8rem}
.plan .meta{font-size:.98rem;color:var(--muted);margin:0 0 .9rem;line-height:1.5}
.plan ul{margin:0;padding-left:1.2rem}
.plan li{margin-bottom:.45rem}
.more{margin-top:1rem;border-top:1px solid var(--line);padding-top:.8rem}
.more summary{cursor:pointer;font-weight:700;color:hsl(var(--h) 75% var(--l))}
.more ul{margin:.7rem 0 0;padding-left:1.2rem;font-size:1rem}

.addons{margin-top:1.75rem;border:2px solid var(--brand);border-radius:.6rem;padding:1.2rem 1.4rem;background:var(--surface);max-width:34rem}
.addons h3{margin-bottom:.5rem}
.addons dl{margin:0;display:grid;grid-template-columns:1fr auto;gap:.4rem 1.5rem}
.addons dt{margin:0}
.addons dd{margin:0;font-weight:700;color:var(--brand)}

.bundle{display:grid;gap:2rem;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);align-items:start}
@media (max-width:46rem){.bundle{grid-template-columns:1fr}}
.deal{border:2px solid hsl(var(--h) 75% var(--l));border-radius:.6rem;padding:1.4rem;background:var(--bg);box-shadow:0 0 24px hsl(var(--h) 80% 50% / .15)}
.deal h3{margin-top:1rem}
.deal h3:first-child{margin-top:0}
.deal .price small{font-size:1rem;color:var(--muted);font-weight:400}

/* FAQ & Promises */
.promises{padding-left:1.2rem;max-width:62ch}
.promises li{margin-bottom:.6rem}
.faq{max-width:46rem;margin-top:1.5rem}
.faq details{border:1px solid var(--line);border-radius:.6rem;background:var(--surface);margin-bottom:.8rem}
.faq details[open]{border-color:hsl(var(--h) 75% var(--l))}
.faq summary{cursor:pointer;font-weight:700;padding:1rem 1.2rem;list-style:none;display:flex;justify-content:space-between;gap:1rem}
.faq summary::-webkit-details-marker{display:none}
.faq summary::after{content:"+";color:hsl(var(--h) 75% var(--l));font-size:1.5rem;line-height:1}
.faq details[open] summary::after{content:"\2212"}
.faq details p{padding:0 1.2rem;margin:0 0 1rem}

/* Booking & Form */
.steps{display:grid;gap:1.25rem;grid-template-columns:repeat(auto-fit,minmax(14rem,1fr));margin:1.5rem 0 .5rem}
.steps div{border:1px solid var(--line);border-radius:.6rem;padding:1.1rem 1.2rem;background:var(--surface)}
.steps .n{display:inline-flex;align-items:center;justify-content:center;width:2.1rem;height:2.1rem;border-radius:50%;background:var(--accent);color:var(--accent-ink);font-weight:700;margin-bottom:.4rem}
.steps h3{font-size:1.15rem;margin:0 0 .3rem}
.steps p{margin:0;color:var(--muted);font-size:1rem}

.book-person{display:flex;align-items:center;gap:.9rem;margin-bottom:1.1rem;padding-bottom:1rem;border-bottom:1px solid var(--line)}
.book-person img{width:3.5rem;height:3.5rem;border-radius:50%;object-fit:cover;object-position:50% 18%;border:2px solid var(--brand);flex-shrink:0}
.book-person strong{display:block;font-size:1.05rem;line-height:1.25}
.book-person span{display:block;font-size:.92rem;color:var(--muted)}

.book-grid{display:grid;gap:2rem;grid-template-columns:repeat(auto-fit,minmax(18rem,1fr));margin-top:1.5rem;align-items:start}
.cal{width:100%;height:42rem;border:1px solid var(--line);border-radius:.6rem;background:#fff;color-scheme:light}
.box{border:2px solid var(--brand);border-radius:.6rem;padding:1.5rem;background:var(--surface)}
.box p{margin-bottom:.6rem}
.box a:not(.btn){color:var(--brand);font-weight:700}
label{display:block;font-weight:700;margin:.9rem 0 .3rem}
input,select,textarea{width:100%;font:inherit;padding:.65rem .8rem;border:2px solid var(--line);border-radius:.5rem;background:var(--bg);color:var(--ink)}
textarea{min-height:7rem;resize:vertical}
.hp{position:absolute;left:-9999px}
#fmsg{margin-top:1rem;font-weight:700}
#fmsg.ok{color:var(--accent)}
#fmsg.err{color:#a82020}

/* Subpages */
.prices{display:grid;gap:1rem;grid-template-columns:repeat(auto-fit,minmax(15rem,1fr));margin:1.25rem 0}
.prices div{border:2px solid var(--brand);border-radius:.6rem;padding:1.1rem 1.3rem;background:var(--bg)}
.prices .price{margin:.2rem 0 .3rem}
.prices h3{margin:0}
.prices p{margin:0;color:var(--muted);font-size:1rem}
section.page{padding:2.5rem 0}
section.page ul{padding-left:1.2rem;max-width:62ch}
section.page li{margin-bottom:.55rem}
section.page .faq{margin-top:1rem}

/* Footer */
footer{padding:2rem 0;color:var(--muted);font-size:1rem;border-top:1px solid var(--line);background:var(--surface)}
.footlinks{display:flex;flex-wrap:wrap;gap:.4rem 1.4rem;margin:0 0 1rem}
.footlinks a{color:var(--brand);font-weight:700}

/* Responsive & Reduced Motion */
@media (max-width:40rem){
  section{padding:2.25rem 0}
  .hero{padding:2.5rem 0 2.25rem}
  .hero .actions{flex-direction:column;align-items:stretch}
  .hero .actions .btn{flex:none;min-height:5rem;font-size:1.4rem}
  .term{display:none}
  .shield{max-width:7.5rem}
  .tabs .wrap{gap:.15rem;padding-left:.35rem;padding-right:.35rem}
  .tabs a{padding:.4rem .1rem;font-size:.86rem}
}
@media (max-width:24rem){.tabs a{font-size:.78rem}}
@media (prefers-reduced-motion:reduce){
  html{scroll-behavior:auto}
  :root{animation:none}
  .orb,.sh-ring,.term .cur::after{animation:none}
  .sh-check{animation:none;stroke-dashoffset:0}
  .term span{animation:none;opacity:1}
  .plan{transition:none}.plan:hover{transform:none}
}
EOF

echo "Updating admin/index.html..."
cat << 'EOF' > admin/index.html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>Admin Dashboard | Nelson Cyber Care</title>
  <link rel="stylesheet" href="/admin/admin.css">
  <script src="/admin/admin.js" defer></script>
</head>
<body>
  <div class="app-shell">
    <aside class="sidebar">
      <a class="brand" href="/" aria-label="Nelson Cyber Care website">
        <span class="brand-mark">N</span>
        <span><strong>Nelson Cyber Care</strong><small>ADMIN CONSOLE</small></span>
      </a>
      <nav class="side-nav" aria-label="Dashboard sections">
        <button class="nav-button active" data-view="content"> <span>▤</span> Content</button>
        <button class="nav-button" data-view="pricing"><span>$</span> Pricing</button>
        <button class="nav-button" data-view="appearance"><span>◐</span> Appearance</button>
        <button class="nav-button" data-view="faqs"><span>?</span> FAQs</button>
        <button class="nav-button" data-view="testimonials"><span>☆</span> Testimonials</button>
        <button class="nav-button" data-view="preview"><span>◫</span> Preview draft</button>
        <button class="nav-button" data-view="history"><span>↶</span> Version history</button>
      </nav>
      <div class="sidebar-bottom">
        <a href="/" target="_blank" rel="noopener">View public website ↗</a>
        <p>Access-protected dashboard</p>
      </div>
    </aside>

    <main class="main-area">
      <header class="topbar">
        <div>
          <p class="eyebrow">WEBSITE MANAGEMENT</p>
          <h1 id="view-title">Content</h1>
        </div>
        <div class="top-actions">
          <span id="save-status" class="save-status">Loading…</span>
          <button id="save-draft" class="button secondary" type="button">Save draft</button>
          <button id="publish" class="button primary" type="button">Publish CMS version</button>
        </div>
      </header>

      <div id="notice" class="notice" role="status" aria-live="polite"></div>
      <div class="integration-notice">
        <strong>CMS active:</strong> Published changes update text, pricing, FAQs, and shared appearance on your homepage, Home Tech Help page, and Ring Doorbell Installation page. Your online booking calendar, contact form, and Google Sheets testimonials feed remain connected to their existing services.
      </div>

      <section id="view-content" class="view active" aria-labelledby="view-title">
        <div class="section-intro">
          <h2>Business and page content</h2>
          <p>Edit the words and contact details used by the website. Save a draft before publishing.</p>
        </div>
        <div id="content-fields" class="card-grid"></div>
      </section>

      <section id="view-pricing" class="view" aria-labelledby="view-title">
        <div class="section-intro">
          <h2>Prices and services</h2>
          <p>These values are initialized from the prices currently shown in the source files you supplied.</p>
        </div>
        <div id="pricing-fields" class="card-grid"></div>
      </section>

      <section id="view-appearance" class="view" aria-labelledby="view-title">
        <div class="section-intro">
          <h2>Shared appearance</h2>
          <p>Adjust the shared theme tokens used across your public pages.</p>
        </div>
        <div id="appearance-fields" class="card-grid"></div>
      </section>

      <section id="view-faqs" class="view" aria-labelledby="view-title">
        <div class="section-intro">
          <h2>Frequently asked questions</h2>
          <p>Manage FAQ entries for each active public page.</p>
        </div>
        <div class="card faq-card">
          <div class="field-row compact-row">
            <label for="faq-page">Page</label>
            <select id="faq-page">
              <option value="home">Homepage</option>
              <option value="homeTech">Home Tech Help</option>
              <option value="doorbell">Ring Doorbell Installation</option>
            </select>
          </div>
          <div id="faq-list"></div>
          <button id="add-faq" type="button" class="button secondary">＋ Add question</button>
        </div>
      </section>

      <section id="view-testimonials" class="view" aria-labelledby="view-title">
        <div class="section-intro">
          <h2>Testimonials</h2>
          <p>Add or edit dashboard-managed testimonials. The existing homepage Google Sheets feed remains the live source until we deliberately migrate it.</p>
        </div>
        <div class="card">
          <div id="testimonial-list"></div>
          <button id="add-testimonial" type="button" class="button secondary">＋ Add testimonial</button>
        </div>
      </section>

      <section id="view-preview" class="view" aria-labelledby="view-title">
        <div class="section-intro">
          <h2>Draft preview</h2>
          <p>A safe text preview of the current draft. It does not alter the public website.</p>
        </div>
        <div id="draft-preview" class="preview-frame"></div>
      </section>

      <section id="view-history" class="view" aria-labelledby="view-title">
        <div class="section-intro">
          <h2>Version history</h2>
          <p>Published versions are saved as snapshots. Restoring a version copies it into the draft; it does not publish automatically.</p>
        </div>
        <div id="history-list" class="card history-card"></div>
      </section>

      <footer class="main-footer">Nelson Cyber Care · Admin dashboard foundation · <span id="signed-in-as">Checking access…</span></footer>
    </main>
  </div>
</body>
</html>
EOF

echo "Updating index.html..."
cat << 'EOF' > index.html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Nelson Cyber Care | Home network and computer security in Lincoln, CA</title>
<meta name="description" content="Home network, computer, phone, and smart device security by Tyler Nelson. Serving Lincoln, CA and nearby Placer County. Flat pricing, plain language.">
<link rel="canonical" href="https://nelsoncybercare.com/">
<meta name="theme-color" content="#07131d">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/favicon-96.png" type="image/png" sizes="96x96">
<link rel="icon" href="/favicon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Nelson Cyber Care">
<meta property="og:title" content="Nelson Cyber Care | Home network and computer security">
<meta property="og:description" content="Plain-language security for your Wi-Fi, computers, phones, and smart devices. Serving Lincoln, CA and nearby Placer County.">
<meta property="og:url" content="https://nelsoncybercare.com/">
<meta property="og:image" content="https://nelsoncybercare.com/preview.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Nelson Cyber Care, home network and computer security in Lincoln, CA">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"ProfessionalService","name":"Nelson Cyber Care","url":"https://nelsoncybercare.com/","image":"https://nelsoncybercare.com/preview.png","priceRange":"$20-$199","telephone":"+1-916-663-8327","email":"nelsoncybercare@gmail.com","description":"Home network, computer, phone, and smart device security for individuals, families, and small businesses.","address":{"@type":"PostalAddress","addressLocality":"Lincoln","addressRegion":"CA","addressCountry":"US"},"areaServed":[{"@type":"City","name":"Lincoln, CA"},{"@type":"AdministrativeArea","name":"Placer County, CA"}]}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&display=swap" rel="stylesheet">
<script>document.documentElement.dataset.theme = "light";</script>
<link rel="stylesheet" href="/styles.css">
</head>
<body>

<header>
  <div class="wrap">
    <a class="logo" href="#home">Nelson Cyber Care</a>
    <a class="tel" href="tel:+19166638327">Call or text 916-663-8327</a>
  </div>
</header>
<nav class="tabs" aria-label="Main menu"><div class="wrap">
  <a href="#home" data-tab="home" aria-current="page">Home</a>
  <a href="#about" data-tab="about">About</a>
  <a href="#packages" data-tab="packages">Packages</a>
  <a href="#faq" data-tab="faq">FAQ</a>
  <a href="#booking" data-tab="booking" class="cta">Booking</a>
</div></nav>

<main>
  <section id="home" class="hero" data-s="Home" data-tab-section="home">
    <div class="orb o1"></div><div class="orb o2"></div>
    <div class="wrap hero-grid"><div class="hero-copy">
      <h1>Your Wi‑Fi, computers, and phones, locked down by someone you can trust.</h1>
      <p class="lead">I’m Tyler Nelson, a U.S. Marine Corps Reserve member with cyber training. I help individuals, families, and small businesses in Lincoln, CA and nearby Placer County stay safe from scams, hackers, and lost data, in plain language.</p>
      <div class="actions">
        <a class="btn" href="#booking">Book a security check-up</a>
        <a class="btn alt" href="tel:+19166638327">Call 916-663-8327</a>
      </div>
      <p class="trust">Marine Corps Reserve&nbsp;&nbsp;|&nbsp;&nbsp;Flat prices&nbsp;&nbsp;|&nbsp;&nbsp;I never ask for your passwords</p>
      </div>
      <div class="hero-art" aria-hidden="true">
        <svg class="shield" viewBox="0 0 200 220" focusable="false">
          <circle class="sh-ring" cx="100" cy="110" r="92"/>
          <path class="sh-line" d="M100 28 L158 50 V108 C158 148 132 174 100 190 C68 174 42 148 42 108 V50 Z"/>
          <path class="sh-check" d="M74 108 L94 128 L128 88"/>
        </svg>
        <div class="term">
          <span>$ secure --home-network</span>
          <span class="ok">[ ok ] router locked down</span>
          <span class="ok">[ ok ] guest Wi‑Fi created</span>
          <span class="ok">[ ok ] dangerous sites blocked</span>
          <span class="ok">[ ok ] extra login step on</span>
          <span class="cur">&nbsp;</span>
        </div>
      </div>
    </div>
  </section>
  <div class="glow-line"></div>

  <section id="about" data-s="About Tyler" data-tab-section="about">
    <div class="wrap about">
      <img class="photo" src="BusinessPose1.JPG" alt="Tyler Nelson, owner of Nelson Cyber Care" width="480" height="480">
      <div>
        <h2>About Tyler</h2>
        <p>I’m a member of the U.S. Marine Corps Reserve and a graduate of the Joint Cyber Analysis Course. I’m also a college student studying toward a career in cybersecurity with specialization in software engineering. I started Nelson Cyber Care because most people never get hands-on help protecting the devices they use every day, and the scams aimed at them keep getting more convincing.</p>
        <p>I live in Lincoln, CA and serve the surrounding Placer County area.</p>
      </div>
    </div>
  </section>

  <section id="reviews" class="band" data-s="Client testimonials" data-tab-section="about">
    <div class="wrap">
      <h2>Featured client testimonials</h2>
      <div id="tlist" class="tlist"></div>
      <div class="reviews" id="tempty"><p>Client testimonials will appear here. After your check-up, I’ll ask if you’d like to share your experience.</p></div>
      <p class="note" id="tnote" hidden>Selected from client feedback and shared with permission. <a id="glink" href="#" target="_blank" rel="noopener" hidden>Read all reviews on Google</a></p>
      <div class="actions"><a class="btn alt" id="fblink" href="#" target="_blank" rel="noopener" hidden>Share your feedback</a></div>
    </div>
  </section>

  <section id="packages" data-s="Pricing and packages" data-tab-section="packages">
    <div class="wrap">
      <h2>Simple, flat pricing</h2>
      <p>You pay one price for each package. No hourly surprises. Every visit is in person, at your home.</p>
      <div class="plans">
        <div class="plan p-basic" data-package="basic">
          <h3>Basic</h3>
          <div class="price">$80</div>
          <p class="meta"><strong>Best for:</strong> Wi‑Fi only<br><strong>Typical visit:</strong> about 1 to 1½ hours</p>
          <ul>
            <li>Lock down your home Wi‑Fi</li>
            <li>A separate Wi‑Fi for guests and smart devices</li>
          </ul>
          <details class="more"><summary>See everything included</summary><ul>
            <li>Change the router’s password so only you can control it</li>
            <li>Update the router so known security problems are fixed</li>
            <li>Set the strongest Wi‑Fi protection and a strong Wi‑Fi password</li>
            <li>Switch off router settings that hackers like to use to get in</li>
            <li>Set up a separate guest Wi‑Fi, so visitors and smart devices stay away from your computers</li>
            <li>Turn on a safety filter that blocks known dangerous websites</li>
            <li>Check every device connected to your Wi‑Fi and remove any you don’t recognize</li>
          </ul></details>
        </div>
        <div class="plan feat p-reg" data-package="regular">
          <span class="badge">Most popular</span>
          <h3>Regular</h3>
          <div class="price">$139</div>
          <p class="meta"><strong>Best for:</strong> Wi‑Fi plus your computers<br><strong>Typical visit:</strong> about 2 to 3 hours</p>
          <ul>
            <li>Everything in Basic</li>
            <li>Up to 2 computers protected and updated</li>
            <li>Files locked so no one can read them if a computer is lost or stolen</li>
          </ul>
          <details class="more"><summary>See everything included</summary><ul>
            <li>Install all updates, and set them to install on their own from now on</li>
            <li>Make sure the built-in virus protection is turned on and working</li>
            <li>Set up a separate everyday account, so a virus can’t take over the whole computer</li>
            <li>Set the screen to lock when you step away</li>
            <li>Scramble the hard drive so no one can read your files if the computer is lost or stolen</li>
            <li>Turn on “Find my device,” so you can locate or lock a lost computer</li>
            <li>Turn off ways for others to take control of your computer from far away</li>
            <li>Remove programs you don’t use or that look suspicious</li>
            <li>Move passwords saved in your web browser into a safer password manager</li>
          </ul></details>
        </div>
        <div class="plan p-prem" data-package="premium">
          <h3>Premium</h3>
          <div class="price">$199</div>
          <p class="meta"><strong>Best for:</strong> your whole household<br><strong>Typical visit:</strong> about 3 to 4 hours</p>
          <ul>
            <li>Everything in Regular</li>
            <li>Up to 4 phones or tablets and 8 smart devices</li>
            <li>An extra login step on your most important accounts</li>
          </ul>
          <details class="more"><summary>See everything included</summary><ul>
            <li>Update your phones and tablets and set a strong lock</li>
            <li>Check which apps can see your camera, microphone, and location, and turn off any that shouldn’t</li>
            <li>Remove apps or settings you don’t recognize</li>
            <li>Move smart devices (cameras, TVs, speakers) onto the guest Wi‑Fi, so they can’t reach your computers</li>
            <li>Change factory passwords on smart devices and turn off features you don’t use</li>
            <li>Add an extra login step (a code sent to your phone) on your most important accounts, like email and banking</li>
          </ul></details>
        </div>
      </div>
      <div class="addons" id="addon-list">
        <h3>Add to any package</h3>
        <dl>
          <dt>Extra smart device (camera, doorbell, TV, and similar)</dt><dd data-addon="smart">$20 each</dd>
          <dt>Extra phone, tablet, or computer</dt><dd data-addon="device">$40 each</dd>
        </dl>
      </div>
      <div class="addons" id="service-list">
        <h3>Other services</h3>
        <dl>
          <dt>Set up a new computer or phone</dt><dd data-service="new-device">$80 each</dd>
          <dt>Password manager setup, plus an extra login step on your accounts</dt><dd data-service="password-manager">$50</dd>
          <dt>6-month check-up (for past clients)</dt><dd data-service="checkup">$50</dd>
          <dt>One-on-one tech lesson (phones, email, scams, and everyday tech)</dt><dd data-service="lesson">$45 per hour</dd>
        </dl>
      </div>
      <p class="note" id="home-travel-note">All visits are in person at your home. Travel fee: $10 for homes 10 or more miles from Lincoln, CA.</p>
    </div>
  </section>

  <section id="doorbell" class="band" data-s="Ring doorbell installation and bundle" data-tab-section="packages">
    <div class="wrap bundle">
      <div>
        <h2>Add a Ring doorbell</h2>
        <p>See who’s at the door from your phone. I install a Ring doorbell and set it up securely on your network, so it protects your home instead of giving hackers a way in.</p>
        <ul class="promises">
          <li>Ring doorbell included (battery model, or wired if your home has working doorbell wiring)</li>
          <li>Mounted at your front door and connected to your Wi‑Fi</li>
          <li>Kept on your guest Wi‑Fi, with the signal at your door checked</li>
          <li>An extra login step set up on your Ring account</li>
          <li>Privacy and sharing settings reviewed, plus a quick app walkthrough</li>
        </ul>
        <p class="note">I don’t do new wiring or electrical work, so a wired model is only possible if your existing doorbell wiring works. I’ll check before we start. Recording and some features need a separate Ring subscription, which you choose and pay Ring directly. Please check your HOA or landlord rules first.</p>
      </div>
      <div class="deal">
        <h3>Doorbell + installation</h3>
        <div class="price" id="doorbell-with-price">$175</div>
        <h3>Bundled with any package</h3>
        <div class="price"><span id="doorbell-bundle-price">$145</span> <small id="doorbell-bundle-save">save $30</small></div>
        <p id="doorbell-bundle-desc">Add it to Basic, Regular, or Premium and take $30 off.</p>
        <h3>Installation only</h3>
        <div class="price" id="doorbell-install-price">$85</div>
        <p>Already have a doorbell? I’ll install and secure it.</p>
        <div class="actions"><a class="btn" href="#booking">Book with a doorbell</a></div>
      </div>
    </div>
  </section>

  <section id="faq" data-s="FAQ: common questions" data-tab-section="faq">
    <div class="wrap">
      <h2>Common questions</h2>
      <div class="faq">
        <details><summary>Will you ask for my passwords?</summary><p>No. You type in your own passwords and approve your own login prompts. I never ask for, write down, or keep them.</p></details>
        <details><summary>Do I need to be home?</summary><p>Yes, someone should be there, because you’ll be entering passwords and approving security prompts. Every service is done in person at your home, so I can check everything on your actual devices.</p></details>
        <details><summary>How long does a visit take?</summary><p>It depends on the package and how many devices you have. I’ll give you an estimate when you book, and I’ll tell you before I start if something will take longer.</p></details>
        <details><summary>Which devices do you work on?</summary><p>Windows and Mac computers, Linux computers, iPhones and iPads, Android phones and tablets, routers, and common smart devices like cameras, doorbells, and TVs.</p></details>
        <details><summary>What if something stops working after your visit?</summary><p>Call or text me. I record your original settings before making changes, so anything can be reversed or adjusted. Questions about the work within 14 days are free.</p></details>
        <details><summary>Can you make me completely safe from hackers and scams?</summary><p>No one can promise that. What I can do is close the common doors criminals use, turn on the protections you should already have, and teach you how to spot scams. You stay safer, and you know what to watch for.</p></details>
        <details><summary>What happens to my personal information?</summary><p>I keep it confidential. I don’t browse your personal files, photos, or messages beyond what the work requires, and I don’t copy or keep them.</p></details>
        <details><summary>How do I pay?</summary><p>Cash, check, Zelle, or card. Payment is due when the work is finished, and you’ll know the price before I start.</p></details>
        <details><summary>What if I need to reschedule or cancel?</summary><p>No problem. You can reschedule or cancel for free with at least 24 hours’ notice. Just call or text me.</p></details>
        <details><summary>Where do you work?</summary><p>Lincoln, CA and nearby Placer County. There’s a $10 travel fee for homes 10 or more miles from Lincoln. Not sure if I cover your address? Call or text and I’ll tell you.</p></details>
        <details><summary>What if I think I’ve already been hacked or scammed?</summary><p>Call me and I can check for common warning signs and secure your accounts. If money was taken or your identity was used, contact your bank right away and report it at ReportFraud.ftc.gov.</p></details>
      </div>
    </div>
  </section>

  <section id="expect" class="band" data-s="What to expect" data-tab-section="faq">
    <div class="wrap">
      <h2>What to expect</h2>
      <ul class="promises">
        <li>I will never ask you for your passwords. You type them in yourself.</li>
        <li>I explain every change in plain language, and I leave you a simple checklist.</li>
        <li>I back up your important files before I change anything.</li>
        <li>You’ll get a written agreement before I start, so you know exactly what’s included.</li>
        <li>If something is beyond what I can safely do, I’ll tell you instead of guessing.</li>
      </ul>
    </div>
  </section>

  <section id="booking" data-s="Book a check-up and contact" data-tab-section="booking">
    <div class="wrap">
      <h2>Book your check-up</h2>
      <p>Pick a time online, send me a message, or just call or text. I reply within one business day.</p>
      <div class="steps">
        <div><span class="n">1</span><h3>Pick a time</h3><p>Choose a time online, or just call or text.</p></div>
        <div><span class="n">2</span><h3>I visit you</h3><p>I come to your home, explain each change, and you type your own passwords.</p></div>
        <div><span class="n">3</span><h3>You’re protected</h3><p>You get a simple checklist, and questions about the work are free for 14 days.</p></div>
      </div>
      <div class="book-grid">
        <div id="calbox">
          <h3>Choose a time</h3>
          <iframe id="cal" class="cal" title="Book an appointment with Nelson Cyber Care" loading="lazy" hidden></iframe>
          <p class="note" id="calopenwrap" hidden>Calendar not showing? <a id="calopen" href="#" target="_blank" rel="noopener">Open it in a new tab</a>.</p>
          <div id="calfallback" class="box"><p>Online booking is coming soon. For now, call or text <a href="tel:+19166638327">916-663-8327</a> or use the form to request a time.</p></div>
        </div>
        <div class="box">
          <div class="book-person">
            <img src="BusinessPose1.JPG" alt="Tyler Nelson" width="56" height="56">
            <div>
              <strong>You’ll meet Tyler in person</strong>
              <span>Lincoln, CA · Flat pricing · No password sharing</span>
            </div>
          </div>
          <h3>Send a message</h3>
          <form id="cf" action="https://formspree.io/f/mppdkglw" method="POST">
            <label for="n">Your name</label>
            <input id="n" name="name" required autocomplete="name">
            <label for="p">Phone</label>
            <input id="p" name="phone" type="tel" autocomplete="tel" placeholder="(916) 555-0123">
            <label for="e">Email</label>
            <input id="e" name="email" type="email" autocomplete="email" placeholder="you@example.com">
            <p class="note" style="margin:.4rem 0 0;font-size:.92rem">Please include a phone number or email so I can reply.</p>
            <label for="pk">Package you’re interested in</label>
            <select id="pk" name="package">
              <option>Not sure yet</option>
              <option data-pkg="basic">Basic ($80)</option>
              <option data-pkg="regular">Regular ($139)</option>
              <option data-pkg="premium">Premium ($199)</option>
              <option data-doorbell="withDoorbell">Doorbell + installation ($175)</option>
              <option data-doorbell="packageBundle">Doorbell + installation with a package ($145)</option>
              <option data-doorbell="installationOnly">Doorbell installation only ($85)</option>
              <option data-service="new-device">New computer or phone setup ($80 each)</option>
              <option data-service="password-manager">Password manager and extra login step ($50)</option>
              <option data-service="checkup">6-month check-up ($50)</option>
              <option data-service="lesson">Tech lesson ($45/hour)</option>
            </select>
            <label for="m">How can I help?</label>
            <textarea id="m" name="message"></textarea>
            <input class="hp" type="text" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true">
            <div class="actions"><button class="btn" id="cf-submit" type="submit">Send message</button></div>
            <p id="fmsg" role="status" aria-live="polite"></p>
          </form>
          <p>Prefer email? <a href="mailto:nelsoncybercare@gmail.com?subject=Security%20check-up%20request">nelsoncybercare@gmail.com</a></p>
        </div>
      </div>
    </div>
  </section>
</main>

<footer>
  <div class="wrap">
    <p class="footlinks"><a href="/doorbell-installation-lincoln-ca">Ring doorbell installation</a> <a href="/home-tech-help-lincoln-ca">Home tech help</a> <a id="flgoogle" href="#" target="_blank" rel="noopener" hidden>Google reviews</a> <a id="flfb" href="#" target="_blank" rel="noopener" hidden>Facebook</a></p>
    <p>© <span id="yr">2026</span> Nelson Cyber Care. Tyler Nelson. Lincoln, CA.</p>
    <p>Nelson Cyber Care is an independent business and is not affiliated with or endorsed by the U.S. Marine Corps or the Department of Defense.</p>
  </div>
</footer>

<script>
// 1) Google Calendar appointment schedule
var BOOKING_URL = "https://calendar.google.com/calendar/appointments/schedules/AcZssZ2_1FjM5yVhm6fd9FENfe5Lv7NrwHH4R0P5DwNzAmJ6MmynjAkqhkUmscg21gQEQPvdGPUbUwVG?gv=true";

document.getElementById('yr').textContent = new Date().getFullYear();

if (BOOKING_URL) {
  var f = document.getElementById('cal');
  f.src = BOOKING_URL; f.hidden = false;
  var co = document.getElementById('calopen');
  co.href = BOOKING_URL.replace('?gv=true', '');
  document.getElementById('calopenwrap').hidden = false;
  document.getElementById('calfallback').hidden = true;
}

// Photo fallback: show initials if photo is missing
document.querySelectorAll('.photo').forEach(function (ph) {
  ph.addEventListener('error', function () {
    var d = document.createElement('div');
    d.className = 'photo photo-ph';
    d.setAttribute('role', 'img');
    d.setAttribute('aria-label', 'Tyler Nelson');
    d.textContent = 'TN';
    ph.replaceWith(d);
  });
});

// Contact form validation and submission
var cf = document.getElementById('cf'),
    msg = document.getElementById('fmsg'),
    submitBtn = document.getElementById('cf-submit'),
    phoneInput = document.getElementById('p'),
    emailInput = document.getElementById('e');

cf.addEventListener('submit', function (ev) {
  ev.preventDefault();
  msg.className = '';

  if (!phoneInput.value.trim() && !emailInput.value.trim()) {
    msg.className = 'err';
    msg.textContent = 'Please enter a phone number or email address so I can reply.';
    phoneInput.focus();
    return;
  }

  if (cf.action.indexOf('YOUR_FORM_ID') !== -1) {
    msg.className = 'err';
    msg.textContent = 'The form isn’t switched on yet. Please call or text 916-663-8327.';
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = 'Sending…';
  msg.textContent = '';

  fetch(cf.action, { method: 'POST', body: new FormData(cf), headers: { Accept: 'application/json' } })
    .then(function (r) {
      if (r.ok) {
        cf.reset();
        msg.className = 'ok';
        msg.textContent = 'Thank you! I’ll reply within one business day.';
      } else {
        msg.className = 'err';
        msg.textContent = 'Something went wrong. Please call or text 916-663-8327.';
      }
    })
    .catch(function () {
      msg.className = 'err';
      msg.textContent = 'Something went wrong. Please call or text 916-663-8327.';
    })
    .finally(function () {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send message';
    });
});
</script>

<script>
// Continuous scroll navigation + active tab highlight
(function () {
  var links = document.querySelectorAll('.tabs a[data-tab]');
  var sections = document.querySelectorAll('section[data-tab-section]');
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function setActive(tabName) {
    links.forEach(function (link) {
      if (link.getAttribute('data-tab') === tabName) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function scrollToId(id) {
    if (id === 'book') id = 'booking';
    var el = id ? document.getElementById(id) : null;
    if (!el) return;
    el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    var tab = el.getAttribute('data-tab-section');
    if (tab) setActive(tab);
  }

  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (!id) return;
    var target = document.getElementById(id === 'book' ? 'booking' : id);
    if (!target) return;
    e.preventDefault();
    scrollToId(id);
    try { history.replaceState(null, '', '#' + id); } catch (err) {}
  });

  if ('IntersectionObserver' in window && sections.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var tab = entry.target.getAttribute('data-tab-section');
          if (tab) setActive(tab);
        }
      });
    }, { rootMargin: '-25% 0px -60% 0px', threshold: 0 });

    sections.forEach(function (sec) { observer.observe(sec); });

    window.addEventListener('scroll', function () {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24) {
        setActive('booking');
      }
    }, { passive: true });
  }

  if (location.hash) {
    var initialId = '';
    try { initialId = decodeURIComponent(location.hash.slice(1)); } catch (err) {}
    var initialTarget = initialId ? document.getElementById(initialId === 'book' ? 'booking' : initialId) : null;
    if (initialTarget) {
      var initialTab = initialTarget.getAttribute('data-tab-section');
      if (initialTab) setActive(initialTab);
    }
  }
})();
</script>

<script>
// Testimonials: reads the "Website" tab of the feedback sheet (published as CSV).
(function () {
  var CSV_URL    = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSdbQp44z4FfVTm049Bg4V-ahqQ6YAfiYQG9lyUrYpYyuITVHDGU3U6kg6qX-pQg14y2UInTFd9U0Kc/pub?gid=589918529&single=true&output=csv";
  var FORM_URL   = "https://forms.gle/6MKmevFv3E2GywS38";
  var GOOGLE_URL = "https://maps.app.goo.gl/NhV2Me6V85GHrkZT8";
  var FACEBOOK_URL = "";
  var MAX_SHOWN  = 6;

  var list = document.getElementById('tlist'), empty = document.getElementById('tempty'),
      note = document.getElementById('tnote'), glink = document.getElementById('glink'),
      fb = document.getElementById('fblink');
  if (!list) return;
  if (FORM_URL) { fb.href = FORM_URL; fb.hidden = false; }
  if (GOOGLE_URL) { glink.href = GOOGLE_URL; glink.hidden = false; }
  var flg = document.getElementById('flgoogle'), flf = document.getElementById('flfb');
  if (GOOGLE_URL && flg) { flg.href = GOOGLE_URL; flg.hidden = false; }
  if (FACEBOOK_URL && flf) { flf.href = FACEBOOK_URL; flf.hidden = false; }
  if (!CSV_URL) return;

  function parseCSV(text) {
    var rows = [], row = [], f = '', q = false, i, c;
    for (i = 0; i < text.length; i++) {
      c = text.charAt(i);
      if (q) {
        if (c === '"') { if (text.charAt(i + 1) === '"') { f += '"'; i++; } else { q = false; } }
        else { f += c; }
      } else if (c === '"') { q = true; }
      else if (c === ',') { row.push(f); f = ''; }
      else if (c === '\n') { row.push(f); rows.push(row); row = []; f = ''; }
      else if (c !== '\r') { f += c; }
    }
    if (f.length || row.length) { row.push(f); rows.push(row); }
    return rows;
  }

  function card(name, rating, text) {
    var fig = document.createElement('figure'); fig.className = 'quote';
    var n = parseInt(rating, 10);
    if (n >= 1 && n <= 5) {
      var s = document.createElement('div'); s.className = 'stars';
      s.setAttribute('role', 'img'); s.setAttribute('aria-label', n + ' out of 5 stars');
      s.textContent = new Array(n + 1).join('\u2605') + new Array(6 - n).join('\u2606');
      fig.appendChild(s);
    }
    var bq = document.createElement('blockquote'), p = document.createElement('p');
    p.textContent = '\u201C' + text.trim() + '\u201D'; bq.appendChild(p); fig.appendChild(bq);
    if (name && name.trim()) {
      var cap = document.createElement('figcaption'); cap.textContent = '\u2014 ' + name.trim(); fig.appendChild(cap);
    }
    return fig;
  }

  fetch(CSV_URL).then(function (r) { return r.ok ? r.text() : Promise.reject(); }).then(function (t) {
    var rows = parseCSV(t); rows.shift();
    var items = rows.filter(function (r) { return r.length >= 3 && r[2] && r[2].trim(); });
    items.reverse();
    items = items.slice(0, MAX_SHOWN);
    if (!items.length) return;
    items.forEach(function (r) { list.appendChild(card(r[0], r[1], r[2])); });
    empty.hidden = true; note.hidden = false;
  }).catch(function () {});
})();
</script>

<script>
// Nelson Cyber Care CMS integration
(function () {
  'use strict';

  var API_URL = '/api/site-content';

  function setText(element, value) {
    if (element && typeof value === 'string') {
      element.textContent = value;
    }
  }

  function formatMoney(value) {
    var amount = Number(value);
    if (!Number.isFinite(amount)) return null;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 2,
      minimumFractionDigits: amount % 1 === 0 ? 0 : 2
    }).format(amount);
  }

  function setPrice(element, value, suffix) {
    var formatted = formatMoney(value);
    if (element && formatted) {
      element.textContent = formatted + (suffix || '');
    }
  }

  function validUrl(value, allowedPrefix) {
    if (typeof value !== 'string' || !value.startsWith(allowedPrefix)) return false;
    try {
      return new URL(value).protocol === 'https:';
    } catch (error) {
      return false;
    }
  }

  function updateFaq(container, items) {
    if (!container || !Array.isArray(items)) return;
    var fragment = document.createDocumentFragment();
    items.forEach(function (item) {
      if (!item || typeof item.question !== 'string' || typeof item.answer !== 'string') return;
      var details = document.createElement('details');
      var summary = document.createElement('summary');
      var answer = document.createElement('p');
      summary.textContent = item.question;
      answer.textContent = item.answer;
      details.appendChild(summary);
      details.appendChild(answer);
      fragment.appendChild(details);
    });
    container.replaceChildren(fragment);
  }

  function findServiceKey(name) {
    var lower = String(name || '').toLowerCase();
    if (lower.indexOf('new computer') !== -1 || lower.indexOf('new phone') !== -1) return 'new-device';
    if (lower.indexOf('password') !== -1) return 'password-manager';
    if (lower.indexOf('check-up') !== -1 || lower.indexOf('checkup') !== -1) return 'checkup';
    if (lower.indexOf('lesson') !== -1) return 'lesson';
    return null;
  }

  function findAddonKey(name) {
    var lower = String(name || '').toLowerCase();
    if (lower.indexOf('smart') !== -1) return 'smart';
    if (lower.indexOf('phone') !== -1 || lower.indexOf('tablet') !== -1 || lower.indexOf('computer') !== -1) return 'device';
    return null;
  }

  function applyContent(data) {
    if (!data || data.schemaVersion !== 1) return;

    var business = data.business || {};
    var theme = data.theme || {};
    var pages = data.pages || {};
    var home = pages.home || {};
    var pricing = data.pricing || {};
    var select = document.getElementById('pk');

    // Business contact information
    document.querySelectorAll('a[href^="tel:"]').forEach(function (link) {
      if (business.phone) {
        var digits = business.phone.replace(/\D/g, '');
        if (digits) {
          link.href = 'tel:' + (digits.length === 10 ? '+1' : '+') + digits;
        }
        if (link.classList.contains('tel')) {
          link.textContent = 'Call or text ' + business.phone;
        } else if (link.textContent.indexOf('Call ') !== -1) {
          link.textContent = 'Call ' + business.phone;
        }
      }
    });

    // Homepage hero
    setText(document.querySelector('.hero h1'), home.heroTitle);
    setText(document.querySelector('.hero p.lead'), home.heroLead);

    // About section
    var about = document.querySelector('#about .wrap.about');
    if (about) {
      setText(about.querySelector('h2'), home.aboutHeading);
      var aboutContainer = about.querySelector('div');
      if (aboutContainer && typeof home.aboutCopy === 'string' && home.aboutCopy.trim()) {
        aboutContainer.querySelectorAll('p').forEach(function (p) { p.remove(); });
        home.aboutCopy.split(/\n\s*\n/).forEach(function (paragraph) {
          if (!paragraph.trim()) return;
          var p = document.createElement('p');
          p.textContent = paragraph.trim();
          aboutContainer.appendChild(p);
        });
      }
    }

    // Booking introduction & calendar
    var bookingHeading = document.querySelector('#booking h2');
    if (bookingHeading) {
      setText(bookingHeading.nextElementSibling, home.bookingIntro);
    }

    if (validUrl(business.bookingUrl, 'https://calendar.google.com/')) {
      var calendar = document.getElementById('cal');
      var calendarLink = document.getElementById('calopen');
      if (calendar) { calendar.src = business.bookingUrl; calendar.hidden = false; }
      if (calendarLink) { calendarLink.href = business.bookingUrl.replace('?gv=true', ''); }
      var calendarWrap = document.getElementById('calopenwrap');
      var fallback = document.getElementById('calfallback');
      if (calendarWrap) calendarWrap.hidden = false;
      if (fallback) fallback.hidden = true;
    }

    // Contact form & email
    if (validUrl(business.contactFormEndpoint, 'https://formspree.io/')) {
      var form = document.getElementById('cf');
      if (form) form.action = business.contactFormEndpoint;
    }

    document.querySelectorAll('a[href^="mailto:"]').forEach(function (link) {
      if (business.email) {
        var subject = link.href.split('?')[1];
        link.href = 'mailto:' + business.email + (subject ? '?' + subject : '');
        if (link.textContent.indexOf('@') !== -1) link.textContent = business.email;
      }
    });

    // Package prices (matched by key, falling back to index)
    if (Array.isArray(pricing.packages)) {
      var planList = document.querySelectorAll('.plans .plan');
      pricing.packages.forEach(function (item, index) {
        if (!item) return;
        var plan = item.key
          ? document.querySelector('.plans .plan[data-package="' + item.key + '"]')
          : planList[index];
        if (!plan) plan = planList[index];
        if (plan) {
          setText(plan.querySelector('h3'), item.name);
          setPrice(plan.querySelector('.price'), item.price);
        }
        if (select && item.key) {
          var opt = select.querySelector('option[data-pkg="' + item.key + '"]');
          var pkgMoney = formatMoney(item.price);
          if (opt && pkgMoney) {
            var label = (item.name || opt.textContent.split(' (')[0]) + ' (' + pkgMoney + ')';
            opt.textContent = label;
            opt.value = label;
          }
        }
      });
    }

    // Add-on prices
    if (Array.isArray(pricing.addOns)) {
      var addonElements = document.querySelectorAll('#addon-list dd');
      pricing.addOns.forEach(function (item, index) {
        if (!item) return;
        var key = findAddonKey(item.name);
        var el = key ? document.querySelector('#addon-list dd[data-addon="' + key + '"]') : addonElements[index];
        setPrice(el || addonElements[index], item.price, ' each');
      });
    }

    // Other service prices + booking select options
    if (Array.isArray(pricing.services)) {
      var serviceElements = document.querySelectorAll('#service-list dd');
      var serviceLabels = {
        'new-device': 'New computer or phone setup',
        'password-manager': 'Password manager and extra login step',
        'checkup': '6-month check-up',
        'lesson': 'Tech lesson'
      };
      pricing.services.forEach(function (item, index) {
        if (!item) return;
        var key = findServiceKey(item.name);
        var el = key ? document.querySelector('#service-list dd[data-service="' + key + '"]') : serviceElements[index];
        var isHourly = item.name && item.name.toLowerCase().indexOf('per hour') !== -1;
        var isEach = key === 'new-device';
        setPrice(el || serviceElements[index], item.price, isHourly ? ' per hour' : (isEach ? ' each' : ''));

        if (select && key) {
          var opt = select.querySelector('option[data-service="' + key + '"]');
          var svcMoney = formatMoney(item.price);
          if (opt && svcMoney) {
            var suffix = isHourly ? '/hour' : (isEach ? ' each' : '');
            var label = serviceLabels[key] + ' (' + svcMoney + suffix + ')';
            opt.textContent = label;
            opt.value = label;
          }
        }
      });
    }

    // Travel fee
    if (Number.isFinite(Number(pricing.travelFee)) && Number.isFinite(Number(pricing.travelMiles))) {
      setText(
        document.getElementById('home-travel-note'),
        'All visits are in person at your home. Travel fee: ' +
        formatMoney(pricing.travelFee) + ' for homes ' +
        Number(pricing.travelMiles) + ' or more miles from Lincoln, CA.'
      );
    }

    // Ring doorbell prices + dynamic savings + booking select options
    if (pricing.doorbell) {
      setPrice(document.getElementById('doorbell-with-price'), pricing.doorbell.withDoorbell);
      setPrice(document.getElementById('doorbell-bundle-price'), pricing.doorbell.packageBundle);
      setPrice(document.getElementById('doorbell-install-price'), pricing.doorbell.installationOnly);

      var withAmt = Number(pricing.doorbell.withDoorbell);
      var bundleAmt = Number(pricing.doorbell.packageBundle);
      if (Number.isFinite(withAmt) && Number.isFinite(bundleAmt) && withAmt > bundleAmt) {
        var saveFormatted = formatMoney(withAmt - bundleAmt);
        setText(document.getElementById('doorbell-bundle-save'), 'save ' + saveFormatted);
        setText(document.getElementById('doorbell-bundle-desc'), 'Add it to Basic, Regular, or Premium and take ' + saveFormatted + ' off.');
      }

      if (select) {
        var dbMap = {
          withDoorbell: 'Doorbell + installation',
          packageBundle: 'Doorbell + installation with a package',
          installationOnly: 'Doorbell installation only'
        };
        Object.keys(dbMap).forEach(function (k) {
          var opt = select.querySelector('option[data-doorbell="' + k + '"]');
          var dbMoney = formatMoney(pricing.doorbell[k]);
          if (opt && dbMoney) {
            var label = dbMap[k] + ' (' + dbMoney + ')';
            opt.textContent = label;
            opt.value = label;
          }
        });
      }
    }

    // Frequently asked questions
    if (data.faqs) {
      updateFaq(document.querySelector('#faq .faq'), data.faqs.home);
    }

    // Theme colors & typography
    var root = document.documentElement;
    var colorProperties = {
      background: '--bg', surface: '--surface', ink: '--ink',
      muted: '--muted', brand: '--brand', accent: '--accent'
    };
    Object.keys(colorProperties).forEach(function (key) {
      var value = theme[key];
      if (typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value)) {
        root.style.setProperty(colorProperties[key], value);
      }
    });

    var allowedFonts = ['Atkinson Hyperlegible', 'Arial', 'Verdana', 'Tahoma'];
    if (allowedFonts.indexOf(theme.fontFamily) !== -1) {
      document.body.style.fontFamily = '"' + theme.fontFamily + '", Verdana, Tahoma, sans-serif';
    }

    root.dataset.cyberAnimations = theme.cyberAnimations === false ? 'false' : 'true';
    var animationStyle = document.getElementById('cms-animation-settings');
    if (!animationStyle) {
      animationStyle = document.createElement('style');
      animationStyle.id = 'cms-animation-settings';
      document.head.appendChild(animationStyle);
    }
    animationStyle.textContent =
      theme.cyberAnimations === false
        ? '*{animation:none!important;transition:none!important;scroll-behavior:auto!important}'
        : '';
  }

  fetch(API_URL, { cache: 'no-store' })
    .then(function (response) {
      if (!response.ok) throw new Error('CMS request failed');
      return response.json();
    })
    .then(applyContent)
    .catch(function (error) {
      console.warn('CMS content unavailable; using original homepage content.', error);
    });
})();
</script>

</body>
</html>
EOF

echo "Updating doorbell-installation-lincoln-ca.html..."
cat << 'EOF' > doorbell-installation-lincoln-ca.html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ring Doorbell Installation in Lincoln, CA | Nelson Cyber Care</title>
<meta name="description" content="Ring doorbell installation and secure setup in Lincoln, CA and nearby Placer County. $175 with the doorbell, $85 installation only. In person, flat prices.">
<link rel="canonical" href="https://nelsoncybercare.com/doorbell-installation-lincoln-ca">
<meta name="theme-color" content="#07131d">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/favicon-96.png" type="image/png" sizes="96x96">
<link rel="icon" href="/favicon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Nelson Cyber Care">
<meta property="og:title" content="Ring Doorbell Installation in Lincoln, CA | Nelson Cyber Care">
<meta property="og:description" content="Ring doorbell installation and secure setup in Lincoln, CA and nearby Placer County. $175 with the doorbell, $85 installation only. In person, flat prices.">
<meta property="og:url" content="https://nelsoncybercare.com/doorbell-installation-lincoln-ca">
<meta property="og:image" content="https://nelsoncybercare.com/preview.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&display=swap" rel="stylesheet">
<script>document.documentElement.dataset.theme = "light";</script>
<link rel="stylesheet" href="/styles.css">
</head>
<body>
<header>
  <div class="wrap">
    <a class="logo" href="/">Nelson Cyber Care</a>
    <a class="tel" href="tel:+19166638327">Call or text 916-663-8327</a>
  </div>
</header>
<nav class="tabs" aria-label="Main menu"><div class="wrap">
  <a href="/#home">Home</a>
  <a href="/#about">About</a>
  <a href="/#packages">Packages</a>
  <a href="/#faq">FAQ</a>
  <a href="/#booking" class="cta">Booking</a>
</div></nav>
<main>
  <section class="band page">
    <div class="wrap">
      <h1 id="doorbell-title">Ring doorbell installation in Lincoln, CA</h1>
      <p class="lead" id="doorbell-intro">I install your Ring doorbell and set it up so it protects your home instead of opening a door for hackers. In person, at your home, for a flat price.</p>
      <div class="actions"><a class="btn" href="/#booking">Book a visit</a><a class="btn alt" href="tel:+19166638327">Call or text 916-663-8327</a></div>
    </div>
  </section>
  <section class="page">
    <div class="wrap">
      <h2>What you get</h2>
      <ul>
        <li>Ring doorbell included (battery model, or wired if your home has working doorbell wiring)</li>
        <li>Mounted at your front door and connected to your Wi‑Fi</li>
        <li>Kept on your guest Wi‑Fi, with the signal at your door checked</li>
        <li>An extra login step set up on your Ring account</li>
        <li>Privacy and sharing settings reviewed, plus a quick app walkthrough</li>
      </ul>
    </div>
  </section>
  <section class="band page">
    <div class="wrap">
      <h2>Prices</h2>
      <div class="prices">
        <div><h3>Doorbell + installation</h3><div class="price" id="doorbell-with-price">$175</div><p>The doorbell and everything above.</p></div>
        <div><h3>Bundled with any package</h3><div class="price" id="doorbell-bundle-price">$145</div><p id="doorbell-bundle-desc">Save $30 when you add it to Basic, Regular, or Premium.</p></div>
        <div><h3>Installation only</h3><div class="price" id="doorbell-install-price">$85</div><p>Already have a doorbell? I’ll install and secure it.</p></div>
      </div>
      <p class="note" id="doorbell-travel-note">There’s a $10 travel fee for homes 10 or more miles from Lincoln, CA.</p>
    </div>
  </section>
  <section class="page">
    <div class="wrap">
      <h2>What I can and can’t do</h2>
      <p>Battery doorbells work almost anywhere. A wired doorbell only works if your home already has working doorbell wiring, and I check before we start. I don’t do new wiring or electrical work. Please check your HOA or landlord rules before we install.</p>
    </div>
  </section>
  <section class="band page">
    <div class="wrap">
      <h2>Common questions</h2>
      <div class="faq" id="doorbell-faq">
        <details><summary>Battery or wired?</summary><p>If you don’t have working doorbell wiring, a battery model is the way to go. If you do, either one works, and I’ll check which fits your door.</p></details>
        <details><summary>Do I need a Ring subscription?</summary><p>Recording and some features need a separate Ring subscription. You choose it and pay Ring directly. The doorbell works for live views and alerts without it, but check Ring’s current plans.</p></details>
        <details><summary>Do I need to be home?</summary><p>Yes, someone should be there, because you’ll be entering your own passwords and approving security prompts.</p></details>
      </div>
    </div>
  </section>
  <section class="page">
    <div class="wrap">
      <h2>Ready to book?</h2>
      <p>Pick a time online, or call or text. I reply within one business day. Every visit is in person, at your home, and you always type your own passwords.</p>
      <div class="actions"><a class="btn" href="/#booking">Book a visit</a><a class="btn alt" href="tel:+19166638327">Call or text 916-663-8327</a></div>
    </div>
  </section>
</main>
<footer>
  <div class="wrap">
    <p class="footlinks"><a href="/">Home</a> <a href="/doorbell-installation-lincoln-ca">Ring doorbell installation</a> <a href="/home-tech-help-lincoln-ca">Home tech help</a></p>
    <p>© 2026 Nelson Cyber Care. Tyler Nelson. Lincoln, CA.</p>
    <p>Nelson Cyber Care is an independent business and is not affiliated with or endorsed by the U.S. Marine Corps or the Department of Defense.</p>
  </div>
</footer>
<script>
(async function connectDoorbellCMS() {
  try {
    const response = await fetch("/api/site-content", { cache: "no-store" });
    if (!response.ok) throw new Error("CMS request failed: " + response.status);
    const content = await response.json();
    if (content.schemaVersion !== 1) throw new Error("Unsupported CMS content version.");

    function setText(id, value) {
      const element = document.getElementById(id);
      if (element && value !== undefined && value !== null) element.textContent = String(value);
    }
    function money(value) {
      const amount = Number(value);
      if (!Number.isFinite(amount)) return null;
      return new Intl.NumberFormat("en-US", {
        style: "currency", currency: "USD",
        maximumFractionDigits: 2, minimumFractionDigits: amount % 1 === 0 ? 0 : 2
      }).format(amount);
    }

    const phone = content.business?.phone;
    if (phone) {
      const digits = phone.replace(/\D/g, "");
      document.querySelectorAll('a[href^="tel:"]').forEach((link) => {
        if (digits) link.href = "tel:" + (digits.length === 10 ? "+1" : "+") + digits;
        link.textContent = "Call or text " + phone;
      });
    }

    const page = content.pages?.doorbell;
    if (page) {
      if (page.title) {
        setText("doorbell-title", page.title);
        document.title = page.title + " | Nelson Cyber Care";
        const ogTitle = document.querySelector('meta[property="og:title"]');
        if (ogTitle) ogTitle.content = page.title + " | Nelson Cyber Care";
      }
      if (page.intro) {
        setText("doorbell-intro", page.intro);
        const description = document.querySelector('meta[name="description"]');
        if (description) description.content = page.intro;
        const ogDescription = document.querySelector('meta[property="og:description"]');
        if (ogDescription) ogDescription.content = page.intro;
      }
    }

    const pricing = content.pricing?.doorbell || {};
    const withPrice = money(pricing.withDoorbell);
    const bundlePrice = money(pricing.packageBundle);
    const installPrice = money(pricing.installationOnly);
    if (withPrice) setText("doorbell-with-price", withPrice);
    if (bundlePrice) setText("doorbell-bundle-price", bundlePrice);
    if (installPrice) setText("doorbell-install-price", installPrice);

    const withAmt = Number(pricing.withDoorbell);
    const bundleAmt = Number(pricing.packageBundle);
    if (Number.isFinite(withAmt) && Number.isFinite(bundleAmt) && withAmt > bundleAmt) {
      const savings = money(withAmt - bundleAmt);
      if (savings) setText("doorbell-bundle-desc", `Save ${savings} when you add it to Basic, Regular, or Premium.`);
    }

    const travelFee = money(content.pricing?.travelFee);
    const travelMiles = Number(content.pricing?.travelMiles);
    if (travelFee && Number.isFinite(travelMiles) && travelMiles >= 0) {
      setText("doorbell-travel-note", `There’s a ${travelFee} travel fee for homes ${travelMiles} or more miles from Lincoln, CA.`);
    }

    const faqContainer = document.getElementById("doorbell-faq");
    const faqItems = content.faqs?.doorbell;
    if (faqContainer && Array.isArray(faqItems) && faqItems.length) {
      const fragment = document.createDocumentFragment();
      for (const item of faqItems) {
        if (!item || typeof item.question !== "string" || typeof item.answer !== "string") continue;
        const details = document.createElement("details");
        const summary = document.createElement("summary");
        const answer = document.createElement("p");
        summary.textContent = item.question;
        answer.textContent = item.answer;
        details.appendChild(summary);
        details.appendChild(answer);
        fragment.appendChild(details);
      }
      if (fragment.childNodes.length) faqContainer.replaceChildren(fragment);
    }

    const theme = content.theme || {};
    const root = document.documentElement;
    const colorProperties = {
      background: "--bg", surface: "--surface", ink: "--ink",
      muted: "--muted", brand: "--brand", accent: "--accent"
    };
    for (const [key, property] of Object.entries(colorProperties)) {
      const value = theme[key];
      if (typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value)) {
        root.style.setProperty(property, value);
      }
    }

    const allowedFonts = ["Atkinson Hyperlegible", "Arial", "Verdana", "Tahoma"];
    if (allowedFonts.includes(theme.fontFamily)) {
      document.body.style.fontFamily = `"${theme.fontFamily}", Verdana, Tahoma, sans-serif`;
    }

    let animationStyle = document.getElementById("cms-animation-settings");
    if (theme.cyberAnimations === false) {
      if (!animationStyle) {
        animationStyle = document.createElement("style");
        animationStyle.id = "cms-animation-settings";
        document.head.appendChild(animationStyle);
      }
      animationStyle.textContent = `*, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }`;
    } else if (animationStyle) {
      animationStyle.remove();
    }
  } catch (error) {
    console.warn("Doorbell Installation CMS integration failed. Original page content remains active.", error);
  }
})();
</script>
</body>
</html>
EOF

echo "Updating home-tech-help-lincoln-ca.html..."
cat << 'EOF' > home-tech-help-lincoln-ca.html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Home Tech Help in Lincoln, CA | Nelson Cyber Care</title>
<meta name="description" content="Patient, plain-language help with Wi-Fi, phones, computers, and scams for people of all ages in Lincoln, CA and Placer County. In person, flat prices.">
<link rel="canonical" href="https://nelsoncybercare.com/home-tech-help-lincoln-ca">
<meta name="theme-color" content="#07131d">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/favicon-96.png" type="image/png" sizes="96x96">
<link rel="icon" href="/favicon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Nelson Cyber Care">
<meta property="og:title" content="Home Tech Help in Lincoln, CA | Nelson Cyber Care">
<meta property="og:description" content="Patient, plain-language help with Wi-Fi, phones, computers, and scams for people of all ages in Lincoln, CA and Placer County. In person, flat prices.">
<meta property="og:url" content="https://nelsoncybercare.com/home-tech-help-lincoln-ca">
<meta property="og:image" content="https://nelsoncybercare.com/preview.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&display=swap" rel="stylesheet">
<script>document.documentElement.dataset.theme = "light";</script>
<link rel="stylesheet" href="/styles.css">
</head>
<body>
<header>
  <div class="wrap">
    <a class="logo" href="/">Nelson Cyber Care</a>
    <a class="tel" href="tel:+19166638327">Call or text 916-663-8327</a>
  </div>
</header>
<nav class="tabs" aria-label="Main menu"><div class="wrap">
  <a href="/#home">Home</a>
  <a href="/#about">About</a>
  <a href="/#packages">Packages</a>
  <a href="/#faq">FAQ</a>
  <a href="/#booking" class="cta">Booking</a>
</div></nav>
<main>
  <section class="band page">
    <div class="wrap">
      <h1 id="home-tech-title">Home tech help in Lincoln, CA</h1>
      <p class="lead" id="home-tech-intro">I’m Tyler Nelson, a U.S. Marine Corps Reserve member with cyber training. I help neighbors of every age, and the family members who worry about them, stay safe and comfortable with their devices. Patient, plain language, in person.</p>
      <div class="actions"><a class="btn" href="/#booking">Book a visit</a><a class="btn alt" href="tel:+19166638327">Call or text 916-663-8327</a></div>
    </div>
  </section>
  <section class="page">
    <div class="wrap">
      <h2>What I can help with</h2>
      <ul>
        <li>Make your home Wi‑Fi safer</li>
        <li>Set up a new computer or phone (<span id="home-tech-new-device-price">$80</span> each)</li>
        <li>Password manager setup, plus an extra login step on your accounts (<span id="home-tech-password-price">$50</span>)</li>
        <li>One-on-one tech lessons on phones, email, scams, and everyday tech (<span id="home-tech-lesson-price">$45</span> per hour)</li>
        <li>Tips for spotting scam calls, texts, and emails</li>
      </ul>
    </div>
  </section>
  <section class="band page">
    <div class="wrap">
      <h2>Packages</h2>
      <div class="prices">
        <div><h3>Basic</h3><div class="price" id="home-tech-basic-price">$80</div><p>Lock down your home Wi‑Fi, with a separate guest Wi‑Fi.</p></div>
        <div><h3>Regular</h3><div class="price" id="home-tech-regular-price">$139</div><p>Everything in Basic, plus up to 2 computers protected and updated. Our most popular.</p></div>
        <div><h3>Premium</h3><div class="price" id="home-tech-premium-price">$199</div><p>Everything in Regular, plus up to 4 phones or tablets and 8 smart devices.</p></div>
      </div>
      <p class="note" id="home-tech-travel-note">Every visit is in person. There’s a $10 travel fee for homes 10 or more miles from Lincoln, CA.</p>
    </div>
  </section>
  <section class="page">
    <div class="wrap">
      <h2>Booking for someone else?</h2>
      <p>Family members are welcome to book for a parent, a grandparent, or anyone who could use a hand, and to be there during the visit. They keep control of their own passwords. I never ask for them.</p>
    </div>
  </section>
  <section class="band page">
    <div class="wrap">
      <h2>Common questions</h2>
      <div class="faq" id="home-tech-faq">
        <details><summary>Will you go slowly and explain what you’re doing?</summary><p>Yes. I explain every change in plain language and leave a simple checklist, so you know what was done and why.</p></details>
        <details><summary>Will you ask for my passwords?</summary><p>No. You type in your own passwords and approve your own login prompts. I never ask for, write down, or keep them.</p></details>
        <details><summary>Where do you work?</summary><p>Lincoln, CA and nearby Placer County. Not sure if I cover your address? Call or text and I’ll tell you.</p></details>
      </div>
    </div>
  </section>
  <section class="page">
    <div class="wrap">
      <h2>Ready to book?</h2>
      <p>Pick a time online, or call or text. I reply within one business day. Every visit is in person, at your home, and you always type your own passwords.</p>
      <div class="actions"><a class="btn" href="/#booking">Book a visit</a><a class="btn alt" href="tel:+19166638327">Call or text 916-663-8327</a></div>
    </div>
  </section>
</main>
<footer>
  <div class="wrap">
    <p class="footlinks"><a href="/">Home</a> <a href="/doorbell-installation-lincoln-ca">Ring doorbell installation</a> <a href="/home-tech-help-lincoln-ca">Home tech help</a></p>
    <p>© 2026 Nelson Cyber Care. Tyler Nelson. Lincoln, CA.</p>
    <p>Nelson Cyber Care is an independent business and is not affiliated with or endorsed by the U.S. Marine Corps or the Department of Defense.</p>
  </div>
</footer>
<script>
(async function connectHomeTechCMS() {
  try {
    const response = await fetch("/api/site-content", { cache: "no-store" });
    if (!response.ok) throw new Error("CMS request failed: " + response.status);
    const content = await response.json();
    if (content.schemaVersion !== 1) throw new Error("Unsupported CMS content version.");

    function setText(id, value) {
      const element = document.getElementById(id);
      if (element && value !== undefined && value !== null) element.textContent = String(value);
    }
    function money(value) {
      const amount = Number(value);
      if (!Number.isFinite(amount)) return null;
      return new Intl.NumberFormat("en-US", {
        style: "currency", currency: "USD",
        maximumFractionDigits: 2, minimumFractionDigits: amount % 1 === 0 ? 0 : 2
      }).format(amount);
    }

    const phone = content.business?.phone;
    if (phone) {
      const digits = phone.replace(/\D/g, "");
      document.querySelectorAll('a[href^="tel:"]').forEach((link) => {
        if (digits) link.href = "tel:" + (digits.length === 10 ? "+1" : "+") + digits;
        link.textContent = "Call or text " + phone;
      });
    }

    const page = content.pages?.homeTech;
    if (page) {
      if (page.title) {
        setText("home-tech-title", page.title);
        document.title = page.title + " | Nelson Cyber Care";
        const ogTitle = document.querySelector('meta[property="og:title"]');
        if (ogTitle) ogTitle.content = page.title + " | Nelson Cyber Care";
      }
      if (page.intro) {
        setText("home-tech-intro", page.intro);
        const description = document.querySelector('meta[name="description"]');
        if (description) description.content = page.intro;
        const ogDescription = document.querySelector('meta[property="og:description"]');
        if (ogDescription) ogDescription.content = page.intro;
      }
    }

    const packageElements = {
      basic: "home-tech-basic-price",
      regular: "home-tech-regular-price",
      premium: "home-tech-premium-price"
    };
    for (const item of content.pricing?.packages || []) {
      const id = packageElements[item.key];
      const formatted = money(item.price);
      if (id && formatted) setText(id, formatted);
    }

    for (const service of content.pricing?.services || []) {
      const lower = String(service.name || "").toLowerCase();
      const formatted = money(service.price);
      if (!formatted) continue;
      if (lower.includes("new computer") || lower.includes("new phone")) setText("home-tech-new-device-price", formatted);
      else if (lower.includes("password")) setText("home-tech-password-price", formatted);
      else if (lower.includes("lesson")) setText("home-tech-lesson-price", formatted);
    }

    const travelFee = money(content.pricing?.travelFee);
    const travelMiles = Number(content.pricing?.travelMiles);
    if (travelFee && Number.isFinite(travelMiles) && travelMiles >= 0) {
      setText(
        "home-tech-travel-note",
        `Every visit is in person. There’s a ${travelFee} travel fee for homes ${travelMiles} or more miles from Lincoln, CA.`
      );
    }

    const faqContainer = document.getElementById("home-tech-faq");
    const faqItems = content.faqs?.homeTech;
    if (faqContainer && Array.isArray(faqItems) && faqItems.length) {
      const fragment = document.createDocumentFragment();
      for (const item of faqItems) {
        if (!item || typeof item.question !== "string" || typeof item.answer !== "string") continue;
        const details = document.createElement("details");
        const summary = document.createElement("summary");
        const answer = document.createElement("p");
        summary.textContent = item.question;
        answer.textContent = item.answer;
        details.appendChild(summary);
        details.appendChild(answer);
        fragment.appendChild(details);
      }
      if (fragment.childNodes.length) faqContainer.replaceChildren(fragment);
    }

    const theme = content.theme || {};
    const root = document.documentElement;
    const colorProperties = {
      background: "--bg", surface: "--surface", ink: "--ink",
      muted: "--muted", brand: "--brand", accent: "--accent"
    };
    for (const [key, property] of Object.entries(colorProperties)) {
      const value = theme[key];
      if (typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value)) {
        root.style.setProperty(property, value);
      }
    }

    const allowedFonts = ["Atkinson Hyperlegible", "Arial", "Verdana", "Tahoma"];
    if (allowedFonts.includes(theme.fontFamily)) {
      document.body.style.fontFamily = `"${theme.fontFamily}", Verdana, Tahoma, sans-serif`;
    }

    let animationStyle = document.getElementById("cms-animation-settings");
    if (theme.cyberAnimations === false) {
      if (!animationStyle) {
        animationStyle = document.createElement("style");
        animationStyle.id = "cms-animation-settings";
        document.head.appendChild(animationStyle);
      }
      animationStyle.textContent = `*, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }`;
    } else if (animationStyle) {
      animationStyle.remove();
    }
  } catch (error) {
    console.warn("Home Tech Help CMS integration failed. Original page content remains active.", error);
  }
})();
</script>
</body>
</html>
EOF

echo "Updating robots.txt and sitemap.xml..."
cat << 'EOF' > robots.txt
User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/

Sitemap: https://nelsoncybercare.com/sitemap.xml
EOF

cat << 'EOF' > sitemap.xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://nelsoncybercare.com/</loc>
  </url>
  <url>
    <loc>https://nelsoncybercare.com/doorbell-installation-lincoln-ca</loc>
  </url>
  <url>
    <loc>https://nelsoncybercare.com/home-tech-help-lincoln-ca</loc>
  </url>
</urlset>
EOF

echo "Done! All files updated."