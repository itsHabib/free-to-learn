-- Your gauge link dissector for Wireshark (lesson 10).
-- Run it with:
--   tshark -X lua_script:gauge.lua -r captures/gauge-b.pcapng \
--     -T fields -e frame.number -e gauge.seq
-- Needs Wireshark 4.4 or later (Lua 5.4). Register the same field
-- names as your gauge.mjs so the two can be compared field by field.

local gauge = Proto("gauge", "Gauge Link")

-- One ProtoField per field, for example:
--   local f_seq = ProtoField.uint16("gauge.seq", "Sequence number")
gauge.fields = {}

-- Decode one whole message (all of `tvb`) and add it to `tree`.
local function dissect_message(tvb, pinfo, tree)
  pinfo.cols.protocol = "GAUGE"
  local subtree = tree:add(gauge, tvb())
  -- not written yet
  return tvb:len()
end

-- For TCP: the whole length, in bytes, of the message that starts at
-- `offset`. dissect_tcp_pdus calls it with at least `min` bytes there.
local function message_length(tvb, pinfo, offset)
  return 0 -- not written yet
end

local udp_port = Field.new("udp.srcport")

function gauge.dissector(tvb, pinfo, tree)
  if udp_port() then
    return dissect_message(tvb, pinfo, tree)
  end
  -- Arguments: tvb, tree, min, the length function, the message
  -- function. min, here 1, is the fixed part of a message: make it
  -- enough bytes that message_length can always read the length.
  dissect_tcp_pdus(tvb, tree, 1, message_length, dissect_message)
  return tvb:len()
end

DissectorTable.get("tcp.port"):add(7400, gauge)
DissectorTable.get("udp.port"):add(7401, gauge)
