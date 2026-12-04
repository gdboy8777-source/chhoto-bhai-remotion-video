import re, json
def load_units(path):
    paras=[p.strip() for p in open(path,encoding='utf-8').read().split('\n') if p.strip()]
    units=[]
    for pi,p in enumerate(paras):
        p=p.replace('**','')
        # split into sentences keeping closing quotes
        parts=re.findall(r'[^।?!]+[।?!]*[”"]?|[^।?!]+$',p)
        parts=[x.strip() for x in parts if x.strip()]
        # merge fragments that are only punctuation/quotes
        merged=[]
        for x in parts:
            if merged and len(re.sub(r'[\s“”"।?!,]','',x))<2: merged[-1]+=' '+x
            else: merged.append(x)
        for si,x in enumerate(merged):
            units.append(dict(text=x,para=pi,first=(si==0),quote=x.startswith('“') or x.startswith('"')))
    return units
def nchars(t): return len(re.sub(r'[\s“”"।?!,.\-–…]','',t))
