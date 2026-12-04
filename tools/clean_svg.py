"""Strip ancestor-frame backgrounds from Figma MCP SVG exports.
usage: clean_svg.py <id-prefix> files...   keeps the root->target chain and the target subtree, plus <defs>."""
import sys, xml.etree.ElementTree as ET
NS='http://www.w3.org/2000/svg'; ET.register_namespace('', NS); ET.register_namespace('xlink','http://www.w3.org/1999/xlink')
prefix=sys.argv[1]
def tag(e): return e.tag.split('}')[-1]
for path in sys.argv[2:]:
    tree=ET.parse(path); root=tree.getroot()
    parent={c:p for p in root.iter() for c in p}
    target=next((e for e in root.iter() if tag(e)=='g' and e.get('id','').startswith(prefix)), None)
    if target is None: print('NO TARGET', path); continue
    chain=set(); n=target
    while n is not root: chain.add(n); n=parent[n]
    def prune(node):
        for c in list(node):
            if c in chain:
                if c is not target: prune(c)
            elif tag(c)!='defs': node.remove(c)
    prune(root)
    tree.write(path, encoding='utf-8', xml_declaration=False)
    print('cleaned', path)
