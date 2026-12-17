"""Regression checks for the public site and the review-only importer."""
from pathlib import Path
from unittest.mock import patch
from tempfile import TemporaryDirectory
import os

from bs4 import BeautifulSoup
import sync

out = Path('dist')
def page(name):
    return BeautifulSoup((out/(name+'.html')).read_text(), 'html.parser')

assert page('index').select_one('.hero p').text == '记录所学，分享所思'
assert len(page('index').select('.card')) == 3
assert len(page('course').select('.chapter')) == 18
for n in range(1, 19):
    slug = f'{n:02}'
    chapter = page(slug)
    assert chapter.video['src'] == f'course/{slug}.mp4'
    assert chapter.select_one(f'a[href="course/{slug}.pptx"]')
    assert chapter.select_one(f'img[src="course/diagram{n+1}.png"]')
    assert chapter.select_one('section h2')
    assert (out/f'course/{slug}.mp4').stat().st_size > 10000
for slug in ['gateway-testing', 'mobile', 'atlas', 'inspect', 'bench']:
    assert not page(slug).select('article section :is(code,pre,script,a[href^="http"])')
for slug in ['08','09','16']:
    assert page(slug).select_one('picture source[media]')

with TemporaryDirectory() as tmp:
    root = os.getcwd()
    try:
        os.chdir(tmp)
        Path('drafts').mkdir()
        with patch.object(sync, 'github', return_value={'visibility':'private'}) as api:
            sync.sync('org/secret', {}, 'secret', '')
            api.assert_called_once_with('repos/org/secret')
            assert 'secret' not in Path('drafts/showcase.md').read_text()
        with patch.object(sync,'github',side_effect=[{'visibility':'public'},{'sha':'abc'},'Public notes']):
            sync.sync('org/test', {'title':'test'}, 'test', 'body')
            assert 'draft: true' in Path('drafts/test/abc/test.md').read_text()
    finally:
        os.chdir(root)
print('Site and sync checks passed')
