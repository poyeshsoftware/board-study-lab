"""Run from the tutorial folder with the Python playwright package and Chromium."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright


def check(page, mobile):
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(Path(__file__).with_name('index.html').resolve().as_uri())
    page.set_default_timeout(4000)
    page.locator('canvas').wait_for()
    def read():
        return tuple(int(page.locator('#'+k).inner_text()) for k in ('size','bindings','total'))
    for mode in ('broken','fixed'):
        for count in (0, 1, 2, 10):
            page.locator('#'+mode).click()
            assert read() == (0,1,0), read()
            for _ in range(count):
                page.locator('#reshape').click()
            times = min(8,count+1) if mode=='broken' else 1
            assert read() == (count,times,0), read()
            rail=page.locator('canvas')
            if mobile:
                rail.tap()
            else:
                rail.click()
            assert read() == (count,times,times), read()
            page.locator('#step').press('Enter')
            assert read() == (count,times,2*times), read()
            page.locator('#step').press('Space')
            assert read() == (count,times,3*times), read()
            page.locator('#reshape').click()
            assert read()[2]==3*times
            page.locator('#clear').click()
            assert read()==(0,1,0)
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.locator('#broken').click()
    page.locator('#reshape').click()
    page.locator('#reshape').click()
    vp = page.viewport_size
    for new_width in [640,1024,320,vp['width']]:
        page.set_viewport_size(dict(width=new_width,height=vp['height']))
        page.evaluate("() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(() => ok(true))))")
        assert read()==(2,3,0), read()
    page.locator('#step').press('Enter')
    assert read()==(2,3,3), read()
    assert not errors,errors
    print('PASS',page.viewport_size,'touch' if mobile else 'mouse')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROME_PATH') or None)
        for width,mobile,motion in [(1220,False,'no-preference'), (375,True,'no-preference'),(320,True,'reduce')]:
            page = browser.new_page(viewport={'width':width,'height':840},has_touch=mobile,reduced_motion=motion)
            check(page,mobile)
            page.close()
        browser.close()
