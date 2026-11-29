import sys, pathlib, xml.etree.ElementTree as E
p=pathlib.Path(sys.argv[1])
ns="http://schemas.android.com/apk/res/android"
E.register_namespace("android",ns)
a=E.parse(p)
b=E.parse(pathlib.Path(__file__).with_name("AndroidManifest.xml"))
root=a.getroot()
app=root.find("application")
assert app is not None
for node in b.getroot():
    if node.tag=="application":
        for child in node:
            app.append(child)
    else:
        root.append(node)
a.write(p,encoding="utf-8",xml_declaration=True)
