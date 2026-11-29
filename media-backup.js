/* ZIP local de AURION: formato STORE sin dependencias externas ni llamadas de red. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AurionMediaBackup = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const encoder = new TextEncoder();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  const CRC_TABLE = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    CRC_TABLE[n] = c >>> 0;
  }

  function crc32(input) {
    const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
    let crc = 0xFFFFFFFF;
    for (const byte of bytes) crc = CRC_TABLE[(crc ^ byte) & 0xFF] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  function dosDateTime(date = new Date()) {
    const year = Math.max(1980, date.getFullYear());
    return {
      time: (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2),
      date: ((year - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate()
    };
  }

  function header(length, fill) {
    const bytes = new Uint8Array(length);
    fill(new DataView(bytes.buffer));
    return bytes;
  }

  async function createZip(entries) {
    if (!Array.isArray(entries) || !entries.length) throw new Error('El archivo ZIP no contiene elementos.');
    if (entries.length > 60000) throw new Error('El archivo contiene demasiados elementos para el formato ZIP clásico.');
    const localParts = [];
    const centralParts = [];
    let localOffset = 0;
    const stamp = dosDateTime();

    for (const entry of entries) {
      const name = String(entry.name || '');
      if (!name || name.startsWith('/') || name.includes('..') || /[\\\u0000-\u001f]/.test(name)) {
        throw new Error(`Nombre de elemento ZIP no permitido: ${name}`);
      }
      const nameBytes = encoder.encode(name);
      if (nameBytes.length > 65535) throw new Error('Nombre de archivo demasiado largo.');
      const blob = entry.blob instanceof Blob ? entry.blob : new Blob([entry.blob || new Uint8Array()]);
      if (blob.size > 0xFFFFFFFF || localOffset > 0xFFFFFFFF) throw new Error('El ZIP clásico no admite archivos de más de 4 GB.');
      const bytes = new Uint8Array(await blob.arrayBuffer());
      const checksum = crc32(bytes);
      const size = bytes.byteLength;
      const local = header(30 + nameBytes.length, view => {
        view.setUint32(0, 0x04034B50, true);
        view.setUint16(4, 20, true);
        view.setUint16(6, 0x0800, true); // UTF-8
        view.setUint16(8, 0, true); // STORE, sin compresión
        view.setUint16(10, stamp.time, true);
        view.setUint16(12, stamp.date, true);
        view.setUint32(14, checksum, true);
        view.setUint32(18, size, true);
        view.setUint32(22, size, true);
        view.setUint16(26, nameBytes.length, true);
        view.setUint16(28, 0, true);
        new Uint8Array(view.buffer, 30).set(nameBytes);
      });
      localParts.push(local, blob);

      const central = header(46 + nameBytes.length, view => {
        view.setUint32(0, 0x02014B50, true);
        view.setUint16(4, 20, true);
        view.setUint16(6, 20, true);
        view.setUint16(8, 0x0800, true);
        view.setUint16(10, 0, true);
        view.setUint16(12, stamp.time, true);
        view.setUint16(14, stamp.date, true);
        view.setUint32(16, checksum, true);
        view.setUint32(20, size, true);
        view.setUint32(24, size, true);
        view.setUint16(28, nameBytes.length, true);
        view.setUint16(30, 0, true);
        view.setUint16(32, 0, true);
        view.setUint16(34, 0, true);
        view.setUint16(36, 0, true);
        view.setUint32(38, 0, true);
        view.setUint32(42, localOffset, true);
        new Uint8Array(view.buffer, 46).set(nameBytes);
      });
      centralParts.push(central);
      localOffset += local.byteLength + size;
    }

    const centralSize = centralParts.reduce((sum, part) => sum + part.byteLength, 0);
    if (localOffset > 0xFFFFFFFF || centralSize > 0xFFFFFFFF) throw new Error('El archivo resultante supera el límite del formato ZIP clásico.');
    const end = header(22, view => {
      view.setUint32(0, 0x06054B50, true);
      view.setUint16(4, 0, true);
      view.setUint16(6, 0, true);
      view.setUint16(8, entries.length, true);
      view.setUint16(10, entries.length, true);
      view.setUint32(12, centralSize, true);
      view.setUint32(16, localOffset, true);
      view.setUint16(20, 0, true);
    });
    return new Blob([...localParts, ...centralParts, end], { type: 'application/zip' });
  }

  async function readZip(input, options = {}) {
    const maxBytes = Number(options.maxBytes || 300 * 1024 * 1024);
    const archive = input instanceof Uint8Array ? input : new Uint8Array(await input.arrayBuffer());
    if (archive.byteLength > maxBytes) throw new Error('El respaldo multimedia supera el límite de seguridad configurado.');
    if (archive.byteLength < 22) throw new Error('El archivo no parece ser un ZIP válido.');
    const view = new DataView(archive.buffer, archive.byteOffset, archive.byteLength);
    const minEocd = Math.max(0, archive.byteLength - 65557);
    let eocd = -1;
    for (let i = archive.byteLength - 22; i >= minEocd; i--) {
      if (view.getUint32(i, true) === 0x06054B50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error('No se encontró el directorio central del ZIP.');
    if (view.getUint16(eocd + 4, true) !== 0 || view.getUint16(eocd + 6, true) !== 0) throw new Error('No se admiten archivos ZIP divididos en varios volúmenes.');
    const count = view.getUint16(eocd + 10, true);
    const centralSize = view.getUint32(eocd + 12, true);
    let cursor = view.getUint32(eocd + 16, true);
    if (count > 60000 || cursor + centralSize > archive.byteLength) throw new Error('Directorio ZIP fuera de los límites permitidos.');
    const files = new Map();

    for (let index = 0; index < count; index++) {
      if (cursor + 46 > archive.byteLength || view.getUint32(cursor, true) !== 0x02014B50) throw new Error('Entrada del directorio ZIP dañada.');
      const flags = view.getUint16(cursor + 8, true);
      const method = view.getUint16(cursor + 10, true);
      const checksum = view.getUint32(cursor + 16, true);
      const compressedSize = view.getUint32(cursor + 20, true);
      const size = view.getUint32(cursor + 24, true);
      const nameLength = view.getUint16(cursor + 28, true);
      const extraLength = view.getUint16(cursor + 30, true);
      const commentLength = view.getUint16(cursor + 32, true);
      const localOffset = view.getUint32(cursor + 42, true);
      const next = cursor + 46 + nameLength + extraLength + commentLength;
      if (next > archive.byteLength) throw new Error('Nombre o metadatos ZIP truncados.');
      if (flags & 1) throw new Error('El respaldo está cifrado. AURION solo admite respaldos ZIP sin contraseña.');
      if (method !== 0) throw new Error('Este respaldo utiliza compresión ZIP no admitida. Vuelve a exportarlo desde AURION.');
      if (compressedSize !== size) throw new Error('Tamaño ZIP inconsistente.');
      const name = decoder.decode(archive.subarray(cursor + 46, cursor + 46 + nameLength));
      if (!name || name.startsWith('/') || name.includes('..') || /[\\\u0000-\u001f]/.test(name)) throw new Error('El ZIP contiene una ruta de archivo no permitida.');
      if (files.has(name)) throw new Error(`El ZIP contiene una entrada duplicada: ${name}`);
      if (localOffset + 30 > archive.byteLength || view.getUint32(localOffset, true) !== 0x04034B50) throw new Error('Cabecera local ZIP inválida.');
      const localNameLength = view.getUint16(localOffset + 26, true);
      const localExtraLength = view.getUint16(localOffset + 28, true);
      const dataStart = localOffset + 30 + localNameLength + localExtraLength;
      const dataEnd = dataStart + size;
      if (dataEnd > archive.byteLength) throw new Error('Datos ZIP fuera del límite del archivo.');
      const localName = decoder.decode(archive.subarray(localOffset + 30, localOffset + 30 + localNameLength));
      if (localName !== name) throw new Error('El nombre de una entrada no coincide con su cabecera ZIP.');
      const bytes = archive.slice(dataStart, dataEnd);
      if (crc32(bytes) !== checksum) throw new Error(`El archivo ${name} está dañado (CRC no válido).`);
      files.set(name, { name, blob: new Blob([bytes]), size, crc32: checksum });
      cursor = next;
    }
    return files;
  }

  return Object.freeze({ crc32, createZip, readZip });
});
