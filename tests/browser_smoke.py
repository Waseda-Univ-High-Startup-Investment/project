# /// script
# requires-python = ">=3.12"
# dependencies = ["playwright>=1.50,<2"]
# ///
"""Local-only browser checks. External navigation is mocked; nothing is sent."""
import argparse
import json
import os
from pathlib import Path
import sys
import subprocess
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright, expect

parser = argparse.ArgumentParser(description='Local browser checks with mocked external submissions')
parser.add_argument('url', nargs='?', help='Local preview URL (normally supplied by npm run test:browser)')
parser.add_argument('--install-browser', action='store_true', help='Install Chromium matching the locked Playwright version')
parser.add_argument('--with-deps', action='store_true', help='Install Chromium system libraries (for Linux CI)')
args = parser.parse_args()
if args.with_deps and not args.install_browser:
    parser.error('--with-deps requires --install-browser')
if args.install_browser:
    install_command = [sys.executable, '-m', 'playwright', 'install', 'chromium', '--no-shell']
    if args.with_deps:
        install_command.append('--with-deps')
    subprocess.run(install_command, check=True,
                   creationflags=subprocess.CREATE_NO_WINDOW if os.name == 'nt' else 0)
    sys.exit(0)
if not args.url:
    parser.error('Use npm run test:browser, or provide a local preview URL')
origin = args.url.rstrip('/')
assert urlparse(origin).hostname in ('127.0.0.1', 'localhost'), 'Only local previews are allowed'
results = Path('test-results')
results.mkdir(exist_ok=True)
pages = ['index', 'content', 'achievement', 'member', 'information', 'faq', 'contact', 'contact-thankyou', '2023']
errors = []
checks = []

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, channel='chromium')
    context = browser.new_context(reduced_motion='reduce', locale='ja-JP')
    # Block external traffic. The form link opens a mocked page below.
    context.route('**/*', lambda route: route.continue_() if urlparse(route.request.url).netloc == urlparse(origin).netloc else route.abort())
    page = context.new_page()
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('response', lambda response: errors.append(f'{response.status}: {response.url}') if response.status >= 400 else None)

    def visit(name):
        page.goto(f'{origin}/{name}.html')
        page.wait_for_load_state('networkidle')
        expect(page.locator('main')).to_be_visible()

    try:
        # Inspect the rendered UI before choosing interactive selectors.
        visit('index')
        (results / 'home-dom.html').write_text(page.content(), encoding='utf-8')
        for width in [320, 390, 768, 1068, 1440]:
            page.set_viewport_size({'width': width, 'height': 900})
            for name in pages:
                visit(name)
                overflow = page.evaluate('''() => ({width: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth,
                  offenders: [...document.querySelectorAll('main *, footer *')].filter(el => {const r=el.getBoundingClientRect(); return r.width && (r.right > innerWidth+1 || r.left < -1)}).map(el => el.tagName+'.'+el.className).slice(0, 6)})''')
                assert overflow['scroll'] <= overflow['width'] + 1 and not overflow['offenders'], f'{name} at {width}px overflows: {overflow}'
                checks.append(f'{name}: layout {width}px')
                if name == 'index':
                    expect(page.get_by_role('heading', level=1)).to_contain_text('起業・投資')
                    page.screenshot(path=str(results / f'home-{width}.png'), full_page=True)

        page.set_viewport_size({'width': 390, 'height': 844})
        visit('index')
        page.keyboard.press('Tab')
        expect(page.get_by_role('link', name='本文へ移動')).to_be_focused()
        page.keyboard.press('Enter')
        expect(page.locator('#main-content')).to_be_focused()
        toggle = page.get_by_role('button', name='メニューを開く')
        toggle.click()
        expect(page.locator('#mobile-navigation')).not_to_have_attribute('inert', '')
        expect(page.get_by_role('button', name='メニューを閉じる')).to_have_attribute('aria-expanded', 'true')
        page.keyboard.press('Escape')
        expect(toggle).to_be_focused()
        expect(toggle).to_have_attribute('aria-expanded', 'false')
        toggle.press('Space')
        page.locator('#mobile-navigation').get_by_role('link', name='よくある質問', exact=True).click()
        page.wait_for_load_state('networkidle')
        expect(page).to_have_url(f'{origin}/faq.html')
        current = page.locator('#site-footer a[aria-current="page"]')
        assert 'underline' in current.evaluate('(el) => getComputedStyle(el).textDecorationLine')
        checks.append('keyboard skip link, mobile menu, Escape and current page')

        for name in ['content', 'faq']:
            visit(name)
            button = page.locator('.accordion-btn').first
            panel = page.locator('.accordion-content').first
            expect(panel).to_be_hidden()
            button.focus()
            button.press('Enter')
            expect(panel).to_be_visible()
            expect(button).to_have_attribute('aria-expanded', 'true')
            button.press('Space')
            expect(panel).to_be_hidden()
            checks.append(f'{name}: keyboard accordion')

        visit('index')
        page.locator('.home-actions').get_by_role('link', name='参加・見学について相談する').click()
        page.wait_for_load_state('networkidle')
        expect(page).to_have_url(f'{origin}/contact.html')
        expect(page.get_by_text('外部サイトのGoogleフォームが別タブで開きます', exact=False)).to_be_visible()
        link = page.get_by_role('link', name='お問い合わせ用Googleフォームを開く')
        form_url = 'https://docs.google.com/forms/d/e/1FAIpQLSevS8NUXLpUDuN846RX08sfW-suYv_0ZJqd7qcFiNjDBBqhwA/viewform?usp=publish-editor'
        expect(link).to_have_attribute('href', form_url)
        expect(link).to_have_attribute('target', '_blank')
        expect(link).to_have_attribute('rel', 'noopener noreferrer')
        expect(page.locator('form, iframe')).to_have_count(0)
        checks.append('contact: external form explanation and correct link')
        context.route('https://docs.google.com/forms/**', lambda route: route.fulfill(status=200, content_type='text/html', body='<html><body>Mock Google Form</body></html>'))
        with context.expect_page() as popup_info:
            link.click()
        popup = popup_info.value
        popup.wait_for_load_state('domcontentloaded')
        expect(popup).to_have_url(form_url)
        expect(popup.get_by_text('Mock Google Form')).to_be_visible()
        expect(page).to_have_url(f'{origin}/contact.html')
        popup.close()
        checks.append('contact: opens specified form in a separate tab (mocked)')
        page.screenshot(path=str(results / 'contact-390.png'), full_page=True)
        assert not errors, errors
        print(f'PASS: {len(checks)} browser checks. Screenshots: test-results/home-*.png')
    except Exception:
        page.screenshot(path=str(results / 'failure.png'), full_page=True)
        raise
    finally:
        (results / 'browser-report.json').write_text(json.dumps({'checks': checks, 'errors': errors}, ensure_ascii=False, indent=2), encoding='utf-8')
        context.close()
        browser.close()
