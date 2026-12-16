#!/usr/bin/env python3
# Generates the v2 canvas files: one design system, shared chrome, every screen themed.
import json, os, sys
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)

FONT = "-apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, system-ui, sans-serif"

def page(title, body, js, props='{"dark":{"editor":"boolean","default":false},"$preview":{"width":390,"height":844}}'):
    return """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>""" + title + """</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400;14..32,500;14..32,600;14..32,700&amp;display=swap" rel="stylesheet">
<style>
body{margin:0}
a{color:inherit}
a:focus-visible,button:focus-visible{outline:2px solid #0A84FF;outline-offset:2px}
button{-webkit-tap-highlight-color:transparent}
</style>
</helmet>
""" + body + """
</x-dc>
<script type="text/x-dc" data-dc-script data-props='""" + props + """'>
class Component extends DCLogic {
""" + js + """
}
</script>
</body>
</html>
"""

THEME = r"""
  theme() {
    const d = !!this.props.dark;
    return d ? { bg: '#000000', surface: '#1C1C1E', fill: '#2C2C2E', segOn: '#636366', label: '#F5F5F7', sec: '#A1A1A6', sep: '#38383A', btn: '#F5F5F7', btnText: '#000000', green: '#30D158', greenBg: 'rgba(48,209,88,0.16)', amber: '#FFB340', amberFill: '#FFB340', amberBg: 'rgba(255,179,64,0.16)', glass: 'rgba(28,28,30,0.78)', glassBtn: 'rgba(255,255,255,0.10)', shadow: 'none', swOff: '#39393D', ring: 'rgba(255,255,255,0.10)' }
      : { bg: '#F5F5F7', surface: '#FFFFFF', fill: '#E8E8ED', segOn: '#FFFFFF', label: '#1D1D1F', sec: '#636366', sep: '#D2D2D7', btn: '#1D1D1F', btnText: '#FFFFFF', green: '#1A7F37', greenBg: 'rgba(26,127,55,0.10)', amber: '#A35400', amberFill: '#F5A524', amberBg: 'rgba(245,165,36,0.16)', glass: 'rgba(255,255,255,0.78)', glassBtn: 'rgba(0,0,0,0.05)', shadow: '0 1px 2px rgba(0,0,0,0.04), 0 10px 30px rgba(0,0,0,0.06)', swOff: '#E9E9EB', ring: 'rgba(0,0,0,0.06)' };
  }
  seg(on, t) { return 'flex: 1; min-height: 40px; border: 0; border-radius: 9px; font: inherit; font-size: 14px; font-weight: ' + (on ? 600 : 500) + '; letter-spacing: -0.01em; cursor: pointer; color: ' + t.label + '; background: ' + (on ? t.segOn : 'transparent') + '; box-shadow: ' + (on ? '0 1px 4px rgba(0,0,0,0.14)' : 'none'); }
  sw(on, t) { return { track: 'flex: none; width: 51px; height: 31px; border-radius: 16px; padding: 2px; box-sizing: border-box; display: flex; align-items: center; justify-content: ' + (on ? 'flex-end' : 'flex-start') + '; background: ' + (on ? '#34C759' : t.swOff), knob: 'width: 27px; height: 27px; border-radius: 14px; background: #FFFFFF; box-shadow: 0 2px 6px rgba(0,0,0,0.2)' }; }
  chk(on, t) { return 'flex: none; width: 24px; height: 24px; border-radius: 12px; box-sizing: border-box; display: flex; align-items: center; justify-content: center; ' + (on ? 'background: ' + t.green : 'border: 1.5px solid ' + t.sep); }
"""

def root(inner, extra=""):
    return ('<div style="width: 390px; height: 844px; box-sizing: border-box; overflow: hidden; position: relative; background: {{t.bg}}; color: {{t.label}}; font-family: ' + FONT +
            '; -webkit-font-smoothing: antialiased; display: flex; flex-direction: column' + extra + '">\n' + inner + '\n</div>')

CHEV_L = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"></path></svg>'
CHEV_R = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"></path></svg>'
CHECK = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg>'
CLOSE = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg>'

def nav(back, center="", right='<span style="width: 44px"></span>', label="Back"):
    return ('<div style="height: 52px; flex: none; display: flex; align-items: center; justify-content: space-between; padding: 6px 12px 0">'
            '<a href="' + back + '" aria-label="' + label + '" style="width: 44px; height: 44px; border-radius: 22px; display: flex; align-items: center; justify-content: center; color: {{t.label}}; background: {{t.glassBtn}}">' + (CLOSE if label == "Close" else CHEV_L) + '</a>'
            + center + right + '</div>')

def primary(href, text, extra=""):
    return ('<a href="' + href + '" style="height: 52px; flex: none; border-radius: 26px; background: {{t.btn}}; color: {{t.btnText}}; display: flex; align-items: center; justify-content: center; text-decoration: none; font-size: 17px; font-weight: 600; letter-spacing: -0.01em' + extra + '">' + text + '</a>')

def bottom(inner):
    return '<div style="flex: none; padding: 12px 20px 34px; display: flex; flex-direction: column; gap: 10px">' + inner + '</div>'

def eyebrow(text, color="{{t.sec}}"):
    return '<span style="font-size: 13px; font-weight: 600; letter-spacing: -0.005em; color: ' + color + '">' + text + '</span>'

def h1(text, size=28):
    lh = {34: 1.12, 28: 1.16}[size]
    return '<h1 style="margin: 0; font-size: ' + str(size) + 'px; line-height: ' + str(lh) + '; font-weight: 700; letter-spacing: -0.025em">' + text + '</h1>'

def sep(indent=16):
    return '<div style="height: 0.5px; background: {{t.sep}}; margin-left: ' + str(indent) + 'px"></div>'

ICONS = {
 'moon': '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"></path>',
 'ask': '<circle cx="11" cy="11" r="6.5"></circle><path d="M20 20l-4.2-4.2"></path>',
 'map': '<circle cx="6" cy="6.5" r="2.4"></circle><circle cx="18" cy="6" r="2.4"></circle><circle cx="12" cy="18" r="2.4"></circle><path d="M7.6 8.4l3.2 7.4M16.6 8l-3.4 7.8M8.4 6.4h7.2"></path>',
 'you': '<circle cx="12" cy="8" r="3.6"></circle><path d="M4.5 20c0-4 3.4-6.8 7.5-6.8s7.5 2.8 7.5 6.8"></path>',
 'family': '<circle cx="9" cy="8" r="3.2"></circle><circle cx="17.5" cy="9.5" r="2.5"></circle><path d="M3 20c0-3.6 2.7-6.2 6-6.2s6 2.6 6 6.2M15.4 20c.2-2.7 1.8-4.6 4.1-4.6 1 0 1.7.3 2.5.9"></path>',
}
def icon(name, size=24, sw=1.8):
    return '<svg width="' + str(size) + '" height="' + str(size) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + str(sw) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + '</svg>'

def tabbar(active):
    items = [('Tonight', 'moon', 'Tonight.dc.html'), ('Ask', 'ask', 'Ask.dc.html'), ('Map', 'map', 'Map.dc.html'), ('You', 'you', 'Membership.dc.html')]
    s = ('<nav aria-label="Tabs" style="position: absolute; left: 24px; right: 24px; bottom: 26px; height: 64px; border-radius: 32px; background: {{t.glass}}; backdrop-filter: blur(24px) saturate(180%); -webkit-backdrop-filter: blur(24px) saturate(180%); box-shadow: 0 0 0 0.5px {{t.ring}}, 0 10px 30px rgba(0,0,0,0.12); display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); padding: 6px; box-sizing: border-box; gap: 2px">')
    for lab, ic, href in items:
        on = lab == active
        s += ('<a href="' + href + '"' + (' aria-current="page"' if on else '') + ' style="border-radius: 26px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; text-decoration: none; font-size: 10px; font-weight: 600; letter-spacing: 0.01em; '
              + ('background: {{t.fill}}; color: {{t.label}}' if on else 'color: {{t.sec}}') + '">' + icon(ic) + lab + '</a>')
    return s + '</nav>'

files = {}

# ---------------------------------------------------------------- Tonight
hero_art = '''<svg width="350" height="180" viewBox="0 0 350 180" aria-hidden="true" style="display: block">
  <rect width="350" height="180" fill="#131A2E"></rect>
  <rect y="122" width="350" height="58" fill="#0D1220"></rect>
  <g stroke="#5FD3B4" stroke-width="1" fill="none" opacity="0.45" stroke-linecap="round"><path d="M150 124c-20 14-52 18-84 40"></path><path d="M150 124c22 16 58 14 96 40"></path><path d="M150 124c-4 20 4 36-2 56"></path><path d="M232 126c14 12 40 10 70 30"></path></g>
  <path d="M112 122a38 38 0 0 1 76 0z" fill="#F5A524"></path><rect x="143" y="121" width="14" height="10" rx="3" fill="#F2EBDD"></rect>
  <path d="M214 124a20 20 0 0 1 40 0z" fill="#D98B1C"></path><rect x="230" y="123" width="8" height="6" rx="2" fill="#E4DCCB"></rect>
  <g fill="#FFFFFF"><circle cx="40" cy="34" r="1.2" opacity="0.8"></circle><circle cx="290" cy="28" r="1.4" opacity="0.9"></circle><circle cx="250" cy="62" r="1" opacity="0.6"></circle><circle cx="86" cy="70" r="1" opacity="0.6"></circle><circle cx="318" cy="80" r="1" opacity="0.6"></circle></g>
</svg>'''
row_icon_jar = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3h8M9 3v3.2a6.5 6.5 0 1 0 6 0V3"></path></svg>'
body = root('''<div style="flex: 1; min-height: 0; padding: 14px 20px 0; display: flex; flex-direction: column; gap: 20px">
  <div style="display: flex; align-items: flex-end; justify-content: space-between">
    <div style="display: flex; flex-direction: column; gap: 2px">
      ''' + eyebrow('Tuesday, December 15') + '''
      ''' + h1('Tonight', 34) + '''
    </div>
    <a href="Membership.dc.html" aria-label="Account and membership" style="width: 44px; height: 44px; border-radius: 22px; background: {{t.fill}}; color: {{t.label}}; display: flex; align-items: center; justify-content: center; text-decoration: none; font-size: 16px; font-weight: 600">M</a>
  </div>

  <div style="background: {{t.surface}}; border-radius: 28px; overflow: hidden; box-shadow: {{t.shadow}}">
    ''' + hero_art + '''
    <div style="padding: 16px 20px 20px; display: flex; flex-direction: column; gap: 4px">
      ''' + eyebrow('Maya asked on Sunday') + '''
      <span style="font-size: 24px; line-height: 1.2; font-weight: 700; letter-spacing: -0.022em">Why do mushrooms appear after rain?</span>
      <span style="font-size: 15px; color: {{t.sec}}">12 min · Film, simulation, spore print</span>
      <div style="display: flex; gap: 10px; padding-top: 14px">
        <a href="Together.dc.html" style="flex: 1; height: 50px; border-radius: 25px; background: {{t.btn}}; color: {{t.btnText}}; display: flex; align-items: center; justify-content: center; text-decoration: none; font-size: 17px; font-weight: 600; letter-spacing: -0.01em">Start Together</a>
        <a href="Topic.dc.html" style="height: 50px; padding: 0 20px; border-radius: 25px; background: {{t.fill}}; color: {{t.label}}; display: flex; align-items: center; justify-content: center; text-decoration: none; font-size: 17px; font-weight: 600; letter-spacing: -0.01em">Preview</a>
      </div>
    </div>
  </div>

  <a href="Ask.dc.html" style="height: 48px; flex: none; border-radius: 24px; background: {{t.fill}}; display: flex; align-items: center; gap: 8px; padding: 0 6px 0 14px; text-decoration: none; color: {{t.sec}}">
    ''' + icon('ask', 18, 2.2) + '''
    <span style="flex: 1; font-size: 17px; letter-spacing: -0.01em">Ask anything</span>
    <span style="width: 36px; height: 36px; border-radius: 18px; background: {{t.surface}}; color: {{t.label}}; display: flex; align-items: center; justify-content: center"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8.5h3l1.8-2.5h6.4L17 8.5h3v10.5H4z"></path><circle cx="12" cy="13.3" r="3.3"></circle></svg></span>
  </a>

  <div style="display: flex; flex-direction: column; gap: 8px">
    <span style="font-size: 20px; font-weight: 600; letter-spacing: -0.015em">Up Next</span>
    <div style="background: {{t.surface}}; border-radius: 20px; overflow: hidden; box-shadow: {{t.shadow}}">
      <a href="Building.dc.html" style="min-height: 60px; display: flex; align-items: center; gap: 12px; padding: 0 16px; text-decoration: none">
        <span style="flex: none; width: 34px; height: 34px; border-radius: 10px; background: {{t.amberBg}}; color: {{t.amber}}; display: flex; align-items: center; justify-content: center">''' + row_icon_jar + '''</span>
        <span style="flex: 1; display: flex; flex-direction: column; gap: 1px"><span style="font-size: 16px; font-weight: 600; letter-spacing: -0.01em">Why is the sea salty?</span><span style="font-size: 13px; color: {{t.sec}}">From the wonder jar</span></span>
        <span style="color: {{t.sec}}">''' + CHEV_R + '''</span>
      </a>
      ''' + sep(62) + '''
      <a href="Map.dc.html" style="min-height: 60px; display: flex; align-items: center; gap: 12px; padding: 0 16px; text-decoration: none">
        <span style="flex: none; width: 34px; height: 34px; border-radius: 10px; background: {{t.greenBg}}; color: {{t.green}}; display: flex; align-items: center; justify-content: center">''' + icon('map', 18, 1.9) + '''</span>
        <span style="flex: 1; display: flex; flex-direction: column; gap: 1px"><span style="font-size: 16px; font-weight: 600; letter-spacing: -0.01em">Your map grew</span><span style="font-size: 13px; color: {{t.sec}}">Now linked to truffles and rain</span></span>
        <span style="color: {{t.sec}}">''' + CHEV_R + '''</span>
      </a>
    </div>
  </div>
</div>
''' + tabbar('Tonight'))
files['Tonight'] = page('Tonight', body, THEME + "  renderVals() { return { t: this.theme() }; }")

# ---------------------------------------------------------------- Ask (camera, always dark)
body = '''<div style="width: 390px; height: 844px; box-sizing: border-box; overflow: hidden; position: relative; background: #000000; color: #F5F5F7; font-family: ''' + FONT + '''; -webkit-font-smoothing: antialiased">
  <svg width="390" height="844" viewBox="0 0 390 844" aria-hidden="true" style="position: absolute; inset: 0">
    <rect width="390" height="844" fill="#0E140C"></rect>
    <ellipse cx="195" cy="300" rx="260" ry="220" fill="#1C2A17"></ellipse>
    <g stroke="#3F5A2E" stroke-width="2.4" stroke-linecap="round"><path d="M40 380l8-46"></path><path d="M66 392l-3-52"></path><path d="M330 384l9-48"></path><path d="M356 392l-2-40"></path><path d="M102 398l5-30"></path><path d="M292 398l-6-34"></path></g>
    <path d="M122 330a73 73 0 0 1 146 0z" fill="#B8692A"></path>
    <g fill="#E9D7B5" opacity="0.75"><circle cx="164" cy="292" r="6"></circle><circle cx="204" cy="276" r="4.5"></circle><circle cx="236" cy="304" r="5.5"></circle></g>
    <path d="M180 329h30l5 78h-40z" fill="#EEE6D6"></path>
    <ellipse cx="195" cy="412" rx="110" ry="10" fill="#000000" opacity="0.35"></ellipse>
    <g fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" opacity="0.9"><path d="M98 222v-22h22"></path><path d="M292 222v-22h-22"></path><path d="M98 418v22h22"></path><path d="M292 418v22h-22"></path></g>
  </svg>
  <div style="position: absolute; left: 0; right: 0; top: 0; height: 58px; padding: 6px 12px 0; box-sizing: border-box; display: flex; align-items: center; justify-content: space-between">
    <a href="Tonight.dc.html" aria-label="Close" style="width: 44px; height: 44px; border-radius: 22px; background: rgba(0,0,0,0.45); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); color: #F5F5F7; display: flex; align-items: center; justify-content: center">''' + CLOSE + '''</a>
    <span style="font-size: 17px; font-weight: 600; letter-spacing: -0.01em">Look Closer</span>
    <span style="width: 44px"></span>
  </div>
  <div style="position: absolute; left: 0; right: 0; top: 150px; display: flex; justify-content: center">
    <span style="display: flex; align-items: center; gap: 6px; font-size: 14px; font-weight: 600; background: rgba(0,0,0,0.5); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); border-radius: 999px; padding: 7px 12px"><span style="width: 7px; height: 7px; border-radius: 4px; background: #30D158"></span>Wild mushroom</span>
  </div>

  <div style="position: absolute; left: 0; right: 0; bottom: 0; background: #1C1C1E; border-radius: 32px 32px 0 0; padding: 22px 20px 34px; display: flex; flex-direction: column; gap: 16px">
    <div style="display: flex; gap: 10px; align-items: flex-start">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFB340" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex: none; margin-top: 1px"><path d="M12 3.5l9.5 16.5h-19z"></path><path d="M12 10v4.5M12 17.4v.1"></path></svg>
      <span style="font-size: 15px; line-height: 1.4; color: #EBEBF0">Look, don't touch. We never say a wild mushroom is safe to eat.</span>
    </div>
    <span style="font-size: 20px; font-weight: 600; letter-spacing: -0.015em">What do you want to know?</span>
    <div style="display: flex; flex-wrap: wrap; gap: 8px">
      <sc-for list="{{asks}}" as="q" hint-placeholder-count="4"><button type="button" onClick="{{q.pick}}" aria-pressed="{{q.on}}" style="{{q.style}}">{{q.label}}</button></sc-for>
    </div>
    <div role="group" aria-label="Ask with" style="display: flex; justify-content: center; gap: 4px">
      <sc-for list="{{modes}}" as="m" hint-placeholder-count="4"><button type="button" onClick="{{m.pick}}" aria-pressed="{{m.on}}" style="{{m.style}}">{{m.label}}</button></sc-for>
    </div>
    <a href="Building.dc.html" style="height: 52px; border-radius: 26px; background: #F5F5F7; color: #000000; display: flex; align-items: center; justify-content: center; text-decoration: none; font-size: 17px; font-weight: 600; letter-spacing: -0.01em">Make It Tonight's Topic</a>
  </div>
</div>'''
js = r"""  constructor(p) { super(p); this.state = { picked: { why: true }, mode: 'photo' }; }
  renderVals() {
    const asks = [['what', 'What is it?'], ['why', 'Why after rain?'], ['alive', 'Is it a plant?'], ['truffle', 'Related to truffles?']].map(([id, label]) => {
      const on = !!this.state.picked[id];
      return { label, on: on ? 'true' : 'false', pick: () => this.setState({ picked: { ...this.state.picked, [id]: !on } }),
        style: 'min-height: 40px; border: 0; border-radius: 20px; padding: 0 16px; font: inherit; font-size: 15px; font-weight: 500; letter-spacing: -0.01em; cursor: pointer; background: ' + (on ? '#F5F5F7' : '#2C2C2E') + '; color: ' + (on ? '#000000' : '#F5F5F7') };
    });
    const modes = [['photo', 'PHOTO'], ['voice', 'VOICE'], ['draw', 'DRAW'], ['type', 'TYPE']].map(([id, label]) => {
      const on = this.state.mode === id;
      return { label, on: on ? 'true' : 'false', pick: () => this.setState({ mode: id }),
        style: 'min-height: 44px; min-width: 72px; border: 0; background: transparent; font: inherit; font-size: 13px; font-weight: 600; letter-spacing: 0.08em; cursor: pointer; color: ' + (on ? '#FFD60A' : '#A1A1A6') };
    });
    return { asks, modes };
  }"""
files['Ask'] = page('Look Closer', body, js, '{"$preview":{"width":390,"height":844}}')

# ---------------------------------------------------------------- Building
body = root(nav('Ask.dc.html') + '''
<div style="flex: 1; min-height: 0; padding: 4px 20px 0; display: flex; flex-direction: column; gap: 20px">
  <div style="display: flex; flex-direction: column; gap: 4px">
    ''' + eyebrow('For Maya, age 8') + '''
    ''' + h1('Why do mushrooms appear after rain?') + '''
    <span style="font-size: 15px; color: {{t.sec}}">Built and checked while you wait.</span>
  </div>
  <div style="background: {{t.surface}}; border-radius: 20px; overflow: hidden; box-shadow: {{t.shadow}}">
    <sc-for list="{{steps}}" as="s" hint-placeholder-count="6">
      <div style="min-height: 60px; display: flex; align-items: center; gap: 12px; padding: 0 16px; box-shadow: inset 0 -0.5px 0 {{s.line}}">
        <span style="{{s.dot}}"><sc-if value="{{s.done}}" hint-placeholder-val="{{ true }}">''' + CHECK + '''</sc-if></span>
        <span style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px"><span style="font-size: 16px; font-weight: 600; letter-spacing: -0.01em">{{s.title}}</span><span style="font-size: 13px; color: {{t.sec}}">{{s.sub}}</span></span>
        <span style="font-size: 15px; color: {{s.valColor}}; font-variant-numeric: tabular-nums">{{s.val}}</span>
      </div>
    </sc-for>
  </div>
  <div style="display: flex; flex-direction: column; gap: 8px">
    <span style="font-size: 13px; color: {{t.sec}}; padding-left: 16px">ONLY YOU SEE THESE</span>
    <div style="background: {{t.surface}}; border-radius: 20px; overflow: hidden; box-shadow: {{t.shadow}}">
      <sc-for list="{{prefs}}" as="p" hint-placeholder-count="2">
        <button type="button" onClick="{{p.flip}}" aria-pressed="{{p.on}}" style="width: 100%; min-height: 52px; display: flex; align-items: center; gap: 12px; padding: 0 16px; border: 0; background: transparent; font: inherit; font-size: 16px; letter-spacing: -0.01em; color: {{t.label}}; text-align: left; cursor: pointer; box-shadow: inset 0 -0.5px 0 {{p.line}}"><span style="flex: 1">{{p.label}}</span><span style="{{p.sw.track}}"><span style="{{p.sw.knob}}"></span></span></button>
      </sc-for>
    </div>
  </div>
</div>
''' + bottom(primary('Together.dc.html', 'Read Your Brief')))
js = THEME + r"""  constructor(p) { super(p); this.state = { short: true, truffle: true }; }
  renderVals() {
    const t = this.theme();
    const rows = [
      ['done', 'Sources', 'Field guides and research', '14'],
      ['done', 'Big ideas', 'Five, written for age 8', 'Done'],
      ['done', 'Fact check', 'Two sources per sentence', '41 of 41'],
      ['done', 'Bias review', 'Softened one overclaim', '1 edit'],
      ['now', 'Age and safety', 'Adding do-not-eat notes', 'Working'],
      ['todo', 'Film and simulation', 'Starts after safety', 'Waiting']
    ];
    const steps = rows.map(([k, title, sub, val], i) => ({ title, sub, val, done: k === 'done',
      line: i === rows.length - 1 ? 'transparent' : t.sep,
      valColor: k === 'done' ? t.sec : k === 'now' ? t.amber : t.sec,
      dot: k === 'done' ? this.chk(true, t) : k === 'now' ? 'flex: none; width: 24px; height: 24px; border-radius: 12px; box-sizing: border-box; border: 2.5px solid ' + t.amberFill + '; border-right-color: transparent' : this.chk(false, t) }));
    const prefs = [['short', 'Keep the rotting-log part short'], ['truffle', 'Connect it to truffles']].map(([id, label], i) => {
      const on = !!this.state[id];
      return { label, on: on ? 'true' : 'false', sw: this.sw(on, t), line: i === 1 ? 'transparent' : t.sep, flip: () => this.setState({ [id]: !on }) };
    });
    return { t, steps, prefs };
  }"""
files['Building'] = page('Building your topic', body, js)

# ---------------------------------------------------------------- Topic
verified = '<a href="Receipts.dc.html" style="height: 44px; display: flex; align-items: center; text-decoration: none"><span style="height: 30px; display: flex; align-items: center; gap: 5px; padding: 0 12px; border-radius: 15px; background: {{t.greenBg}}; color: {{t.green}}; font-size: 13px; font-weight: 600"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg>Verified</span></a>'
body = root(nav('Tonight.dc.html', right=verified) + '''
<div style="flex: 1; min-height: 0; padding: 4px 20px 24px; display: flex; flex-direction: column; gap: 18px">
  <div style="display: flex; flex-direction: column; gap: 4px">
    ''' + h1('Why do mushrooms appear after rain?') + '''
    <span style="font-size: 15px; color: {{t.sec}}">12 min · 5 big ideas</span>
  </div>
  <div role="group" aria-label="Reading level" style="display: flex; gap: 2px; padding: 2px; border-radius: 11px; background: {{t.fill}}">
    <sc-for list="{{lenses}}" as="l" hint-placeholder-count="2"><button type="button" onClick="{{l.pick}}" aria-pressed="{{l.on}}" style="{{l.style}}">{{l.label}}</button></sc-for>
  </div>
  <div style="display: flex; flex-direction: column; gap: 8px">
    <span style="font-size: 20px; font-weight: 600; letter-spacing: -0.015em">Big Ideas</span>
    <div style="background: {{t.surface}}; border-radius: 20px; overflow: hidden; box-shadow: {{t.shadow}}">
      <sc-for list="{{ideas}}" as="i" hint-placeholder-count="5">
        <a href="{{i.href}}" style="min-height: 64px; display: flex; align-items: center; gap: 12px; padding: 0 16px; text-decoration: none; box-shadow: inset 0 -0.5px 0 {{i.line}}">
          <span style="{{i.badge}}">{{i.n}}</span>
          <span style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px"><span style="font-size: 16px; font-weight: 600; letter-spacing: -0.01em">{{i.title}}</span><span style="font-size: 13px; color: {{t.sec}}">{{i.sub}}</span></span>
          <span style="font-size: 13px; color: {{t.sec}}">{{i.kind}}</span>
          <span style="color: {{t.sec}}">''' + CHEV_R + '''</span>
        </a>
      </sc-for>
    </div>
  </div>
  <div style="display: flex; flex-direction: column; gap: 8px">
    <span style="font-size: 20px; font-weight: 600; letter-spacing: -0.015em">Go Deeper</span>
    <div style="background: {{t.surface}}; border-radius: 20px; overflow: hidden; box-shadow: {{t.shadow}}">
      <a href="Building.dc.html" style="min-height: 50px; display: flex; align-items: center; gap: 12px; padding: 0 16px; text-decoration: none"><span style="flex: 1; font-size: 16px; letter-spacing: -0.01em">Why do some mushrooms glow?</span><span style="color: {{t.sec}}">''' + CHEV_R + '''</span></a>
      ''' + sep(16) + '''
      <a href="Building.dc.html" style="min-height: 50px; display: flex; align-items: center; gap: 12px; padding: 0 16px; text-decoration: none"><span style="flex: 1; font-size: 16px; letter-spacing: -0.01em">Are fungi closer to animals or plants?</span><span style="color: {{t.sec}}">''' + CHEV_R + '''</span></a>
    </div>
  </div>
</div>''')
js = THEME + r"""  constructor(p) { super(p); this.state = { lens: 'kid' }; }
  renderVals() {
    const t = this.theme();
    const kid = this.state.lens === 'kid';
    const lenses = [['kid', 'For Maya'], ['adult', 'For You']].map(([id, label]) => {
      const on = this.state.lens === id;
      return { label, on: on ? 'true' : 'false', style: this.seg(on, t), pick: () => this.setState({ lens: id }) };
    });
    const raw = [
      ['Film.dc.html', 'Film', 'A mushroom is only the fruit', 'Like an apple on a hidden tree', 'The fruiting body of a larger organism'],
      ['Play.dc.html', 'Play', 'The fungus is a web underground', 'Threads thinner than a hair', 'Mycelium: networks of hyphae'],
      ['Receipts.dc.html', 'Read', 'Rain fills it with water', 'It puffs up like a balloon', 'Growth is mostly cell expansion'],
      ['Mission.dc.html', 'Try', 'Spores help it travel', 'Dust that blows to new places', 'Spores spread by wind and animals'],
      ['TeachBack.dc.html', 'Teach', 'Fungi recycle the forest', 'They turn old logs into soil', 'Decomposers return nutrients']
    ];
    const ideas = raw.map(([href, kind, title, k, a], n) => ({ href, kind, title, n: n + 1, sub: kid ? k : a,
      line: n === raw.length - 1 ? 'transparent' : t.sep,
      badge: 'flex: none; width: 28px; height: 28px; border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 600; font-variant-numeric: tabular-nums; ' + (n === 0 ? 'background: ' + t.amberFill + '; color: #000000' : 'background: ' + t.fill + '; color: ' + t.label) }));
    return { t, lenses, ideas };
  }"""
files['Topic'] = page('Topic', body, js)

# ---------------------------------------------------------------- Film (always dark)
body = '''<div style="width: 390px; height: 844px; box-sizing: border-box; overflow: hidden; position: relative; background: #000000; color: #F5F5F7; font-family: ''' + FONT + '''; -webkit-font-smoothing: antialiased">
  <svg width="390" height="460" viewBox="0 0 390 460" aria-hidden="true" style="position: absolute; left: 0; top: 0">
    <rect width="390" height="220" fill="#101727"></rect>
    <rect y="220" width="390" height="240" fill="#120E09"></rect>
    <rect y="214" width="390" height="10" fill="#26341C"></rect>
    <path d="M150 216a45 45 0 0 1 90 0z" fill="#F5A524"></path><rect x="187" y="214" width="16" height="10" rx="3" fill="#F2EBDD"></rect>
    <path d="M54 218a22 22 0 0 1 44 0z" fill="#D98B1C"></path>
    <path d="M296 218a26 26 0 0 1 52 0z" fill="#D98B1C"></path>
    <g fill="none" stroke="#5FD3B4" stroke-width="1.2" stroke-linecap="round" opacity="0.8">
      <path d="M195 226C170 270 120 280 80 310S20 370 8 420"></path><path d="M195 226C220 280 270 270 320 320S380 400 388 440"></path>
      <path d="M76 226C90 290 150 330 195 350S280 370 330 410"></path><path d="M322 226C300 270 250 300 200 300S100 330 60 390"></path>
      <path d="M195 226V460"></path><path d="M120 300C140 350 170 390 160 460"></path><path d="M270 290C250 350 240 410 260 460"></path>
    </g>
    <g fill="#FFFFFF"><circle cx="40" cy="70" r="1.1" opacity="0.7"></circle><circle cx="130" cy="40" r="1.1" opacity="0.7"></circle><circle cx="300" cy="60" r="1.3" opacity="0.8"></circle><circle cx="350" cy="120" r="1" opacity="0.6"></circle></g>
  </svg>
  <div style="position: absolute; left: 0; right: 0; top: 0; padding: 6px 12px 0; display: flex; align-items: center; gap: 12px; height: 58px; box-sizing: border-box">
    <a href="Topic.dc.html" aria-label="Back" style="width: 44px; height: 44px; border-radius: 22px; background: rgba(0,0,0,0.45); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); color: #F5F5F7; display: flex; align-items: center; justify-content: center">''' + CHEV_L + '''</a>
    <div aria-label="Idea 1 of 5" style="flex: 1; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 4px"><span style="height: 3px; border-radius: 2px; background: #F5F5F7"></span><span style="height: 3px; border-radius: 2px; background: rgba(255,255,255,0.28)"></span><span style="height: 3px; border-radius: 2px; background: rgba(255,255,255,0.28)"></span><span style="height: 3px; border-radius: 2px; background: rgba(255,255,255,0.28)"></span><span style="height: 3px; border-radius: 2px; background: rgba(255,255,255,0.28)"></span></div>
    <button type="button" onClick="{{toggleCc}}" aria-pressed="{{ccOn}}" aria-label="Captions" style="{{ccStyle}}">CC</button>
  </div>
  <sc-if value="{{cc}}" hint-placeholder-val="{{ true }}">
    <p style="position: absolute; left: 28px; right: 28px; top: 318px; margin: 0; text-align: center; font-size: 17px; line-height: 1.4; font-weight: 600; letter-spacing: -0.01em; text-shadow: 0 1px 12px rgba(0,0,0,0.9)">The mushroom is only the fruit. The fungus lives underground, as threads.</p>
  </sc-if>
  <div style="position: absolute; left: 0; right: 0; bottom: 0; background: #1C1C1E; border-radius: 32px 32px 0 0; padding: 22px 20px 34px; display: flex; flex-direction: column; gap: 14px">
    <span style="font-size: 13px; font-weight: 600; color: #FFB340">Guess first</span>
    <span style="font-size: 22px; line-height: 1.22; font-weight: 700; letter-spacing: -0.02em; margin-top: -8px">How big is the largest fungus ever measured?</span>
    <div style="display: flex; flex-direction: column; gap: 8px">
      <sc-for list="{{opts}}" as="o" hint-placeholder-count="3">
        <button type="button" onClick="{{o.pick}}" style="{{o.style}}"><span style="flex: 1">{{o.label}}</span><span style="font-size: 13px; font-weight: 600; color: {{o.markColor}}">{{o.mark}}</span></button>
      </sc-for>
    </div>
    <sc-if value="{{revealed}}" hint-placeholder-val="{{ false }}">
      <span style="font-size: 15px; line-height: 1.4; color: #EBEBF0">A honey fungus in Oregon spreads under about 2,400 acres of forest. <a href="Receipts.dc.html" style="color: #30D158; font-weight: 600; text-decoration: none">Sources</a></span>
    </sc-if>
    <a href="Play.dc.html" style="height: 52px; border-radius: 26px; background: #F5F5F7; color: #000000; display: flex; align-items: center; justify-content: center; text-decoration: none; font-size: 17px; font-weight: 600; letter-spacing: -0.01em">Continue</a>
  </div>
</div>'''
js = r"""  constructor(p) { super(p); this.state = { pick: null, cc: true }; }
  renderVals() {
    const pick = this.state.pick;
    const opts = [['a', 'As big as a car'], ['b', 'As big as a school'], ['c', 'Bigger than 1,000 soccer fields', true]].map(([id, label, right]) => {
      const show = pick !== null, chosen = pick === id, good = show && right;
      return { label, mark: good ? 'Correct' : chosen ? 'Good guess' : '', markColor: good ? '#30D158' : '#A1A1A6', pick: () => this.setState({ pick: id }),
        style: 'min-height: 52px; display: flex; align-items: center; gap: 10px; text-align: left; padding: 0 16px; border-radius: 14px; font: inherit; font-size: 16px; font-weight: 500; letter-spacing: -0.01em; cursor: pointer; color: #F5F5F7; background: ' + (good ? 'rgba(48,209,88,0.16)' : '#2C2C2E') + '; border: 1.5px solid ' + (good ? '#30D158' : chosen ? '#636366' : 'transparent') };
    });
    const cc = this.state.cc;
    return { opts, revealed: pick !== null, cc, ccOn: cc ? 'true' : 'false', toggleCc: () => this.setState({ cc: !cc }),
      ccStyle: 'width: 44px; height: 44px; border-radius: 22px; border: 0; cursor: pointer; font: inherit; font-size: 12px; font-weight: 700; backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); background: ' + (cc ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.45)') + '; color: ' + (cc ? '#000000' : '#F5F5F7') };
  }"""
files['Film'] = page('Film', body, js, '{"$preview":{"width":390,"height":844}}')

# ---------------------------------------------------------------- Play
body = root(nav('Film.dc.html') + '''
<div style="flex: 1; min-height: 0; padding: 4px 20px 0; display: flex; flex-direction: column; gap: 16px">
  <div style="display: flex; flex-direction: column; gap: 4px">''' + eyebrow('Big idea 2 of 5') + h1('Grow the hidden web') + '''</div>
  <div style="position: relative; height: 270px; flex: none; border-radius: 24px; overflow: hidden; background: #120E09">
    <div style="position: absolute; left: 0; right: 0; top: 0; height: 96px; background: #101727"></div>
    <sc-for list="{{drops}}" as="d" hint-placeholder-count="0"><span style="{{d}}"></span></sc-for>
    <div style="position: absolute; left: 0; right: 0; top: 94px; height: 6px; background: #26341C"></div>
    <sc-for list="{{threads}}" as="th" hint-placeholder-count="4"><span style="{{th}}"></span></sc-for>
    <sc-for list="{{shrooms}}" as="m" hint-placeholder-count="1"><span style="{{m}}"><span style="width: 34px; height: 17px; border-radius: 17px 17px 3px 3px; background: #F5A524"></span><span style="width: 9px; height: 12px; border-radius: 0 0 3px 3px; background: #F2EBDD"></span></span></sc-for>
    <span style="position: absolute; left: 12px; bottom: 12px; font-size: 13px; font-weight: 600; color: #F5F5F7; background: rgba(0,0,0,0.5); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); border-radius: 999px; padding: 6px 11px; font-variant-numeric: tabular-nums">{{count}}</span>
  </div>
  <div style="display: flex; flex-direction: column; gap: 8px">
    <span style="font-size: 15px; font-weight: 600; letter-spacing: -0.01em">Rain</span>
    <div role="group" aria-label="Rain" style="display: flex; gap: 2px; padding: 2px; border-radius: 11px; background: {{t.fill}}"><sc-for list="{{rainOpts}}" as="o" hint-placeholder-count="3"><button type="button" onClick="{{o.pick}}" aria-pressed="{{o.on}}" style="{{o.style}}">{{o.label}}</button></sc-for></div>
  </div>
  <div style="display: flex; flex-direction: column; gap: 8px">
    <span style="font-size: 15px; font-weight: 600; letter-spacing: -0.01em">Time underground</span>
    <div role="group" aria-label="Time underground" style="display: flex; gap: 2px; padding: 2px; border-radius: 11px; background: {{t.fill}}"><sc-for list="{{dayOpts}}" as="o" hint-placeholder-count="3"><button type="button" onClick="{{o.pick}}" aria-pressed="{{o.on}}" style="{{o.style}}">{{o.label}}</button></sc-for></div>
  </div>
  <p style="margin: 0; font-size: 15px; line-height: 1.45; color: {{t.sec}}; min-height: 44px">{{say}}</p>
</div>
''' + bottom(primary('Receipts.dc.html', 'Next Idea')))
js = THEME + r"""  constructor(p) { super(p); this.state = { rain: 2, days: 2 }; }
  renderVals() {
    const t = this.theme();
    const { rain, days } = this.state;
    const rainOpts = ['None', 'Light', 'Heavy'].map((label, i) => ({ label, on: rain === i ? 'true' : 'false', style: this.seg(rain === i, t), pick: () => this.setState({ rain: i }) }));
    const dayOpts = ['1 day', '1 week', '1 month'].map((label, i) => ({ label, on: days === i ? 'true' : 'false', style: this.seg(days === i, t), pick: () => this.setState({ days: i }) }));
    const nT = [5, 10, 16][days];
    const threads = [];
    for (let k = 0; k < nT; k++) {
      const ang = 12 + (156 / (nT - 1)) * k;
      const len = [44, 100, 150][days] - (k % 3) * 16;
      threads.push('position: absolute; left: 175px; top: 100px; height: 1.5px; border-radius: 1px; background: #5FD3B4; opacity: 0.85; transform-origin: 0 50%; width: ' + len + 'px; transform: rotate(' + ang + 'deg)');
    }
    const ready = days > 0;
    const n = !ready || rain === 0 ? 0 : rain === 1 ? days : days * 2;
    const xs = [142, 66, 244, 104, 286];
    const shrooms = xs.slice(0, n).map((x) => 'position: absolute; top: 66px; left: ' + x + 'px; display: flex; flex-direction: column; align-items: center');
    const drops = [];
    for (let k = 0; k < [0, 8, 20][rain]; k++) drops.push('position: absolute; width: 1.5px; height: 10px; border-radius: 1px; background: #8FB3D9; left: ' + ((k * 53) % 330 + 10) + 'px; top: ' + ((k * 29) % 58 + 8) + 'px');
    const say = !ready ? 'The web is still too small. Even heavy rain can’t make mushrooms yet.'
      : rain === 0 ? 'A big web, but no water. It waits underground.'
      : 'A grown web plus rain: buttons that were already there fill with water and appear overnight.';
    return { t, rainOpts, dayOpts, threads, shrooms, drops, say, count: n === 1 ? '1 mushroom' : n + ' mushrooms' };
  }"""
files['Play'] = page('Play', body, js)

# ---------------------------------------------------------------- Receipts
body = root(nav('Play.dc.html') + '''
<div style="padding: 4px 20px 0; display: flex; flex-direction: column; gap: 14px">
  <div style="display: flex; flex-direction: column; gap: 4px">''' + eyebrow('Big idea 3 · Tap any sentence') + h1('Rain fills it with water') + '''</div>
  <div style="display: flex; flex-direction: column; gap: 2px">
    <sc-for list="{{lines}}" as="l" hint-placeholder-count="3"><button type="button" onClick="{{l.pick}}" aria-pressed="{{l.on}}" style="{{l.style}}">{{l.text}}</button></sc-for>
  </div>
</div>
<div style="position: absolute; left: 0; right: 0; bottom: 0; background: {{t.surface}}; border-radius: 32px 32px 0 0; box-shadow: 0 -0.5px 0 {{t.ring}}, 0 -10px 40px rgba(0,0,0,0.10); padding: 8px 20px 34px; display: flex; flex-direction: column; gap: 14px">
  <span style="align-self: center; width: 36px; height: 5px; border-radius: 3px; background: {{t.sep}}"></span>
  <div style="display: flex; align-items: center; justify-content: space-between">
    <span style="font-size: 20px; font-weight: 600; letter-spacing: -0.015em">Receipts</span>
    <span style="font-size: 13px; font-weight: 600; color: {{sel.pillText}}; background: {{sel.pillBg}}; border-radius: 999px; padding: 6px 11px">{{sel.status}}</span>
  </div>
  <span style="font-size: 17px; line-height: 1.4; font-weight: 600; letter-spacing: -0.01em">“{{sel.text}}”</span>
  <div style="background: {{t.bg}}; border-radius: 16px; overflow: hidden">
    <sc-for list="{{sel.sources}}" as="s" hint-placeholder-count="2">
      <div style="display: flex; gap: 12px; padding: 12px 14px; box-shadow: inset 0 -0.5px 0 {{s.line}}">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex: none; margin-top: 1px; color: {{t.sec}}"><path d="M6 3h8.5L19 7.5V21H6z"></path><path d="M9.5 12h6M9.5 16h6"></path></svg>
        <span style="display: flex; flex-direction: column; gap: 2px"><span style="font-size: 15px; font-weight: 600; letter-spacing: -0.01em">{{s.t}}</span><span style="font-size: 13px; line-height: 1.35; color: {{t.sec}}">{{s.d}}</span></span>
      </div>
    </sc-for>
  </div>
  <span style="font-size: 13px; line-height: 1.4; color: {{t.sec}}">{{sel.note}}</span>
  <div style="display: flex; gap: 10px">
    <a href="Together.dc.html" style="flex: 1; height: 50px; border-radius: 25px; background: {{t.btn}}; color: {{t.btnText}}; display: flex; align-items: center; justify-content: center; text-decoration: none; font-size: 17px; font-weight: 600; letter-spacing: -0.01em">Done</a>
    <button type="button" onClick="{{report}}" style="height: 50px; padding: 0 18px; border-radius: 25px; border: 0; cursor: pointer; background: {{t.fill}}; color: {{t.label}}; font: inherit; font-size: 17px; font-weight: 600; letter-spacing: -0.01em">{{reportLabel}}</button>
  </div>
</div>''')
js = THEME + r"""  constructor(p) { super(p); this.state = { pick: 1, reported: false }; }
  renderVals() {
    const t = this.theme();
    const data = [
      { text: 'Before rain, tiny mushroom buttons are already waiting in the soil.', status: 'Sources agree', sources: [['University extension guide', 'Buttons form before the visible flush'], ['Introductory mycology textbook', 'How fruiting bodies develop']], note: 'Matched to two sources. Reviewed by a person on Dec 14.' },
      { text: 'Rain fills their cells with water, so they grow big overnight.', status: 'Sources agree', sources: [['Introductory mycology textbook', 'Growth is mostly cells taking up water'], ['University extension guide', 'Why mushrooms appear soon after rain']], note: 'Simplified for age 8. The For You version keeps the detail.' },
      { text: 'Some scientists think trees share food through these fungal webs.', status: 'Experts disagree', contested: true, sources: [['Karst, Jones & Hoeksema, 2023', 'Nature Ecology & Evolution: these claims are often overstated'], ['Field studies of carbon between trees', 'Evidence exists; how much is unsettled']], note: 'We write “some scientists think”, not “trees talk”.' }
    ];
    const lines = data.map((d, i) => {
      const on = this.state.pick === i;
      return { text: d.text, on: on ? 'true' : 'false', pick: () => this.setState({ pick: i, reported: false }),
        style: 'text-align: left; border: 0; cursor: pointer; font: inherit; font-size: 17px; line-height: 1.47; letter-spacing: -0.01em; color: ' + t.label + '; padding: 6px 10px; margin: 0 -10px; border-radius: 10px; text-decoration: ' + (on ? 'none' : 'underline') + '; text-decoration-color: ' + t.sep + '; text-underline-offset: 4px; background: ' + (on ? (d.contested ? t.amberBg : t.greenBg) : 'transparent') };
    });
    const d = data[this.state.pick];
    const sel = { ...d, sources: d.sources.map(([tt, dd], i) => ({ t: tt, d: dd, line: i === 0 ? t.sep : 'transparent' })),
      pillBg: d.contested ? t.amberBg : t.greenBg, pillText: d.contested ? t.amber : t.green };
    const r = this.state.reported;
    return { t, lines, sel, report: () => this.setState({ reported: true }), reportLabel: r ? 'Sent' : 'Report' };
  }"""
files['Receipts'] = page('Receipts', body, js)

# ---------------------------------------------------------------- Together (grown-up brief)
listen = '<button type="button" onClick="{{toggle}}" aria-pressed="{{playingStr}}" style="height: 44px; display: flex; align-items: center; gap: 7px; padding: 0 16px; border: 0; border-radius: 22px; background: {{t.glassBtn}}; color: {{t.label}}; font: inherit; font-size: 15px; font-weight: 600; cursor: pointer"><sc-if value="{{playing}}" hint-placeholder-val="{{ false }}"><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4h4.5v16H6zM13.5 4H18v16h-4.5z"></path></svg></sc-if><sc-if value="{{paused}}" hint-placeholder-val="{{ true }}"><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 3.5l14 8.5-14 8.5z"></path></svg></sc-if>{{listenLabel}}</button>'
body = root(nav('Tonight.dc.html', right=listen) + '''
<div style="flex: 1; min-height: 0; padding: 4px 20px 0; display: flex; flex-direction: column; gap: 16px">
  <div style="display: flex; flex-direction: column; gap: 4px">''' + eyebrow('For you · 2 min read') + h1('Your Brief', 34) + '''</div>
  <div style="background: {{t.surface}}; border-radius: 20px; padding: 16px 18px; display: flex; flex-direction: column; gap: 6px; box-shadow: {{t.shadow}}">
    ''' + eyebrow('The idea to land') + '''
    <span style="font-size: 20px; line-height: 1.3; font-weight: 600; letter-spacing: -0.015em">A mushroom is the fruit. The fungus is a hidden web underground.</span>
  </div>
  <div style="background: {{t.surface}}; border-radius: 20px; padding: 16px 18px; display: flex; flex-direction: column; gap: 6px; box-shadow: {{t.shadow}}">
    ''' + eyebrow('Common mix-up') + '''
    <span style="font-size: 16px; line-height: 1.45; letter-spacing: -0.01em">Kids often think mushrooms are plants. Fungi can't make food from sunlight, so they feed on dead wood instead.</span>
  </div>
  <div style="display: flex; flex-direction: column; gap: 8px">
    <span style="font-size: 20px; font-weight: 600; letter-spacing: -0.015em">Questions to Ask</span>
    <div style="background: {{t.surface}}; border-radius: 20px; overflow: hidden; box-shadow: {{t.shadow}}">
      <sc-for list="{{qs}}" as="q" hint-placeholder-count="3">
        <button type="button" onClick="{{q.flip}}" aria-pressed="{{q.onStr}}" style="width: 100%; min-height: 64px; display: flex; align-items: center; gap: 12px; padding: 10px 16px; border: 0; background: transparent; font: inherit; color: {{t.label}}; text-align: left; cursor: pointer; box-shadow: inset 0 -0.5px 0 {{q.line}}">
          <span style="{{q.dot}}"><sc-if value="{{q.on}}" hint-placeholder-val="{{ false }}">''' + CHECK + '''</sc-if></span>
          <span style="flex: 1; display: flex; flex-direction: column; gap: 2px"><span style="font-size: 16px; font-weight: 500; letter-spacing: -0.01em; line-height: 1.3">{{q.q}}</span><span style="font-size: 13px; color: {{t.sec}}">{{q.when}}</span></span>
        </button>
      </sc-for>
    </div>
  </div>
</div>
''' + bottom(primary('Film.dc.html', 'Start Together')))
js = THEME + r"""  constructor(p) { super(p); this.state = { asked: {}, playing: false }; }
  renderVals() {
    const t = this.theme();
    const list = [['Where is the rest of the mushroom?', 'After the film'], ['What if it didn’t rain for a month?', 'After the simulation'], ['What else eats old logs?', 'Tomorrow at dinner']];
    const qs = list.map(([q, when], i) => {
      const on = !!this.state.asked[i];
      return { q, when, on, onStr: on ? 'true' : 'false', dot: this.chk(on, t), line: i === list.length - 1 ? 'transparent' : t.sep, flip: () => this.setState({ asked: { ...this.state.asked, [i]: !on } }) };
    });
    const playing = this.state.playing;
    return { t, qs, playing, paused: !playing, playingStr: playing ? 'true' : 'false', listenLabel: playing ? '1:42' : 'Listen', toggle: () => this.setState({ playing: !playing }) };
  }"""
files['Together'] = page('Your Brief', body, js)

# ---------------------------------------------------------------- TeachBack
segc = '<div role="group" aria-label="View" style="width: 210px; display: flex; gap: 2px; padding: 2px; border-radius: 11px; background: {{t.fill}}"><sc-for list="{{tabs}}" as="v" hint-placeholder-count="2"><button type="button" onClick="{{v.pick}}" aria-pressed="{{v.on}}" style="{{v.style}}">{{v.label}}</button></sc-for></div>'
drawing = '''<svg width="350" height="250" viewBox="0 0 350 250" role="img" aria-label="Maya's drawing: a mushroom above the ground with long threads below it" style="display: block">
  <path d="M14 118C80 110 140 124 200 114S300 120 336 114" fill="none" stroke="#7A9A5A" stroke-width="3.5" stroke-linecap="round"></path>
  <path d="M118 108C116 56 146 38 174 38C208 38 232 62 228 108Z" fill="#F5A524" stroke="#B86E10" stroke-width="2.5" stroke-linejoin="round"></path>
  <path d="M162 108l-3 12M190 108l3 12" stroke="#B86E10" stroke-width="2.5" stroke-linecap="round"></path>
  <g fill="none" stroke="#34A385" stroke-width="2.5" stroke-linecap="round"><path d="M176 122C150 156 92 166 52 212"></path><path d="M176 122C198 166 256 176 296 230"></path><path d="M176 122C174 176 168 210 178 246"></path><path d="M118 176C100 202 108 228 80 246"></path><path d="M246 184C266 192 296 188 326 174"></path></g>
</svg>'''
body = root(nav('Topic.dc.html', center=segc) + '''
<div style="flex: 1; min-height: 0; padding: 4px 20px 0; display: flex; flex-direction: column; gap: 16px">
  <sc-if value="{{kid}}" hint-placeholder-val="{{ true }}">
    <div style="display: flex; flex-direction: column; gap: 16px">
      <div style="display: flex; flex-direction: column; gap: 4px">''' + h1('Teach it back') + '''<span style="font-size: 15px; color: {{t.sec}}">Draw it, then explain it in your own words.</span></div>
      <div style="background: {{t.surface}}; border-radius: 24px; overflow: hidden; box-shadow: {{t.shadow}}; position: relative">
        ''' + drawing + '''
        <span style="position: absolute; left: 12px; top: 12px; font-size: 13px; font-weight: 600; color: {{t.amber}}; background: {{t.surface}}; border-radius: 8px; padding: 2px 6px">the apple part</span>
        <span style="position: absolute; right: 12px; bottom: 10px; font-size: 13px; font-weight: 600; color: {{t.green}}; background: {{t.surface}}; border-radius: 8px; padding: 2px 6px">the real fungus</span>
      </div>
      <div style="display: flex; gap: 10px; align-items: flex-start">
        <span style="flex: none; width: 34px; height: 34px; border-radius: 17px; background: {{t.amberFill}}; color: #000000; display: flex; align-items: center; justify-content: center; font-size: 15px; font-weight: 600">M</span>
        <span style="font-size: 16px; line-height: 1.45; letter-spacing: -0.01em; background: {{t.surface}}; border-radius: 6px 20px 20px 20px; padding: 12px 14px; box-shadow: {{t.shadow}}">“The mushroom is like an apple. The real part is under the ground and it’s really long. When it rains it pops up. And it eats old logs.”</span>
      </div>
    </div>
  </sc-if>
  <sc-if value="{{adult}}" hint-placeholder-val="{{ false }}">
    <div style="display: flex; flex-direction: column; gap: 16px">
      <div style="display: flex; flex-direction: column; gap: 4px">''' + h1('What Maya explained') + '''<span style="font-size: 15px; color: {{t.sec}}">In her own words, without prompting.</span></div>
      <div style="background: {{t.surface}}; border-radius: 20px; overflow: hidden; box-shadow: {{t.shadow}}">
        <sc-for list="{{ideas}}" as="i" hint-placeholder-count="5">
          <div style="min-height: 50px; display: flex; align-items: center; gap: 12px; padding: 0 16px; box-shadow: inset 0 -0.5px 0 {{i.line}}"><span style="{{i.dot}}"><sc-if value="{{i.ok}}" hint-placeholder-val="{{ true }}">''' + CHECK + '''</sc-if></span><span style="font-size: 16px; letter-spacing: -0.01em; color: {{i.color}}">{{i.t}}</span></div>
        </sc-for>
      </div>
      <div style="background: {{t.surface}}; border-radius: 20px; padding: 16px 18px; display: flex; flex-direction: column; gap: 6px; box-shadow: {{t.shadow}}">
        ''' + eyebrow('One gap') + '''
        <span style="font-size: 16px; line-height: 1.45; letter-spacing: -0.01em">She didn't mention spores. No need to quiz her: tonight's spore print covers it.</span>
      </div>
      <span style="display: flex; gap: 8px; align-items: flex-start; font-size: 13px; line-height: 1.4; color: {{t.sec}}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" style="flex: none; margin-top: 2px"><rect x="5" y="11" width="14" height="9.5" rx="2"></rect><path d="M8 11V8a4 4 0 0 1 8 0v3"></path></svg>Her voice is processed on this iPhone and deleted tonight. Only the drawing is saved.</span>
    </div>
  </sc-if>
</div>
''' + bottom(primary('Mission.dc.html', 'Continue')))
js = THEME + r"""  constructor(p) { super(p); this.state = { view: 'kid' }; }
  renderVals() {
    const t = this.theme();
    const v = this.state.view;
    const tabs = [['kid', 'Maya'], ['adult', 'You']].map(([id, label]) => ({ label, on: v === id ? 'true' : 'false', style: this.seg(v === id, t), pick: () => this.setState({ view: id }) }));
    const raw = [['A mushroom is only the fruit', true], ['The fungus is a web underground', true], ['Rain fills it with water', true], ['Spores help it travel', false], ['Fungi recycle the forest', true]];
    const ideas = raw.map(([tt, ok], i) => ({ t: tt, ok, dot: this.chk(ok, t), color: ok ? t.label : t.sec, line: i === raw.length - 1 ? 'transparent' : t.sep }));
    return { t, tabs, kid: v === 'kid', adult: v === 'adult', ideas };
  }"""
files['TeachBack'] = page('Teach it back', body, js)

# ---------------------------------------------------------------- Mission
spore = '''<svg width="350" height="168" viewBox="0 0 350 168" aria-hidden="true" style="display: block">
  <rect width="350" height="168" fill="#1A1A1C"></rect>
  <rect x="175" width="175" height="168" fill="#F2EEE6"></rect>
  <circle cx="175" cy="84" r="62" fill="#F2EEE6"></circle>
  <path d="M175 22a62 62 0 0 1 0 124z" fill="#1A1A1C"></path>
  <g stroke="#6B4A2A" stroke-width="1" opacity="0.8">''' + ''.join('<path d="M175 84L%d %d"></path>' % (175 + round(60 * __import__('math').cos(a * 3.14159 / 12)), 84 + round(60 * __import__('math').sin(a * 3.14159 / 12))) for a in range(0, 24, 1) if a % 2 == 0 or True) + '''</g>
  <circle cx="175" cy="84" r="9" fill="#C9B79C"></circle>
</svg>'''
body = root(nav('TeachBack.dc.html') + '''
<div style="flex: 1; min-height: 0; padding: 4px 20px 0; display: flex; flex-direction: column; gap: 16px">
  <div style="border-radius: 24px; overflow: hidden; flex: none">''' + spore + '''</div>
  <div style="display: flex; flex-direction: column; gap: 4px">''' + eyebrow('Big idea 4 · Try it tonight') + h1('Make a spore print') + '''<span style="font-size: 15px; line-height: 1.4; color: {{t.sec}}">Use a mushroom from the store, not one from outside.</span></div>
  <div style="background: {{t.surface}}; border-radius: 20px; overflow: hidden; box-shadow: {{t.shadow}}">
    <sc-for list="{{steps}}" as="s" hint-placeholder-count="4">
      <button type="button" onClick="{{s.flip}}" aria-pressed="{{s.onStr}}" style="width: 100%; min-height: 52px; display: flex; align-items: center; gap: 12px; padding: 0 16px; border: 0; background: transparent; font: inherit; font-size: 16px; letter-spacing: -0.01em; text-align: left; cursor: pointer; color: {{s.color}}; box-shadow: inset 0 -0.5px 0 {{t.sep}}">
        <span style="{{s.dot}}"><sc-if value="{{s.on}}" hint-placeholder-val="{{ false }}">''' + CHECK + '''</sc-if></span>{{s.t}}
      </button>
    </sc-for>
    <button type="button" onClick="{{flipRemind}}" aria-pressed="{{remindStr}}" style="width: 100%; min-height: 52px; display: flex; align-items: center; gap: 12px; padding: 0 16px; border: 0; background: transparent; font: inherit; font-size: 16px; letter-spacing: -0.01em; text-align: left; cursor: pointer; color: {{t.label}}"><span style="flex: 1">Remind us at 7:30 AM</span><span style="{{sw.track}}"><span style="{{sw.knob}}"></span></span></button>
  </div>
</div>
''' + bottom(primary('Done.dc.html', '{{cta}}')))
js = THEME + r"""  constructor(p) { super(p); this.state = { done: { 0: true }, remind: true }; }
  renderVals() {
    const t = this.theme();
    const list = ['Pull the stem off the mushroom', 'Set the cap on paper, gills down', 'Cover it with a bowl', 'Wash hands and wait overnight'];
    const steps = list.map((tt, i) => {
      const on = !!this.state.done[i];
      return { t: tt, on, onStr: on ? 'true' : 'false', dot: this.chk(on, t), color: on ? t.sec : t.label, flip: () => this.setState({ done: { ...this.state.done, [i]: !on } }) };
    });
    const n = steps.filter((s) => s.on).length;
    const r = this.state.remind;
    return { t, steps, sw: this.sw(r, t), remindStr: r ? 'true' : 'false', flipRemind: () => this.setState({ remind: !r }), cta: n === 4 ? 'All Set' : 'Finish Later' };
  }"""
files['Mission'] = page('Make a spore print', body, js)

# ---------------------------------------------------------------- Map
body = root('''<div style="flex: 1; min-height: 0; padding: 14px 20px 0; display: flex; flex-direction: column; gap: 16px">
  <div style="display: flex; flex-direction: column; gap: 2px">''' + eyebrow('Maya and you · since September') + h1('Map', 34) + '''</div>
  <div style="position: relative; height: 372px; flex: none; background: {{t.surface}}; border-radius: 28px; box-shadow: {{t.shadow}}; overflow: hidden">
    <svg width="350" height="372" viewBox="0 0 350 372" aria-hidden="true" style="position: absolute; inset: 0">
      <g stroke="{{t.sep}}" stroke-width="1.5" fill="none"><path d="M80 66L174 140"></path><path d="M270 92L174 140"></path><path d="M196 226L174 140"></path><path d="M270 92L196 226"></path><path d="M196 226L278 308"></path><path d="M80 66L72 196"></path><path d="M78 312L72 196"></path></g>
      <g stroke="{{t.green}}" stroke-width="1.5" stroke-dasharray="2 5" stroke-linecap="round" fill="none"><path d="M80 66L174 140"></path><path d="M270 92L174 140"></path><path d="M196 226L174 140"></path><path d="M80 66L72 196"></path><path d="M78 312L72 196"></path></g>
    </svg>
    <sc-for list="{{nodes}}" as="n" hint-placeholder-count="7"><button type="button" onClick="{{n.pick}}" aria-pressed="{{n.on}}" style="{{n.style}}">{{n.label}}</button></sc-for>
  </div>
  <div style="background: {{t.surface}}; border-radius: 20px; padding: 16px 18px; display: flex; flex-direction: column; gap: 4px; box-shadow: {{t.shadow}}">
    <span style="font-size: 13px; font-weight: 600; color: {{sel.kindColor}}">{{sel.kind}}</span>
    <span style="font-size: 20px; font-weight: 600; letter-spacing: -0.015em">{{sel.label}}</span>
    <span style="font-size: 15px; line-height: 1.4; color: {{t.sec}}">{{sel.say}}</span>
  </div>
</div>
''' + tabbar('Map'))
js = THEME + r"""  constructor(p) { super(p); this.state = { pick: 'webs' }; }
  renderVals() {
    const t = this.theme();
    const N = [
      ['universe', 'The Universe', 80, 66, 'Topic · October', 'Where Maya first asked what’s between the stars.'],
      ['truffle', 'Truffles', 270, 92, 'Topic · November', 'Pigs, dogs, and a fungus that lives under oaks.'],
      ['mush', 'Mushrooms', 196, 226, 'Topic · Tonight', 'New tonight. Linked to truffles and to rain.', 'fresh'],
      ['rain', 'Rain', 278, 308, 'Topic · September', 'Why clouds let go. Now it explains mushrooms too.'],
      ['volc', 'Volcanoes', 78, 312, 'Topic · September', 'Melted rock, and the elements inside it.'],
      ['webs', 'Webs of threads', 174, 140, 'Connection', 'Fungal threads and the cosmic web of galaxies look alike. Maya noticed it first.', 'bridge'],
      ['stars', 'Made in stars', 72, 196, 'Connection', 'The iron in lava was made inside stars.', 'bridge']
    ];
    const nodes = N.map(([id, label, x, y, kind, say, k]) => {
      const on = this.state.pick === id;
      const base = 'position: absolute; left: ' + x + 'px; top: ' + y + 'px; transform: translate(-50%, -50%); height: 36px; white-space: nowrap; border-radius: 18px; padding: 0 14px; font: inherit; font-size: 14px; font-weight: 600; letter-spacing: -0.01em; cursor: pointer; ';
      const look = k === 'bridge' ? 'background: ' + (on ? t.green : t.surface) + '; color: ' + (on ? (t.bg === '#000000' ? '#000000' : '#FFFFFF') : t.green) + '; border: 1.5px dashed ' + t.green
        : k === 'fresh' ? 'background: ' + t.amberFill + '; color: #000000; border: 0; box-shadow: 0 0 0 5px ' + t.amberBg + (on ? ', 0 0 0 2px ' + t.label : '')
        : 'background: ' + (on ? t.label : t.fill) + '; color: ' + (on ? t.surface : t.label) + '; border: 0';
      return { label, on: on ? 'true' : 'false', style: base + look, pick: () => this.setState({ pick: id }) };
    });
    const s = N.find((n) => n[0] === this.state.pick);
    return { t, nodes, sel: { label: s[1], kind: s[4], say: s[5], kindColor: s[6] === 'bridge' ? t.green : t.sec } };
  }"""
files['Map'] = page('Map', body, js)

# ---------------------------------------------------------------- Done
days = [('S', 'done'), ('M', ''), ('T', 'today'), ('W', ''), ('T', 'next'), ('F', ''), ('S', '')]
dayhtml = ''
for d, k in days:
    if k == 'done':
        dot = '<span style="width: 30px; height: 30px; border-radius: 15px; background: {{t.green}}; display: flex; align-items: center; justify-content: center">' + CHECK + '</span>'
    elif k == 'today':
        dot = '<span style="width: 30px; height: 30px; border-radius: 15px; background: {{t.amberFill}}; display: flex; align-items: center; justify-content: center">' + CHECK.replace('#FFFFFF', '#000000') + '</span>'
    elif k == 'next':
        dot = '<span style="width: 30px; height: 30px; border-radius: 15px; box-sizing: border-box; border: 1.5px dashed {{t.sec}}"></span>'
    else:
        dot = '<span style="width: 30px; height: 30px; border-radius: 15px; background: {{t.fill}}"></span>'
    dayhtml += '<span style="display: flex; flex-direction: column; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; color: {{t.sec}}">' + dot + d + '</span>'
body = root('''<div style="flex: 1; min-height: 0; padding: 40px 20px 0; display: flex; flex-direction: column; gap: 22px">
  <svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true"><path d="M44 34A19 19 0 1 1 22 10a15 15 0 0 0 22 24z" fill="{{t.amberFill}}"></path></svg>
  <div style="display: flex; flex-direction: column; gap: 6px">''' + h1("That's tonight", 34) + '''<span style="font-size: 17px; line-height: 1.4; letter-spacing: -0.01em; color: {{t.sec}}">12 minutes together. Next session Thursday.</span></div>
  <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px">
    <div style="background: {{t.surface}}; border-radius: 18px; padding: 14px; display: flex; flex-direction: column; gap: 2px; box-shadow: {{t.shadow}}"><span style="font-size: 28px; font-weight: 700; letter-spacing: -0.02em">5</span><span style="font-size: 13px; color: {{t.sec}}">Big ideas</span></div>
    <div style="background: {{t.surface}}; border-radius: 18px; padding: 14px; display: flex; flex-direction: column; gap: 2px; box-shadow: {{t.shadow}}"><span style="font-size: 28px; font-weight: 700; letter-spacing: -0.02em">1</span><span style="font-size: 13px; color: {{t.sec}}">Connection</span></div>
    <div style="background: {{t.surface}}; border-radius: 18px; padding: 14px; display: flex; flex-direction: column; gap: 2px; box-shadow: {{t.shadow}}"><span style="font-size: 28px; font-weight: 700; letter-spacing: -0.02em">1</span><span style="font-size: 13px; color: {{t.sec}}">Spore print</span></div>
  </div>
  <div style="background: {{t.surface}}; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 12px; box-shadow: {{t.shadow}}">
    <div style="display: flex; justify-content: space-between; align-items: baseline"><span style="font-size: 16px; font-weight: 600; letter-spacing: -0.01em">This Week</span><span style="font-size: 13px; color: {{t.sec}}">2 of 3 evenings</span></div>
    <div style="display: grid; grid-template-columns: repeat(7, minmax(0, 1fr))">''' + dayhtml + '''</div>
  </div>
  <a href="Mission.dc.html" style="background: {{t.surface}}; border-radius: 20px; padding: 16px; display: flex; align-items: center; gap: 12px; text-decoration: none; box-shadow: {{t.shadow}}">
    <span style="flex: none; width: 34px; height: 34px; border-radius: 10px; background: {{t.amberBg}}; color: {{t.amber}}; display: flex; align-items: center; justify-content: center"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"></path></svg></span>
    <span style="flex: 1; display: flex; flex-direction: column; gap: 1px"><span style="font-size: 16px; font-weight: 600; letter-spacing: -0.01em">Tomorrow, 7:30 AM</span><span style="font-size: 13px; color: {{t.sec}}">Lift the bowl and see the spore print</span></span>
    <span style="color: {{t.sec}}">''' + CHEV_R + '''</span>
  </a>
  <a href="Ask.dc.html" style="background: {{t.surface}}; border-radius: 20px; padding: 16px; display: flex; align-items: center; gap: 12px; text-decoration: none; box-shadow: {{t.shadow}}">
    <span style="flex: 1; display: flex; flex-direction: column; gap: 4px">''' + eyebrow('Saved to the wonder jar') + '''<span style="font-size: 17px; font-weight: 600; letter-spacing: -0.01em">“Do mushrooms have babies?”</span><span style="font-size: 13px; color: {{t.sec}}">Maya, 7:52 PM</span></span>
    <span style="color: {{t.sec}}">''' + CHEV_R + '''</span>
  </a>
</div>
''' + bottom(primary('Tonight.dc.html', 'Done')))
files['Done'] = page("That's tonight", body, THEME + "  renderVals() { return { t: this.theme() }; }")

# ---------------------------------------------------------------- Membership
APPICON = '<svg width="%d" height="%d" viewBox="0 0 64 64" role="img" aria-label="WikiThis app icon"><rect width="64" height="64" rx="14.5" fill="#1D1D1F"></rect><path d="M14 42a18 18 0 0 1 36 0z" fill="#F5A524"></path><rect x="12" y="41" width="40" height="3" rx="1.5" fill="#F5F5F7"></rect><circle cx="47" cy="17" r="3.2" fill="#30D158"></circle></svg>'
feats = [('Receipts on every line', 'Sources, reviewers, and open questions', '<path d="M5 12.5l4.5 4.5L19 7.5"></path>'),
         ('Any topic, made properly', 'A film, a simulation, and something to do', '<rect x="4" y="5" width="16" height="14" rx="3"></rect><path d="M10 9.5l4.5 2.5-4.5 2.5z"></path>'),
         ('Learn alone or with a kid', 'Full depth for you, a kid version on request', '<circle cx="9" cy="8" r="3.2"></circle><path d="M3 20c0-3.6 2.7-6.2 6-6.2s6 2.6 6 6.2"></path><path d="M16 6.5h5M16 10h5"></path>'),
         ('Your map', 'Kept for years. Export it anytime', '<circle cx="6" cy="6.5" r="2.4"></circle><circle cx="18" cy="6" r="2.4"></circle><circle cx="12" cy="18" r="2.4"></circle><path d="M7.6 8.4l3.2 7.4M16.6 8l-3.4 7.8"></path>')]
fh = ''
for i, (a, b, ic) in enumerate(feats):
    fh += ('<div style="min-height: 56px; display: flex; align-items: center; gap: 14px">'
           '<span style="flex: none; width: 36px; height: 36px; border-radius: 10px; background: {{t.surface}}; color: {{t.label}}; display: flex; align-items: center; justify-content: center; box-shadow: {{t.shadow}}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ic + '</svg></span>'
           '<span style="display: flex; flex-direction: column; gap: 1px"><span style="font-size: 16px; font-weight: 600; letter-spacing: -0.01em">' + a + '</span><span style="font-size: 13px; color: {{t.sec}}">' + b + '</span></span></div>')
body = root(nav('Tonight.dc.html', label='Close') + '''
<div style="flex: 1; min-height: 0; padding: 0 24px; display: flex; flex-direction: column; gap: 18px">
  <div style="display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center">
    ''' + (APPICON % (60, 60)) + '''
    <div style="display: flex; flex-direction: column; gap: 4px">''' + h1('One membership for your household') + '''<span style="font-size: 15px; color: {{t.sec}}">WikiThis · Premium Learning App</span></div>
  </div>
  <div style="display: flex; flex-direction: column; gap: 4px">''' + fh + '''</div>
  <div role="radiogroup" aria-label="Plan" style="display: flex; flex-direction: column; gap: 10px">
    <sc-for list="{{plans}}" as="p" hint-placeholder-count="2">
      <button type="button" role="radio" aria-checked="{{p.on}}" onClick="{{p.pick}}" style="{{p.style}}">
        <span style="flex: 1; display: flex; flex-direction: column; gap: 1px; text-align: left"><span style="font-size: 16px; font-weight: 600; letter-spacing: -0.01em">{{p.label}}</span><span style="font-size: 13px; color: {{t.sec}}">{{p.price}}</span></span>
        <span style="{{p.radio}}"><span style="{{p.inner}}"></span></span>
      </button>
    </sc-for>
  </div>
</div>
''' + bottom(primary('Tonight.dc.html', 'Try Free for [YOUR TRIAL]') + '<span style="text-align: center; font-size: 12px; line-height: 1.4; color: {{t.sec}}">Then {{priceLine}}. Cancel anytime in Settings.<br>For adults 18+. No ads. We never sell your data.</span>'))
js = THEME + r"""  constructor(p) { super(p); this.state = { plan: 'year' }; }
  renderVals() {
    const t = this.theme();
    const plans = [['year', 'Yearly', '[YOUR PRICE] per year'], ['month', 'Monthly', '[YOUR PRICE] per month']].map(([id, label, price]) => {
      const on = this.state.plan === id;
      return { label, price, on: on ? 'true' : 'false', pick: () => this.setState({ plan: id }),
        style: 'min-height: 64px; display: flex; align-items: center; gap: 12px; padding: 0 16px; border-radius: 18px; font: inherit; cursor: pointer; color: ' + t.label + '; background: ' + t.surface + '; border: ' + (on ? '2px solid ' + t.label : '2px solid transparent') + '; box-shadow: ' + t.shadow,
        radio: 'flex: none; width: 24px; height: 24px; border-radius: 12px; box-sizing: border-box; display: flex; align-items: center; justify-content: center; border: ' + (on ? '7px solid ' + t.label : '1.5px solid ' + t.sep),
        inner: 'width: 0; height: 0' };
    });
    return { t, plans, priceLine: this.state.plan === 'year' ? '[YOUR PRICE] per year' : '[YOUR PRICE] per month' };
  }"""
files['Membership'] = page('Membership', body, js)

# ---------------------------------------------------------------- Welcome (18+ age gate)
BTN2 = 'height: 52px; flex: none; border: 0; border-radius: 26px; font: inherit; font-size: 17px; font-weight: 600; letter-spacing: -0.01em; cursor: pointer; display: flex; align-items: center; justify-content: center; text-decoration: none; '
BTN_P = BTN2 + 'background: {{t.btn}}; color: {{t.btnText}}'
BTN_S = BTN2 + 'background: {{t.fill}}; color: {{t.label}}'
promises = [('Receipts on every line', 'See the sources behind each sentence'), ('Made, not just written', 'A film, a simulation, something to do'), ('Alone or with a kid', 'Bring a kid along anytime')]
ph = ''
for i, (a, b) in enumerate(promises):
    ph += ('<div style="min-height: 60px; display: flex; align-items: center; gap: 14px; padding: 0 16px' + ('; box-shadow: inset 0 -0.5px 0 {{t.sep}}' if i < 2 else '') + '">'
           '<span style="' + "{{dot}}" + '">' + CHECK + '</span>'
           '<span style="display: flex; flex-direction: column; gap: 1px"><span style="font-size: 16px; font-weight: 600; letter-spacing: -0.01em">' + a + '</span><span style="font-size: 13px; color: {{t.sec}}">' + b + '</span></span></div>')
body = root('''<div style="flex: 1; min-height: 0; padding: 72px 24px 0; display: flex; flex-direction: column; gap: 32px">
  <div style="display: flex; flex-direction: column; align-items: center; gap: 14px; text-align: center">
    ''' + (APPICON % (88, 88)) + '''
    <div style="display: flex; flex-direction: column; gap: 6px">''' + h1('WikiThis', 34) + '''<span style="font-size: 17px; letter-spacing: -0.01em; color: {{t.sec}}">Learn anything. Every line checked.</span></div>
  </div>

  <sc-if value="{{showIntro}}" hint-placeholder-val="{{ true }}">
    <div style="background: {{t.surface}}; border-radius: 20px; overflow: hidden; box-shadow: {{t.shadow}}">''' + ph + '''</div>
  </sc-if>

  <sc-if value="{{showSaved}}" hint-placeholder-val="{{ false }}">
    <div style="display: flex; flex-direction: column; gap: 20px">
      <div style="background: {{t.greenBg}}; border-radius: 20px; padding: 14px 16px; display: flex; align-items: center; gap: 12px">
        <span style="{{dot}}">''' + CHECK + '''</span>
        <span style="display: flex; flex-direction: column; gap: 1px"><span style="font-size: 16px; font-weight: 600; letter-spacing: -0.01em">18+ confirmed. Saved.</span><span style="font-size: 13px; color: {{t.sec}}">{{source}}</span></span>
      </div>
      <div style="display: flex; flex-direction: column; gap: 8px">
        <span style="font-size: 20px; font-weight: 600; letter-spacing: -0.015em">Who’s Learning?</span>
        <div role="radiogroup" aria-label="Who is learning" style="background: {{t.surface}}; border-radius: 20px; overflow: hidden; box-shadow: {{t.shadow}}">
          <sc-for list="{{who}}" as="w" hint-placeholder-count="2">
            <button type="button" role="radio" aria-checked="{{w.on}}" onClick="{{w.pick}}" style="width: 100%; min-height: 64px; display: flex; align-items: center; gap: 12px; padding: 10px 16px; border: 0; background: transparent; font: inherit; color: {{t.label}}; text-align: left; cursor: pointer; box-shadow: inset 0 -0.5px 0 {{w.line}}">
              <span style="flex: 1; display: flex; flex-direction: column; gap: 2px"><span style="font-size: 16px; font-weight: 600; letter-spacing: -0.01em">{{w.label}}</span><span style="font-size: 13px; line-height: 1.35; color: {{t.sec}}">{{w.sub}}</span></span>
              <span style="{{w.radio}}"></span>
            </button>
          </sc-for>
        </div>
        <span style="font-size: 13px; color: {{t.sec}}; padding: 0 4px">You can change this anytime.</span>
      </div>
    </div>
  </sc-if>

  <sc-if value="{{showSelf}}" hint-placeholder-val="{{ false }}">
    <div style="display: flex; flex-direction: column; gap: 8px; text-align: center; padding: 0 8px">
      <span style="font-size: 22px; line-height: 1.25; font-weight: 700; letter-spacing: -0.02em">Are you 18 or older?</span>
      <span style="font-size: 15px; line-height: 1.45; color: {{t.sec}}">WikiThis accounts are for adults. We save your answer, not your birthday.</span>
    </div>
  </sc-if>

  <sc-if value="{{showUnder}}" hint-placeholder-val="{{ false }}">
    <div style="display: flex; flex-direction: column; gap: 8px; text-align: center; padding: 0 8px">
      <span style="font-size: 22px; line-height: 1.25; font-weight: 700; letter-spacing: -0.02em">Ask a grown-up to set this up</span>
      <span style="font-size: 15px; line-height: 1.45; color: {{t.sec}}">WikiThis accounts are for adults 18 and over. Once they have one, you can learn together on it.</span>
    </div>
  </sc-if>
</div>

<div style="flex: none; padding: 12px 20px 34px; display: flex; flex-direction: column; gap: 10px">
  <sc-if value="{{introIos}}" hint-placeholder-val="{{ true }}">
    <div style="display: flex; flex-direction: column; gap: 10px">
      <button type="button" onClick="{{ask}}" style="''' + BTN_P + '''">Continue</button>
      <span style="text-align: center; font-size: 12px; line-height: 1.4; color: {{t.sec}}">For adults 18+. Apple can confirm your age range.<br>We never see your birthday.</span>
    </div>
  </sc-if>
  <sc-if value="{{introWeb}}" hint-placeholder-val="{{ false }}">
    <a href="Tonight.dc.html" style="''' + BTN_P + '''">Start Learning</a>
  </sc-if>
  <sc-if value="{{showSaved}}" hint-placeholder-val="{{ false }}">
    <a href="Tonight.dc.html" style="''' + BTN_P + '''">Start Learning</a>
  </sc-if>
  <sc-if value="{{showSelf}}" hint-placeholder-val="{{ false }}">
    <div style="display: flex; flex-direction: column; gap: 10px">
      <button type="button" onClick="{{adult}}" style="''' + BTN_P + '''">I’m 18 or Older</button>
      <button type="button" onClick="{{under}}" style="''' + BTN_S + '''">I’m Under 18</button>
    </div>
  </sc-if>
  <sc-if value="{{showUnder}}" hint-placeholder-val="{{ false }}">
    <button type="button" onClick="{{restart}}" style="''' + BTN_S + '''">Back</button>
  </sc-if>
</div>

<sc-if value="{{showSheet}}" hint-placeholder-val="{{ false }}">
  <div style="position: absolute; inset: 0; background: rgba(0,0,0,0.36); display: flex; align-items: flex-end; padding: 8px">
    <div role="dialog" aria-modal="true" aria-label="Share your age range" style="width: 100%; box-sizing: border-box; background: {{t.surface}}; border-radius: 38px; padding: 28px 20px 20px; display: flex; flex-direction: column; gap: 18px; text-align: center; box-shadow: 0 20px 60px rgba(0,0,0,0.3)">
      <div style="display: flex; flex-direction: column; align-items: center; gap: 10px">
        ''' + (APPICON % (52, 52)) + '''
        <span style="font-size: 20px; font-weight: 700; letter-spacing: -0.015em">Share Your Age Range?</span>
        <span style="font-size: 15px; line-height: 1.45; color: {{t.sec}}">WikiThis is asking if you’re 18 or older. Only the range is shared, never your birthday.</span>
      </div>
      <div style="display: flex; flex-direction: column; gap: 10px">
        <button type="button" onClick="{{share}}" style="''' + BTN_P + '''">Share Age Range</button>
        <button type="button" onClick="{{decline}}" style="''' + BTN_S + '''">Don’t Share</button>
      </div>
    </div>
  </div>
</sc-if>''')
js = THEME + r"""  constructor(p) { super(p); this.state = { step: p.step || 'intro', via: 'apple', who: 'me' }; }
  renderVals() {
    const t = this.theme();
    const s = this.state.step, web = !!this.props.web;
    const who = [['me', 'Just me', 'Every topic at full depth.'], ['kid', 'Me and a kid', 'A kid version of each topic, plus a short brief for you.']].map(([id, label, sub], i) => {
      const on = this.state.who === id;
      return { label, sub, on: on ? 'true' : 'false', line: i === 0 ? t.sep : 'transparent', pick: () => this.setState({ who: id }),
        radio: 'flex: none; width: 24px; height: 24px; border-radius: 12px; box-sizing: border-box; border: ' + (on ? '7px solid ' + t.label : '1.5px solid ' + t.sep) };
    });
    return { t, who, dot: this.chk(true, t),
      showIntro: s === 'intro' || s === 'sheet', introIos: !web && (s === 'intro' || s === 'sheet'), introWeb: web && s === 'intro',
      showSheet: s === 'sheet', showSaved: s === 'saved', showSelf: s === 'self', showUnder: s === 'under',
      source: this.state.via === 'apple' ? 'From your Apple Account. We won’t ask again.' : 'You confirmed it. We won’t ask again.',
      ask: () => this.setState({ step: 'sheet' }),
      share: () => this.setState({ step: 'saved', via: 'apple' }),
      decline: () => this.setState({ step: 'self' }),
      adult: () => this.setState({ step: 'saved', via: 'self' }),
      under: () => this.setState({ step: 'under' }),
      restart: () => this.setState({ step: 'intro' }) };
  }"""
files['Welcome'] = page('Welcome', body, js, '{"dark":{"editor":"boolean","default":false},"step":{"editor":"enum","options":["intro","sheet","saved","self","under"],"default":"intro"},"web":{"editor":"boolean","default":false},"$preview":{"width":390,"height":844}}')
files['WelcomeWeb'] = page('Welcome (web)', '<div style="width: 390px; height: 844px"><dc-import name="Welcome" web="{{ true }}" hint-size="390px,844px"></dc-import></div>', "  renderVals() { return {}; }", '{"$preview":{"width":390,"height":844}}')

# ---------------------------------------------------------------- dark wrappers
THEMED = ['Welcome', 'Tonight', 'Building', 'Topic', 'Play', 'Receipts', 'Together', 'TeachBack', 'Mission', 'Map', 'Done', 'Membership']
for n in THEMED:
    files['Dark' + n] = page(n + ' (dark)', '<div style="width: 390px; height: 844px; background: #000000"><dc-import name="' + n + '" dark="{{ true }}" hint-size="390px,844px"></dc-import></div>', "  renderVals() { return {}; }", '{"$preview":{"width":390,"height":844}}')

for k, v in files.items():
    open(os.path.join(OUT, k + '.dc.html'), 'w').write(v)

# ---------------------------------------------------------------- canvas index
titles = {'Welcome': 'Welcome · iOS', 'WelcomeWeb': 'Welcome · Web', 'Tonight': 'Tonight', 'Ask': 'Look Closer', 'Building': 'Building', 'Topic': 'Topic', 'Film': 'Film', 'Play': 'Play', 'Receipts': 'Receipts',
          'Together': 'Your Brief', 'TeachBack': 'Teach It Back', 'Mission': 'Spore Print', 'Map': 'Map', 'Done': "That's Tonight", 'Membership': 'Membership'}
why = {
 'Tonight': 'One planned session a night. The app has a clear end.',
 'Ask': 'Point the camera at anything. Safety comes before the answer.',
 'Building': 'You watch the topic get sourced, fact-checked and reviewed for bias.',
 'Topic': 'Five big ideas first. One topic at two depths: for Maya and for you.',
 'Film': 'A short narrated film per idea, paused for a guess so it never goes passive.',
 'Play': 'A small simulation: change one thing and see what happens.',
 'Receipts': 'Tap any sentence: its sources, who checked it, and where experts disagree.',
 'Together': 'Learning with a kid? The AI coaches you: the key idea, the common mix-up, three questions.',
 'TeachBack': 'The kid explains it back. You get one gap to talk about, not a grade.',
 'Mission': 'Every topic ends with something real to do at home.',
 'Map': 'A lasting record of what you have learned, with links between topics.',
 'Done': 'No autoplay and no streaks. The session ends.',
 'Membership': 'One plan per household, held by an adult. No ads, no data sales.',
 'Welcome': 'One question: are you 18+? On iOS, Apple’s Declared Age Range answers it. Saved once, never asked again.',
 'WelcomeWeb': 'In a browser there is no gate. People start learning right away.'}
rowB = ['Welcome', 'WelcomeWeb', 'Tonight', 'Ask', 'Building', 'Topic', 'Film', 'Play', 'Receipts']
rowC = ['Together', 'TeachBack', 'Mission', 'Map', 'Done', 'Membership']
boards = {}
order = []
notes = {'tB': {'x': 0, 'y': 1080, 'text': 'Start, then the evening flow', 'kind': 'title1', 'maxW': 4150},
         'tC': {'x': 0, 'y': 2500, 'text': 'With a kid, and after', 'kind': 'title1', 'maxW': 2740},
         'tD': {'x': 0, 'y': 3920, 'text': 'Dark appearance', 'kind': 'title1', 'maxW': 5560}}
def row(names, y, stick=True):
    for i, n in enumerate(names):
        x = i * 470
        boards[n + '.dc.html'] = {'x': x, 'y': y, 'w': 390, 'h': 844, 'title': titles[n], 'is_interactive': True, 'radius': 48}
        order.append(n + '.dc.html')
        if stick:
            notes['w' + n] = {'x': x, 'y': y + 844 + 30, 'text': why[n], 'w': 390, 'fill': 'gray'}
row(rowB, 1340); row(rowC, 2760)
for i, n in enumerate(THEMED):
    boards['Dark' + n + '.dc.html'] = {'x': i * 470, 'y': 4180, 'w': 390, 'h': 844, 'title': titles[n] + ' · Dark', 'is_interactive': True, 'radius': 48}
    order.append('Dark' + n + '.dc.html')
idx = {"v": 3, "createdOnFiles": {"v": 1, "at": "2026-12-15T22:20:00Z"}, "title": "WikiThis 2027 · Premium Learning App", "launch": {"view": "canvas"}, "pages": [], "boards": boards, "order": order, "notes": notes, "designSystems": []}
json.dump(idx, open(os.path.join(OUT, 'canvas.json'), 'w'), indent=1)
print('wrote', len(files), 'artboards')
