local function file(name) return app.fs.joinPath(app.params.dir,name) end
local stream=assert(io.open(file('walk.json'),'r'))
local input=json.decode(stream:read('*a'))
stream:close()
local src=assert(app.open(file('visitor-d2.aseprite')))
local pal=Palette(src.palettes[1])
src:close()
local s=Sprite(48,80,ColorMode.RGB)
s:setPalette(pal)
local layers={}
for i,name in ipairs(input.layers) do
 local layer=i==1 and s.layers[1] or s:newLayer()
 layer.name=name
 layers[i]=layer
end
for j,frame in ipairs(input.frames) do
 if j>1 then s:newEmptyFrame() end
 for i,rows in ipairs(frame) do
  local image=Image(s.spec)
  for y,line in ipairs(rows) do
   for x=1,#line do
    local ink=tonumber(string.sub(line,x,x),16)
    if ink>0 then image:drawPixel(x-1,y-1,pal:getColor(ink).rgbaPixel) end
   end
  end
  if not image:isEmpty() then s:newCel(layers[i],j,image,Point(0,0)) end
 end
 s.frames[j].duration=input.holds[(j-1)%#input.holds+1]/1000
end
local n=#input.holds
for i,name in ipairs(input.headings) do
 local start=(i-1)*n
 s:newTag(start+1,start+input.idles).name=name..' idle'
 s:newTag(start+input.idles+1,start+n).name=name
end
s:saveAs(file('visitor-four.aseprite'))
s:close()

-- Render the saved cels side by side at integer scale with no interpolation.
local doc=assert(app.open(file('visitor-four.aseprite')))
local colors=Palette(17)
local index={}
colors:setColor(0,Color{r=0,g=0,b=0,a=0})
for i=1,15 do
 local c=pal:getColor(i)
 colors:setColor(i,c)
 index[c.rgbaPixel]=i
end
colors:setColor(16,Color{r=217,g=252,b=233})
local function preview(name,start,count)
 local z=3
 local reel=Sprite(#input.headings*48*z,80*z,ColorMode.INDEXED)
 reel:setPalette(colors)
 for i=1,count do
  if i>1 then reel:newEmptyFrame() end
  local frame=Image(#input.headings*48,80,ColorMode.RGB)
  for j=1,#input.headings do
   frame:drawSprite(doc,(j-1)*n+start+i,Point(48*(j-1),0))
  end
  local im=Image(reel.spec)
  im:clear(16)
  for y=0,79 do for x=0,frame.width-1 do
   local c=index[frame:getPixel(x,y)]
   if c then
    for u=0,z-1 do for v=0,z-1 do im:drawPixel(z*x+u,z*y+v,c) end end
   end
  end end
  reel:newCel(reel.layers[1],i,im,Point(0,0))
  local ms=input.holds[start+i]
  reel.frames[i].duration=math.floor(ms/10+0.5)/100
 end
 reel:saveAs(file('visitor-four-'..name..'.gif'))
 reel:close()
end
preview('idle',0,input.idles)
preview('walk',input.idles,n-input.idles)
doc:close()
