import QRCode from "qrcode";

export interface QrSvgModel {
  size: number;
  path: string;
}

export function buildQrSvgModel(payload: string, margin = 2): QrSvgModel {
  const qr = QRCode.create(payload, { errorCorrectionLevel: "M" });
  const { size } = qr.modules;
  const total = size + margin * 2;
  const parts: string[] = [];

  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      if (qr.modules.get(row, col)) {
        parts.push(`M${col + margin} ${row + margin}h1v1h-1z`);
      }
    }
  }

  return { size: total, path: parts.join("") };
}
