from PIL import Image,ImageDraw
import glob,os
f=sorted(glob.glob('s_??.png'),key=lambda p:int(p[2:4]))[:13];W,H=260,520
o=Image.new('RGB',(W*5,H*3))
for i,p in enumerate(f):
    im=Image.open(p).convert('RGB').resize((W,H));ImageDraw.Draw(im).text((6,40),str(i),fill='white');o.paste(im,((i%5)*W,(i//5)*H))
o.save('sheet.png')
