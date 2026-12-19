import { accumulateCrc } from "./crc.js";

export const encodePacket = ({
  magic,
  sequence,
  systemId,
  componentId,
  messageId,
  payload,
  crcExtra,
}: {
  magic: number;
  sequence: number;
  systemId: number;
  componentId: number;
  messageId: number;
  payload: Uint8Array;
  crcExtra: number;
}): Uint8Array => {
  const isV2 = magic === 0xfd;
  const payloadLength = payload.length;
  const totalLength = (isV2 ? 10 : 6) + payloadLength + 2;
  const buffer = new Uint8Array(totalLength);

  let i = 0;
  buffer[i++] = magic;
  buffer[i++] = payloadLength;

  if (isV2) {
    buffer[i++] = 0;
    buffer[i++] = 0;
    buffer[i++] = sequence;
    buffer[i++] = systemId;
    buffer[i++] = componentId;
    buffer[i++] = messageId & 0xff;
    buffer[i++] = (messageId >> 8) & 0xff;
    buffer[i++] = (messageId >> 16) & 0xff;
  } else {
    buffer[i++] = sequence;
    buffer[i++] = systemId;
    buffer[i++] = componentId;
    buffer[i++] = messageId & 0xff;
  }

  buffer.set(payload, i);
  i += payloadLength;

  let crc = 0xffff;
  for (let j = 1; j < i; j++) {
    const byte = buffer[j];
    if (byte !== undefined) crc = accumulateCrc(crc, byte);
  }
  crc = accumulateCrc(crc, crcExtra);

  buffer[i++] = crc & 0xff;
  buffer[i++] = (crc >> 8) & 0xff;

  return buffer;
};
