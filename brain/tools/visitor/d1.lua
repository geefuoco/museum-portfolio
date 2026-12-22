local path=app.params.dir
local function file(name) return app.fs.joinPath(path,name) end
local source=assert(io.open(file('d1-map.json'),'r'))
local input=json.decode(source:read('*a'))
source:close()
for idx,name in ipairs({'visitor-d1-a','visitor-d1-b'}) do
 local b=idx==2
 local w,h = b and 36 or 48, b and 54 or 80
 local s = Sprite(w,h,ColorMode.RGB)
 local pal=Palette(#input.colors)
 pal:setColor(0,Color{r=0,g=0,b=0,a=0})
 for k,hex in ipairs(input.colors) do
  if k>1 then pal:setColor(k-1, Color{r=tonumber(hex:sub(1,2),16),g=tonumber(hex:sub(3,4),16),b=tonumber(hex:sub(5,6),16)}) end
 end
 s:setPalette(pal)
 local layers={}
 for i,label in ipairs({'Sneakers','Denim','Tee and jacket','Cuffs and hands','Neck','Face','Hair','Gaze','Eye light'}) do
  local layer=i==1 and s.layers[1] or s:newLayer()
  layer.name=label
  layers[i]=layer
 end
 for j=2,4 do s:newEmptyFrame() end
 for j=1,4 do
  local side=j%2==0
  local m=input.models[(idx-1)*2+(side and 2 or 1)]
  local images={}
  for i,layer in ipairs(layers) do images[i]=Image(s.spec) end
  local function part(x,y,v)
   if y>=(b and 43 or 65) then return 1 end
   if y>=(b and 35 or 44) then
    if (v==4 or v==5 or v==15) or (v==1 and y<(b and 39 or 51) and (x<=(side and 15 or (b and 11 or 9)) or (not side and x>=(b and 20 or 20)))) then return 4 end
    if b and y==35 then return 3 end
    return 2
   end
   if y>=(b and 27 or 26) then
    if (v==4 or v==5 or v==15) and y<=(b and 29 or 30) then return 5 end
    return 3
   end
   if v==6 then return 9 end
   if y>=(b and 16 or 15) and y<=(b and 22 or 21) and x>=(side and (b and 21 or 18) or (b and 14 or 13)) and x<=(side and (b and 26 or 22) or (b and 24 or 22)) and v==1 then return 8 end
   if v==4 or v==5 or v==15 or (y>=(b and 23 or 22) and x>=(side and 14 or 12)) then return 6 end
   return 7
  end
  for r,row in ipairs(m.rows) do
   for c,v in ipairs(row) do
    if v>0 then
     local i=part(c-1,r-1,v)
     local x=(b and 2 or 9)+c-1
     local y=(b and 3 or 4)+r-1
     if i==9 then images[6]:drawPixel(x,y,pal:getColor(4).rgbaPixel) end
     if i==8 then images[6]:drawPixel(x,y,pal:getColor(4).rgbaPixel) end
     if j<=2 or i~=9 then images[i]:drawPixel(x,y,pal:getColor(v).rgbaPixel) end
    end
   end
  end
  for i,im in ipairs(images) do if not im:isEmpty() then s:newCel(layers[i],j,im,Point(0,0)) end end
  s.frames[j].duration=0.7
 end
 s:newTag(1,2).name='Concept eyes'
 s:newTag(3,4).name='Without eye light'
 s:saveAs(file(name..'.aseprite'))
 s:close()
 s=assert(app.open(file(name..'.aseprite')))
 local strip=Image(w*4,h,ColorMode.RGB)
 for j=1,4 do strip:drawSprite(s,j,Point(w*(j-1),0)) end
 strip:saveAs(file(name..'.png'))
 print("Exported "..name.." from "..#s.layers.." layers and "..#s.frames.." frames in "..tostring(app.version))
 s:close()
end
