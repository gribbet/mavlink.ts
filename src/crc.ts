export const accumulateCrc = (crc: number, byte: number) => {
  let temporary = byte ^ (crc & 0xff);
  temporary ^= (temporary << 4) & 0xff;
  return (
    ((crc >> 8) ^ (temporary << 8) ^ (temporary << 3) ^ (temporary >> 4)) &
    0xffff
  );
};
