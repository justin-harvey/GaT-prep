import json,urllib.parse
from frame import box
def L(i,c,w): return {"id":i,"source":{"type":"mapLayer","mapLayerId":i},"drawingInfo":{"showLabels":False,"renderer":{"type":"simple","symbol":{"type":"esriSLS","style":"esriSLSSolid","color":c+[255],"width":w}}}}
d=[L(38,[0,160,0],2),L(37,[255,0,255],1.5),L(33,[255,0,0],4.2),L(29,[255,0,0],6),L(30,[0,0,255],5.6),L(31,[0,0,255],5.2),L(32,[0,0,0],4.2)]
q=urllib.parse.quote(json.dumps(d,separators=(',',':')))
for i,j in [(0,0),(1,0),(0,1),(1,1),(2,1),(0,2),(1,2),(2,2)]:
    b=','.join('%.4f'%v for v in box(i,j))
    u=f"https://carto.nationalmap.gov/arcgis/rest/services/transportation/MapServer/export?bbox={b}&bboxSR=3857&imageSR=3857&size=1200,990&format=png24&dynamicLayers={q}&f=image"
    print(i,j,len(u)); 
    if (i,j)==(1,1): print(u)
