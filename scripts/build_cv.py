"""Create a searchable, single-column CV from the same content used on the site."""
import json
from pathlib import Path
from xml.sax.saxutils import escape
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, HRFlowable, KeepTogether
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
cv = json.loads((ROOT / 'src/data/cvContent.json').read_text(encoding='utf-8'))
OUTPUT = ROOT / 'public/assets/Olude_Ifeoluwa_CV.pdf'
ink = colors.HexColor('#172336')
muted = colors.HexColor('#4b5b70')
accent = colors.HexColor('#175a70')
styles = {
    'name': ParagraphStyle('name', fontName='Helvetica-Bold', fontSize=25, leading=29, textColor=ink, spaceAfter=4),
    'title': ParagraphStyle('title', fontName='Helvetica', fontSize=10.5, leading=14, textColor=accent, spaceAfter=8),
    'body': ParagraphStyle('body', fontName='Helvetica', fontSize=9.3, leading=13, textColor=ink, spaceAfter=3),
    'contact': ParagraphStyle('contact', fontName='Helvetica', fontSize=8.8, leading=13, textColor=muted, spaceAfter=1),
    'section': ParagraphStyle('section', fontName='Helvetica-Bold', fontSize=9.7, leading=14, textColor=accent, spaceBefore=12, spaceAfter=6),
    'project': ParagraphStyle('project', fontName='Helvetica-Bold', fontSize=9.5, leading=13, textColor=ink, spaceAfter=2),
    'bullet': ParagraphStyle('bullet', fontName='Helvetica', fontSize=9.1, leading=12.5, textColor=ink, leftIndent=10, firstLineIndent=-8, spaceAfter=2),
}
story = []
def p(text, kind='body'):
    return Paragraph(text, styles[kind])
def section(title):
    story.append(p(title.upper(), 'section'))
def link(url, label):
    return f'<link href="{escape(url)}" color="#175a70">{escape(label)}</link>'

story += [p(escape(cv['name']), 'name'), p(escape(cv['title']), 'title')]
story.append(p(f"{escape(cv['location'])} &nbsp; | &nbsp; {escape(cv['phone'])} &nbsp; | &nbsp; {link('mailto:' + cv['email'], cv['email'])}", 'contact'))
story.append(p(f"{link(cv['linkedin'], 'linkedin.com/in/olude-ifeoluwa-a15828386')} &nbsp; | &nbsp; {link(cv['github'], 'github.com/oludeifeoluwa')}", 'contact'))
story += [Spacer(1, 10), HRFlowable(width='100%', thickness=1, color=colors.HexColor('#d5dee6'))]
section('Profile')
story.append(p(escape(cv['summary'])))
section('Technical skills')
for skill in cv['skills']:
    story.append(p(f"<b>{escape(skill['label'])}:</b> {escape(skill['text'])}"))
section('Education')
education = cv['education']
story.append(p(f"<b>{escape(education['degree'])}</b> | {escape(education['institution'])} | {escape(education['period'])}"))
story.append(p(escape(education['status']), 'contact'))
section('Project experience')
for project in cv['projects']:
    block = [p(f"{escape(project['title'])} <font name='Helvetica' color='#4b5b70'>| {escape(project['tool'])} | {escape(project['year'])}</font>", 'project')]
    for bullet in project['bullets']:
        block.append(p('- ' + escape(bullet), 'bullet'))
    block.append(Spacer(1, 5))
    story.append(KeepTogether(block))
section('Certifications & recognition')
for credential in cv['credentials']:
    story.append(p(f"<b>{escape(credential['title'])}</b> - {escape(credential['detail'])}", 'contact'))

document = SimpleDocTemplate(str(OUTPUT), pagesize=A4, rightMargin=42, leftMargin=42, topMargin=35, bottomMargin=30,
    title='Olude Ifeoluwa - Curriculum Vitae', author=cv['name'])
document.build(story)
reader = PdfReader(OUTPUT)
assert len(reader.pages) == 1, f'CV unexpectedly spans {len(reader.pages)} pages'
text = reader.pages[0].extract_text()
for required in [cv['name'], cv['email'], '420', 'Mountain Top University', 'APtech']:
    assert required in text, required
print(f'Created a searchable {len(reader.pages)}-page CV: {OUTPUT.name}')
