"""Generate review drafts only. Never copy a private repository's README."""
import argparse
import datetime
import json
from pathlib import Path
import re
import subprocess
import yaml

from build import sensitive


def github(endpoint, raw=False):
    cmd = ['gh', 'api', endpoint]
    if raw:
        cmd.extend(['-H', 'Accept: application/vnd.github.raw+json'])
    result = subprocess.check_output(cmd, text=True)
    return result if raw else json.loads(result)


def sync(repo, data, slug, body):
    if not re.fullmatch(r'[\w.-]+/[\w.-]+', repo):
        raise ValueError('Expected owner/repository')
    info = github('repos/'+repo)
    if info['visibility'] != 'public':
        if not data:
            # Local only, no identifiers, description or code.
            dest = Path('drafts/showcase.md')
            with dest.open('x') as file:
                file.write('---\ntitle: 请填写公开标题\ncategory: 工程实践\ntags: []\ndate: '
                           + str(datetime.date.today()) + '\nvisibility: showcase\ndraft: true\n---\n\n请填写脱敏的项目介绍。\n')
        print('Non-public source skipped. No contents requested.')
        return
    sha = github('repos/'+repo+'/commits/HEAD')['sha']
    if data.get('revision') == sha:
        print(repo, 'unchanged')
        return
    notes = github('repos/'+repo+'/readme?ref='+sha, raw=True)
    if sensitive.search(notes):
        raise ValueError('Review upstream text locally before importing')
    if not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*', slug):
        raise ValueError('Use a lowercase kebab-case slug')
    if not data:
        if Path('content/projects/'+slug+'.md').exists():
            raise ValueError('Existing project, choose a different slug')
        data = dict(title=info['name'], category='工程实践', tags=info['topics'],
                    date=str(datetime.date.today()), visibility='public', repo=info['html_url'])
        body = '\n'+(info.get('description') or '请补充项目介绍')+'\n'
    data.update(revision=sha, draft=True)
    draft = '---\n'+yaml.safe_dump(data, allow_unicode=True, sort_keys=False)+'---\n'+body
    if sensitive.search(draft):
        raise ValueError('Review draft locally')
    folder = Path('drafts') / slug / sha
    folder.mkdir(parents=True, exist_ok=True)
    (folder/'upstream.txt').write_text(notes)
    with (folder/(slug+'.md')).open('x') as file:
        file.write(draft)
    print(repo, 'review', folder)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('repository', nargs='?')
    parser.add_argument('--slug')
    args = parser.parse_args()
    Path('drafts').mkdir(exist_ok=True)
    pending = args.repository
    for path in Path('content/projects').glob('*.md'):
        _, header, body = path.read_text().split('---\n', 2)
        data = yaml.safe_load(header)
        if data.get('visibility') != 'public':
            continue
        repo = data['repo'].removeprefix('https://github.com/')
        if not args.repository or args.repository == repo:
            sync(repo, data, path.stem, body)
            pending = None
    if pending:
        sync(pending, {}, args.slug or pending.split('/')[-1].lower().replace('_','-'), '')
