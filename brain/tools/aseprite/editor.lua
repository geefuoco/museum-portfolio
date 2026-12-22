local function file(name)
  return app.fs.joinPath(app.params.dir, name)
end

local headings = {"right", "down-right", "down", "down-left", "left", "up-left", "up", "up-right"}
local columns = 11
local sheetFrames = #headings * columns

local function paint(s, edit)
  local layer
  for _, candidate in ipairs(s.layers) do
    if candidate.name == edit.layer then layer = candidate end
  end
  assert(layer and layer.isImage, "Missing regular layer " .. edit.layer)
  assert(s.frames[edit.frame], "Unknown destination frame")
  local source = layer:cel(edit.fromFrame or edit.frame)
  local image = Image(s.spec)
  if edit.fromFrame then assert(source and not edit.clear, "Missing source cel or conflicting clear") end
  if source and not edit.clear then
    image:drawImage(source.image, Point(source.position.x + (edit.dx or 0), source.position.y + (edit.dy or 0)))
  end
  for _, stroke in ipairs(edit.strokes or {}) do
    local ink = 0
    if stroke.color ~= 0 then
      assert(stroke.color < #s.palettes[1], "Missing swatch")
      ink = s.palettes[1]:getColor(stroke.color).rgbaPixel
    end
    for _, run in ipairs(stroke.runs) do
      local first, y, last = run[1], run[2], run[3] or run[1]
      assert(first <= last and last < s.width and y < s.height, "Stroke outside canvas")
      for x = first, last do image:drawPixel(x, y, ink) end
    end
  end
  local old = layer:cel(edit.frame)
  if old then s:deleteCel(old) end
  if not image:isEmpty() then s:newCel(layer, edit.frame, image, Point(0, 0)) end
end

local function run()
  local job = assert(io.open(file("job.json"), "r"))
  local req = json.decode(job:read("*a"))
  job:close()
  local path = file("work.aseprite")
  if req.tool == "new_walk" then
    local s = Sprite(30, 48, ColorMode.RGB)
    local names = {}
    for i, name in ipairs(req.layers) do
      assert(not names[name], "Duplicate layer")
      names[name] = true
      local layer = i == 1 and s.layers[1] or s:newLayer()
      layer.name = name
    end
    for i = 2, req.frames do s:newEmptyFrame() end
    for _, f in ipairs(s.frames) do f.duration = req.milliseconds / 1000 end
    if req.frames == sheetFrames then
      for i, heading in ipairs(headings) do
        local start = (i - 1) * columns + 2
        s:newTag(start, start + 7).name = heading
      end
    else
      assert(not req.columns, "The eleven-column layout requires 88 frames")
      s:newTag(1, req.frames).name = req.name
    end
    local palette = Palette(#req.colors + 1)
    palette:setColor(0, Color{r=0,g=0,b=0,a=0})
    for i, hex in ipairs(req.colors) do
      palette:setColor(i, Color{r=tonumber(hex:sub(1,2),16), g=tonumber(hex:sub(3,4),16), b=tonumber(hex:sub(5,6),16)})
    end
    s:setPalette(palette)
    s:saveAs(path)
    s:close()
  end
  local s = assert(app.open(path), "Failed to read animation")
  local cardinal = s.width == 48 and s.height == 80 and #s.frames == 80
  local legacy = s.width == 30 and s.height == 48 and #s.frames <= sheetFrames
  assert((cardinal or legacy) and s.colorMode == ColorMode.RGB, "Expected a 30x48 or four-direction 48x80 RGB walk")
  if req.tool == "paint_cels" then
    for _, edit in ipairs(req.edits) do paint(s, edit) end
    s:saveAs(path)
    s:close()
    s = assert(app.open(path), "Failed to reopen edited animation")
  end
  local width = cardinal and 20 or #s.frames == sheetFrames and columns or #s.frames
  local meta = {version=tostring(app.version),frames=#s.frames,columns=width,tags={},layers={},milliseconds={},colors={},cels=#s.cels}
  for _, tag in ipairs(s.tags) do
    table.insert(meta.tags, {name=tag.name,first=tag.fromFrame.frameNumber,last=tag.toFrame.frameNumber})
  end
  for _, layer in ipairs(s.layers) do table.insert(meta.layers, layer.name) end
  for _, f in ipairs(s.frames) do table.insert(meta.milliseconds, math.floor(f.duration*1000+0.5)) end
  for i = 1, #s.palettes[1]-1 do
    local c = s.palettes[1]:getColor(i)
    table.insert(meta.colors, string.format("%02x%02x%02x",c.red,c.green,c.blue))
  end
  if req.tool == "inspect_walk" or req.tool == "export_walk" then
    local first, last = req.frame or 1, req.frame or #s.frames
    if req.row then
      assert(not req.frame, "Choose either a row or a frame")
      first = (req.row-1) * width + 1
      last = first + width - 1
    end
    assert(s.frames[last], "Frame outside walk")
    local count = last - first + 1
    local img = Image(math.min(width, count)*s.width, math.ceil(count/width)*s.height, ColorMode.RGB)
    for i = first,last do
      local pos = i - first
      img:drawSprite(s, i, Point((pos % width) * s.width, math.floor(pos / width) * s.height))
    end
    local visible = {}
    local matte = app.pixelColor.rgba(153,132,116,255)
    for p in img:pixels() do
      if app.pixelColor.rgbaA(p()) ~= 0 then
        local index = first + math.floor(p.y / s.height)*width + math.floor(p.x / s.width)
        visible[index] = true
      elseif req.matte then
        p(matte)
      end
    end
    local empty = {}
    for i = first, last do
      if not visible[i] then table.insert(empty, i) end
    end
    if #empty > 0 then meta.emptyFrames = empty end
    if req.tool == "export_walk" then img:saveAs(file("strip.png")) end
    local zoom = req.zoom or 1
    if zoom > 1 then img:resize(img.width*zoom,img.height*zoom) end
    img:saveAs(file("preview.png"))
  end
  return meta
end

local ok, result = pcall(run)
print("MUSEUM " .. json.encode(ok and result or {error=tostring(result)}))
