// Bounded course adapter, not a claim of full Node Buffer compatibility.
export class CourseBuffer extends Uint8Array {
  static alloc(n){return new CourseBuffer(n);}
  static from(value,encoding='utf8'){
    if(typeof value!=='string')return new CourseBuffer(value);
    if(encoding==='hex'){
      if(value.length%2||!/^[0-9a-f]*$/i.test(value))throw Error('Buffer adapter: invalid hex.');
      return new CourseBuffer(value.match(/../g)?.map(v=>parseInt(v,16))??[]);
    }
    if(!['utf8','utf-8','ascii'].includes(encoding))throw Error('Browser adapter unavailable: use Node for '+encoding);
    return new CourseBuffer(new TextEncoder().encode(value));
  }
  static concat(values){const result=new CourseBuffer(values.reduce((n,v)=>n+v.length,0));let offset=0;for(const v of values){result.set(v,offset);offset+=v.length;}return result;}
  static byteLength(value,encoding='utf8'){return typeof value==='string'?CourseBuffer.from(value,encoding).length:value.byteLength;}
  static isBuffer(value){return value instanceof CourseBuffer;}
  view(){return new DataView(this.buffer,this.byteOffset,this.byteLength);}
  readUInt8(offset=0){if(!Number.isInteger(offset)||offset<0||offset>=this.length)throw Error('uint8 offset');return this[offset];}
  readUint8(offset=0){return this.readUInt8(offset);}
  writeUInt8(value,offset=0){if(!Number.isInteger(value)||value<0||value>255||!Number.isInteger(offset)||offset<0||offset>=this.length)throw Error('uint8 range/offset');this[offset]=value;return offset+1;}
  writeUint8(v,o=0){return this.writeUInt8(v,o);}
  readUInt32BE(offset=0){return this.view().getUint32(offset,false);}
  readUInt16BE(offset=0){return this.view().getUint16(offset,false);}
  writeUInt32BE(value,offset=0){if(!Number.isInteger(value)||value<0||value>4294967295)throw Error('uint32 range');this.view().setUint32(offset,value,false);return offset+4;}
  writeUInt16BE(value,offset=0){if(!Number.isInteger(value)||value<0||value>65535)throw Error('uint16 range');this.view().setUint16(offset,value,false);return offset+2;}
  readUint32BE(offset=0){return this.readUInt32BE(offset);}
  readUint16BE(offset=0){return this.readUInt16BE(offset);}
  writeUint32BE(v,o=0){return this.writeUInt32BE(v,o);}
  writeUint16BE(v,o=0){return this.writeUInt16BE(v,o);}
  write(text,offset=0){const bytes=CourseBuffer.from(text),n=Math.min(bytes.length,this.length-offset);this.set(bytes.subarray(0,n),offset);return n;}
  copy(target,offset=0){const n=Math.min(this.length,target.length-offset);target.set(this.subarray(0,n),offset);return n;}
  equals(other){return this.length===other.length&&this.every((v,n)=>v===other[n]);}
  toString(encoding='utf8',start=0,end=this.length){const bytes=this.subarray(start,end);if(encoding==='hex')return [...bytes].map(x=>x.toString(16).padStart(2,'0')).join('');if(encoding==='ascii')return String.fromCharCode(...bytes.map(x=>x&127));if(!['utf8','utf-8'].includes(encoding))throw Error('Browser encoding unavailable; use Node.');return new TextDecoder('utf-8',{ignoreBOM:true}).decode(bytes);}
  toJSON(){return {type:'Buffer',data:[...this]};}
}
