-- The bell buoy dissector: the worked example of lesson 10.
-- Run it with:
--   tshark -X lua_script:examples/bell.lua -r captures/bell.pcapng \
--     -T fields -e frame.number -e bell.type -e bell.seq
-- Needs Wireshark 4.4 or later (Lua 5.4). The field names are the
-- ones examples/bell.mjs uses.

local bell = Proto("bell", "Bell buoy")

local types = { [1] = "ring", [2] = "note", [3] = "lamp" }
local status = { [0] = "bad", [1] = "good", [2] = "unverified" }

local f = {
  type = ProtoField.uint8("bell.type", "Type", base.DEC, types),
  seq = ProtoField.uint8("bell.seq", "Sequence"),
  length = ProtoField.uint16("bell.length", "Payload length"),
  sum = ProtoField.uint8("bell.sum", "Sum", base.HEX),
  sum_status = ProtoField.uint8("bell.sum.status", "Sum status",
    base.DEC, status),
  strikes = ProtoField.uint8("bell.strikes", "Strikes"),
  swell = ProtoField.uint16("bell.swell", "Swell, centimetres"),
  note = ProtoField.string("bell.note", "Note"),
  lamp = ProtoField.uint8("bell.lamp", "Lamp"),
}
bell.fields = { f.type, f.seq, f.length, f.sum, f.sum_status,
  f.strikes, f.swell, f.note, f.lamp }

-- The 8-bit sum of the first n bytes.
local function sum8(tvb, n)
  local sum = 0
  for i = 0, n - 1 do
    sum = (sum + tvb(i, 1):uint()) & 0xff
  end
  return sum
end

local function payload(tvb, tree, kind, at, length)
  if kind == 1 and length >= 3 then
    tree:add(f.strikes, tvb(at, 1))
    tree:add_le(f.swell, tvb(at + 1, 2))
  elseif kind == 2 then
    tree:add(f.note, tvb(at, length))
  elseif kind == 3 and length >= 1 then
    tree:add(f.lamp, tvb(at, 1))
  end
end

function bell.dissector(tvb, pinfo, tree)
  if tvb:len() < 5 then return 0 end
  local length = tvb(2, 2):le_uint()
  local finish = 4 + length
  if finish + 1 > tvb:len() then return 0 end
  pinfo.cols.protocol = "BELL"
  local kind = tvb(0, 1):uint()
  local t = tree:add(bell, tvb(0, finish + 1))
  t:add(f.type, tvb(0, 1))
  t:add(f.seq, tvb(1, 1))
  t:add_le(f.length, tvb(2, 2))
  payload(tvb, t, kind, 4, length)
  local sum = tvb(finish, 1):uint()
  t:add(f.sum, tvb(finish, 1))
  local good = sum8(tvb, finish) == sum and 1 or 0
  t:add(f.sum_status, good):set_generated()
  return finish + 1
end

DissectorTable.get("udp.port"):add(7300, bell)
