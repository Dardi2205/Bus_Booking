import QRCode from 'qrcode'

export async function generateQRCode(data: string): Promise<string> {
  return QRCode.toDataURL(data, {
    errorCorrectionLevel: 'H',
    width: 300,
    margin: 2,
    color: {
      dark: '#185FA5',
      light: '#FFFFFF',
    },
  })
}
