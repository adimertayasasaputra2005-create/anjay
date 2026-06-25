import QRCode from 'qrcode';

export async function generateQrDataUrl(token) {
  return QRCode.toDataURL(token, { width: 360, margin: 2 });
}

export async function generateQrBuffer(token) {
  return QRCode.toBuffer(token, { width: 360, margin: 2 });
}
