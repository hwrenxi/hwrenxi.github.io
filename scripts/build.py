"""Generate static pages. Only reviewed sources and public assets enter dist."""
import datetime
import json
import re
import shutil
import subprocess
from pathlib import Path
from urllib.parse import urlsplit, unquote

import mistune
import yaml
from bs4 import BeautifulSoup
from jinja2 import Environment, FileSystemLoader, select_autoescape

out = Path('dist')
md = mistune.create_markdown(escape=False, plugins=['table', 'strikethrough', 'task_lists'])
env = Environment(loader=FileSystemLoader('templates'), autoescape=select_autoescape())
template = env.get_template('page.html')
nav = dict(index='首页', works='作品', course='课程', posts='文章', archive='归档', about='关于')
pages = dict(nav, search='搜索', tags='标签', categories='分类', updates='近期更新')
items = {}
chapters = []
sensitive = re.compile(r'-----BEGIN [^\n]*PRIVATE KEY|github_pat_\w{20}|gh[pousr]_\w{25}|sk-\w{24}|(?:password|api_key|密码)\s*[:=：]\s*\S{5,}|\b(?:10\.\d+|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.\d+\.\d+', re.I)


def add(path, data, body, kind):
    slug = path.stem
    if not re.fullmatch('[a-z0-9]+(?:-[a-z0-9]+)*', slug) or slug in items or slug in pages and kind != 'course':
        raise ValueError(f'Invalid or duplicate slug: {slug}')
    if not (data.get('title') and data.get('category') and isinstance(data.get('tags'), list)):
        raise ValueError(f'Missing title, category or tags: {path}')
    date = str(data['date'])
    modified = subprocess.check_output(
        ['git', 'log', '-1', '--format=%cI', '--', str(path)], text=True).strip()
    updated = max(date, modified[:10], str(data.get('updated', date)))
    for value in (date, updated):
        datetime.date.fromisoformat(value)
    soup = BeautifulSoup(md(body), 'html.parser')
    if kind == 'projects':
        data.setdefault('cover', 'assets/default.svg')
        data['tags'] = list(dict.fromkeys([*data['tags'], '工程实践']))
        if data.get('visibility') == 'public':
            if not re.fullmatch(r'https://github.com/[\w.-]+/[\w.-]+', data.get('repo', '')):
                raise ValueError(f'Public project requires a GitHub URL: {path}')
        elif data.get('visibility') != 'showcase' or data.get('repo') or soup.select('code,pre,script,iframe,[href^="http"],[src^="http"]'):
            raise ValueError(f'Check showcase for source code or external URLs: {path}')
    if kind == 'course':
        n = {'course': 1, 'prompts': 20}.get(slug)
        if not n:
            n = int(slug) + 1
            chapters.append(slug)
        for i, block in enumerate(soup.select('pre > code.language-mermaid'), n):
            src = f'course/diagram{i}.png'
            link = soup.new_tag('a', href=src)
            link.append(soup.new_tag('img', src=src, alt=data['title']+' · 流程图', loading='lazy'))
            block.parent.replace_with(link)
        for a in soup.select('a[href]'):
            url = a['href']
            if url.endswith('.md') and '/' not in url:
                a['href'] = url[:-3]+'.html'
            elif url.endswith(('.mp4', '.pptx', '.png')) and '/' not in url:
                a['href'] = 'course/'+url
        for img in soup.select('img[src^="steps"]'):
            img['src'] = 'course/'+img['src']
            picture = soup.new_tag('picture')
            img.wrap(picture)
            picture.insert(0, soup.new_tag('source', media='(prefers-reduced-motion: reduce)', srcset=img['src'].replace('.gif','.png')))
        for i, img in enumerate(soup.select('img[src^="data:"]'), 1):
            img['src'] = f'course/example{i}.'+('gif' if 'gif' in img['src'][:20] else 'png')
    for table in soup.select('table'):
        table.wrap(soup.new_tag('div', attrs={'class':'scroll', 'tabindex':'0'}))
    text = soup.get_text(' ', strip=True)
    data.update(year=date[:4],id=slug, kind=kind, date=date, updated=updated, body=str(soup), text=text)
    data.setdefault('summary', text[:80])
    data['modified'] = modified or updated
    items[slug] = data


def load():
    for path in sorted(Path('content').glob('*/*.md')):
        raw = path.read_text()
        if sensitive.search(raw):
            raise ValueError(f'Potential sensitive value in {path}')
        _, header, body = raw.split('---\n', 2)
        data = yaml.safe_load(header)
        if data.get('draft'):
            raise ValueError('Keep unpublished drafts outside the public repository')
        add(path, data, body, path.parent.name)
    for path in sorted(Path('course').glob('*.md')):
        if sensitive.search(path.read_text()):
            raise ValueError(f'Check sensitive values in {path}')
        title, body = path.read_text().split('\n', 1)
        add(path, dict(title=title.lstrip('# '), category='模型评测课程', date='2026-12-17',
                       tags=['提示词'] if path.stem == 'prompts' else ['模型评测','昇腾']), body, 'course')


def build():
    load()
    if out.exists():
        shutil.rmtree(out)
    out.mkdir()
    for folder in ('course', 'assets'):
        for src in Path(folder).rglob('*'):
            if src.is_file() and src.suffix.lower() in {'.png','.jpg','.webp','.gif','.svg','.mp4','.pptx','.md'}:
                (out/src).parent.mkdir(exist_ok=True, parents=True)
                shutil.copyfile(src, out/src)
    for name in ['rx.svg','dusk.svg','blog.js','style.css']:
        shutil.copyfile(name, out/name)
    ordered = sorted(items.values(), key=lambda x: (x['updated'], x['date'], x['modified']), reverse=True)
    projects = sorted([x for x in ordered if x['kind']=='projects'], key=lambda x:not x.get('featured'))
    posts = [x for x in ordered if x['kind']=='posts']
    index = [{k:x[k] for k in ['id','title','category','tags','text','updated']} for x in ordered]
    (out/'search.js').write_text('const entries = '+json.dumps(index, ensure_ascii=False))
    for slug in dict.fromkeys([*pages, *items]):
        item = items.get(slug)
        active = item['kind'] if item else slug
        if active == 'projects':
            active = 'works'
        html = template.render(slug=slug, nav=nav, active=active, item=item, items=items,
            title=item['title'] if item else pages[slug], chapters=chapters, ordered=ordered,
            projects=projects, posts=posts, about=md(Path('content/about.md').read_text()))
        (out/(slug+'.html')).write_text(html)
    for page in out.glob('*.html'):
        soup = BeautifulSoup(page.read_text(), 'html.parser')
        for node in soup.select('[href],[src]'):
            link = urlsplit(node.get('href',node.get('src')))
            if not link.scheme and link.path and not (out/unquote(link.path.lstrip('/'))).is_file():
                raise ValueError(f'{page}: broken link {link.path}')
    print(f'{len(projects)} projects, {len(posts)} articles, {len(chapters)} chapters, all local links resolved')


if __name__ == '__main__':
    build()
