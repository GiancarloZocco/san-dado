import json,base64,struct
for src,name,keep in [('modelli/wizard.gltf','wizard',['Idle','Idle_Weapon','Run','Run_Weapon','Staff_Attack','Spell1','Spell2','Walk','RecieveHit']),('modelli/orc.gltf','orc',['Idle','HitReact','Walk','Punch','Run','Duck'])]:
    j=json.load(open(src))
    assert len(j['buffers'])==1
    bin_=base64.b64decode(j['buffers'][0]['uri'].split(',',1)[1]); del j['buffers'][0]['uri']
    tex={}
    for m in j['materials']:
        p=m.get('pbrMetallicRoughness',{})
        t=p.pop('baseColorTexture',None)
        if t is not None:
            im=j['images'][j['textures'][t['index']]['source']]
            if 'uri' in im: tex[m['name']]=im['uri']
            else:
                bv=j['bufferViews'][im['bufferView']]; o=bv.get('byteOffset',0)
                tex[m['name']]='data:%s;base64,'%im['mimeType']+base64.b64encode(bin_[o:o+bv['byteLength']]).decode()
    for k in ('images','textures','samplers'): j.pop(k,None)
    j['animations']=[a for a in j['animations'] if a['name'].split('|')[-1] in keep]
    for a in j['animations']: a['name']=a['name'].split('|')[-1]
    js=json.dumps(j,separators=(',',':')).encode(); js+=b' '*(-len(js)%4); bin_+=b'\0'*(-len(bin_)%4)
    glb=struct.pack('<4sII',b'glTF',2,28+len(js)+len(bin_))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(bin_),b'BIN\0')+bin_
    open(f'src/{name}.js','w').write('export default '+json.dumps({'glb':base64.b64encode(glb).decode(),'tex':tex}))
    print(name,len(glb),list(tex))
