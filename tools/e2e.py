# Uji end-to-end (Playwright + vite dev server). Dipakai untuk verifikasi; tidak dibutuhkan saat deploy.
import re, sys, json
from playwright.sync_api import sync_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:5199'
SH = '/home/claude/shots'
errors, log = [], []
def shot(page, path):
    page.wait_for_timeout(700); page.screenshot(path=path)
def ok(name, cond, extra=''):
    log.append((name, bool(cond), extra)); print(('PASS ' if cond else 'FAIL ') + name + (' | ' + str(extra) if extra and not cond else ''))
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={'width': 1280, 'height': 800}); pg = ctx.new_page()
    pg.on('pageerror', lambda e: errors.append('pageerror: ' + str(e)))
    pg.on('console', lambda m: errors.append('console.error: ' + m.text) if m.type == 'error' and 'Failed to load resource' not in m.text else None)
    pg.goto(URL); pg.wait_for_selector('.home'); shot(pg, f'{SH}/01_home.png')
    ok('Continue nonaktif tanpa save', pg.get_by_role('button', name='Lanjutkan Perjalanan').is_disabled())
    pg.get_by_role('button', name='Mulai Petualangan').click(); pg.wait_for_url('**/setup')
    pg.get_by_role('button', name='Lanjut').click(force=True); ok('Setup butuh nama+avatar', pg.locator('.error').count() == 1)
    pg.fill('input', 'Ahmad'); pg.locator('.avatar-card').nth(0).click(); ok('8 avatar', pg.locator('.avatar-card').count() == 8)
    shot(pg, f'{SH}/02_setup.png'); pg.get_by_role('button', name='Lanjut').click(); pg.wait_for_url('**/hub')
    pg.get_by_role('button', name='Mulai Menjelajah').click(); shot(pg, f'{SH}/03_hub.png')
    pg.get_by_role('button', name='Buka Peta Sejarah').click(); pg.wait_for_url('**/map')
    ok('7 marker peta', pg.locator('.marker').count() == 7); ok('World 2 terkunci di peta', 'locked' in (pg.locator('.marker').nth(1).get_attribute('class') or ''))
    shot(pg, f'{SH}/04_map.png')
    pg.get_by_role('button', name='Lanjutkan Petualangan').count()
    pg.locator('.marker').nth(0).click(); pg.get_by_role('button', name='Masuk Dunia').click(); pg.wait_for_url('**/world/world_01')
    pg.wait_for_selector('.scene'); shot(pg, f'{SH}/05_world.png')
    # eksplorasi: periksa objek kosakata
    pg.locator('.hs-obj').click(); pg.wait_for_selector('text=Kata baru!', timeout=4000); ok('popup kosakata + XP', pg.get_by_text('Kata baru!').count() == 1); pg.get_by_role('button', name='OK').click()
    ok('+10 XP objek', '10 XP' in pg.locator('.chip').first.inner_text())
    # avatar bergerak
    before = pg.locator('.avatar').evaluate('e=>e.style.left'); sc = pg.locator('.scene').bounding_box(); pg.mouse.click(sc['x'] + sc['width'] * .5, sc['y'] + sc['height'] * .85); pg.wait_for_timeout(300)
    ok('avatar bergerak (tap-to-move)', pg.locator('.avatar').evaluate('e=>e.style.left') != before)
    # NPC -> misi
    pg.locator('.hs-npc').click(); pg.wait_for_url('**/mission/mission_ch01_01', timeout=5000)
    for _ in range(3): pg.locator('.bubble .btn').click()
    pg.wait_for_selector('.cardviewer'); shot(pg, f'{SH}/06_notes.png')
    ok('tantangan terkunci sebelum catatan dibaca', pg.get_by_role('button', name=re.compile('Tantangan Bahasa Arab')).is_disabled())
    n = pg.evaluate("window.__atm.D.chapterById.chapter_01.cards.length")
    for i in range(n - 1): pg.locator('.cardviewer .btn-primary').click()
    pg.locator('.cardviewer .btn-primary').click()  # Selesai
    pg.wait_for_selector('.challenge')
    D = pg.evaluate("window.__atm.D.vocabulary")
    def ans_for_prompt():
        pr = pg.locator('.ch-prompt')
        if pr.locator('.ar').count():
            ar = pr.locator('.ar').first.inner_text(); w = next(v for v in D if v['word']['ar'] == ar); return w['word']['id']
        m = re.search('“(.+)”', pr.inner_text()); w = next(v for v in D if v['word']['id'] == m.group(1)); return w['word']['ar']
    def solve_mcq(wrong_first=False):
        want = ans_for_prompt()
        opts = pg.locator('.answer'); texts = [opts.nth(i).inner_text().split('\n')[-1].strip() for i in range(opts.count())]
        idx = next(i for i, t in enumerate(texts) if t == want)
        if wrong_first:
            opts.nth((idx + 1) % 4).click(); pg.wait_for_selector('.feedback.wrong'); pg.get_by_role('button', name='Coba Lagi').click(); pg.wait_for_selector('.answer:not([disabled])')
        opts.nth(idx).click(); pg.wait_for_selector('.feedback.right')
    solve_mcq(wrong_first=True); ok('salah boleh coba lagi', True); pg.locator('.feedback .btn').click()
    solve_mcq(); pg.locator('.feedback .btn').click(); solve_mcq(); pg.locator('.feedback .btn').click()
    pg.wait_for_selector('.reward'); shot(pg, f'{SH}/07_after_challenge.png')
    pg.get_by_role('button', name='Ke Area Misi').click(); pg.wait_for_url('**/world/world_01')
    pg.locator('.hs-mission').click(); pg.get_by_role('button', name='OK').click()
    xp = int(re.search(r'(\d+) XP', pg.locator('.chip').first.inner_text()).group(1)); ok('XP misi 1 = 175 (10 objek + 20+60+10+25+50)', xp == 175, xp)
    shot(pg, f'{SH}/08_world_after.png')
    # persist setelah reload
    pg.reload(); pg.wait_for_selector('.chip'); xp2 = int(re.search(r'(\d+) XP', pg.locator('.chip').first.inner_text()).group(1)); ok('progres tersimpan setelah refresh', xp2 == 175, xp2)
    # final
    pg.get_by_role('button', name='Mulai Tantangan Akhir').click(); pg.wait_for_url('**/final'); pg.get_by_role('button', name='Mulai Tantangan').click()
    qn = 0
    while True:
        pg.wait_for_timeout(120)
        if pg.locator('.timeline').count():
            ch = pg.evaluate("window.__atm.D.challengeById.final_world_01.timeline.items.map(i=>i.label.id)")
            for _ in range(40):
                cur = [pg.locator('.tl-text').nth(i).inner_text() for i in range(pg.locator('.tl-text').count())]
                bad = next((i for i, (a, c) in enumerate(zip(cur, ch)) if a != c), None)
                if bad is None: break
                j = cur.index(ch[bad]); pg.locator('.tl-card').nth(j).get_by_role('button', name=re.compile('^Naik')).click()
            pg.get_by_role('button', name='Periksa').click(); pg.wait_for_selector('.feedback.right'); pg.get_by_role('button', name='Selesai').click(); break
        solve_mcq(); pg.locator('.feedback .btn').click(); qn += 1
    pg.wait_for_selector('.result'); ok('Final lulus', pg.locator('.result').inner_text().startswith('Lulus'), pg.locator('.result').inner_text()[:80])
    shot(pg, f'{SH}/09_final_result.png')
    pg.get_by_role('button', name='Ke Peta').click(); pg.wait_for_url('**/map')
    ok('World 2 terbuka setelah final', 'locked' not in (pg.locator('.marker').nth(1).get_attribute('class') or ''))
    # paspor & jurnal
    pg.goto(URL + '/passport'); pg.wait_for_selector('.passport'); shot(pg, f'{SH}/10_passport.png')
    ok('paspor menampilkan nama', 'Ahmad' in pg.locator('.pass-data').inner_text()); ok('paspor 1 stempel', pg.locator('.stamps-row .stamp-tile.found').count() >= 1)
    pg.goto(URL + '/journal'); pg.wait_for_selector('.book'); shot(pg, f'{SH}/11_journal.png')
    # bahasa Arab / RTL
    pg.get_by_role('button', name='العربية').first.click(); pg.wait_for_timeout(200)
    ok('RTL aktif', pg.evaluate("document.documentElement.dir") == 'rtl'); shot(pg, f'{SH}/12_journal_ar.png')
    pg.goto(URL + '/world/world_01'); pg.wait_for_selector('.scene'); shot(pg, f'{SH}/13_world_ar.png')
    ok('bahasa tersimpan setelah pindah halaman', pg.evaluate("document.documentElement.lang") == 'ar')
    # akses dunia terkunci
    pg.goto(URL + '/world/world_03'); pg.wait_for_url('**/map'); ok('dunia terkunci diarahkan ke peta', True)
    # mobile
    m = b.new_context(viewport={'width': 390, 'height': 800}, is_mobile=True, has_touch=True, storage_state=ctx.storage_state()); mp = m.new_page()
    mp.goto(URL + '/world/world_01'); mp.wait_for_selector('.scene'); shot(mp, f'{SH}/14_mobile_world.png')
    ok('mobile: tidak ada scroll horizontal', mp.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1"), mp.evaluate("document.documentElement.scrollWidth"))
    mp.goto(URL + '/'); mp.wait_for_selector('.home'); shot(mp, f'{SH}/15_mobile_home.png')
    # save rusak
    bad = b.new_context(); bp = bad.new_page(); bp.goto(URL); bp.evaluate("localStorage.setItem('atm.save.v1','{rusak')"); bp.reload(); bp.wait_for_selector('.home')
    ok('save rusak tidak membuat crash', bp.get_by_role('button', name='Lanjutkan Perjalanan').is_disabled())
    b.close()
print('\nERRORS:', errors if errors else 'none')
print('RESULT:', sum(1 for _, c, _ in log if c), '/', len(log), 'pass')
