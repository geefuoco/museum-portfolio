local function file(name) return app.fs.joinPath(app.params.dir,name) end
local input=assert(io.open(file('turn.json'),'r'))
local poses=json.decode(input:read('*a'))
input:close()
local master=assert(app.open(file('visitor-d1-a.aseprite')))
local s=Sprite(master.width,master.height,ColorMode.RGB)
s:setPalette(master.palettes[1])
local pal=Palette(s.palettes[1])
local layers={}
for i,source in ipairs(master.layers) do
 local layer=i==1 and s.layers[1] or s:newLayer()
 layer.name=source.name
 layers[i]=layer
end
master:close()
for j=2,#poses do s:newEmptyFrame() end

-- Last row of rolled denim on the left and right halves of each drawing.
local cuffs={{65,65},{65,64},{65,65},{64,65},{65,65},{65,63},{65,65},{63,65}}
local function layerFor(x,y,v,dir,boxes)
 local split=dir==6 and 25 or dir==8 and 23 or 24
 if y>cuffs[dir][x<split and 1 or 2] then return 1 end
 if y>=45 then
  if v==4 or v==5 then return 4 end
  if v==1 and y<=51 then
   if dir==1 and x<=25 or dir==5 and x>=22 then return 4 end
   if dir~=1 and dir~=5 and (x<=20 or x>=27) then return 4 end
  end
  return 2
 end
 if y>=26 then
  if v==4 or v==5 then return 5 end
  if v==11 or v==12 then return 2 end
  return 3
 end
 if v==6 then return 9 end
 for _,box in ipairs(boxes) do
  if x>=box[1] and x<=box[2] and y>=box[3] and y<box[3]+4 and v==1 then return 8 end
 end
 if v==4 or v==5 or (y>=22 and #boxes>0) then return 6 end
 return 7
end

for j,pose in ipairs(poses) do
 local images={}
 for i in ipairs(layers) do images[i]=Image(s.spec) end
 local dir=j>24 and 6 or (j-1)%8+1
 for r,row in ipairs(pose.rows) do
  for c,v in ipairs(row) do
   if v>0 then
    local i=layerFor(c-1,r-1,v,dir,pose.boxes)
    if i>=8 then images[6]:drawPixel(c-1,r+3,pal:getColor(4).rgbaPixel) end
    images[i]:drawPixel(c-1,r+3,pal:getColor(v).rgbaPixel)
   end
  end
 end
 for i,im in ipairs(images) do if not im:isEmpty() then s:newCel(layers[i],j,im,Point(0,0)) end end
 s.frames[j].duration=j>24 and (j==25 and 0.35 or 1.35) or 0.18
end
for i,label in ipairs({'Turn','Half blink','Closed'}) do s:newTag(i*8-7,i*8).name=label end
s:newTag(25,26).name='At the painting'
local path=file('visitor-d2.aseprite')
s:saveAs(path)
s:close()
s=assert(app.open(path))
local sheet=Image(s.width*8,s.height*4,ColorMode.RGB)
for j=1,#poses do sheet:drawSprite(s,j,Point(s.width*((j-1)%8),s.height*((j-1)//8))) end
sheet:saveAs(file('visitor-d2.png'))
print("Exported D2 from "..#s.layers.." layers and "..#s.frames.." frames in "..tostring(app.version))
s:close()

-- Standalone playback proof. Keep the cel grid integer-scaled with a constant background.
local reel=Sprite(192,320,ColorMode.INDEXED)
local colors=Palette(17)
colors:setColor(0,Color{r=0,g=0,b=0,a=0})
local lookup={}
for i=1,15 do
 colors:setColor(i,pal:getColor(i))
 lookup[pal:getColor(i).rgbaPixel]=i
end
colors:setColor(16,Color{r=217,g=252,b=233})
reel:setPalette(colors)
for i,entry in ipairs({{2,350},{10,40},{18,70},{10,40},{2,320},{3,250},{4,250},{5,250},{6,420},{7,250},{0,250},{1,250}}) do
 if i>1 then reel:newEmptyFrame() end
 local im=Image(reel.spec)
 im:clear(16)
 for y=0,79 do for x=0,47 do
  local ink=lookup[sheet:getPixel((entry[1]%8)*48+x,(entry[1]//8)*80+y)]
  if ink then
   for a=0,3 do for b=0,3 do im:drawPixel(4*x+a,4*y+b,ink) end end
  end
 end end
 reel:newCel(reel.layers[1],i,im,Point(0,0))
 reel.frames[i].duration=entry[2]/1000
end
reel:saveAs(file('visitor-d2-turn.gif'))
reel:close()
