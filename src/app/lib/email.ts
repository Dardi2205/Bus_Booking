import nodemailer from 'nodemailer'

const transportConfig: any = process.env.EMAIL_SERVER_HOST
  ? {
      host: process.env.EMAIL_SERVER_HOST,
      port: Number(process.env.EMAIL_SERVER_PORT ?? 587),
      secure: false,
      auth: {
        user: process.env.EMAIL_SERVER_USER,
        pass: process.env.EMAIL_SERVER_PASSWORD,
      },
    }
  : { jsonTransport: true }

const transporter = nodemailer.createTransport(transportConfig)

interface BookingEmailData {
  to: string
  passengerName: string
  bookingId: string
  tripDetails: {
    origin: string
    destination: string
    departsAt: string
    seatCode: string
  }
  amountPaid: number
}

export async function sendBookingConfirmation(data: BookingEmailData) {
  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: #185FA5; padding: 24px; text-align: center;">
        <h1 style="color: white; margin: 0;">Zhitia Turist</h1>
      </div>
      <div style="padding: 32px; background: #f9fafb;">
        <h2 style="color: #111827;">Booking Confirmed! 🎉</h2>
        <p>Hi ${data.passengerName},</p>
        <p>Your booking has been confirmed. Here are your trip details:</p>
        <div style="background: white; border-radius: 8px; padding: 20px; margin: 20px 0;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr><td style="padding: 8px 0; color: #6b7280;">Route</td><td style="padding: 8px 0; font-weight: 600;">${data.tripDetails.origin} → ${data.tripDetails.destination}</td></tr>
            <tr><td style="padding: 8px 0; color: #6b7280;">Departure</td><td style="padding: 8px 0; font-weight: 600;">${data.tripDetails.departsAt}</td></tr>
            <tr><td style="padding: 8px 0; color: #6b7280;">Seat</td><td style="padding: 8px 0; font-weight: 600;">${data.tripDetails.seatCode}</td></tr>
            <tr><td style="padding: 8px 0; color: #6b7280;">Amount Paid</td><td style="padding: 8px 0; font-weight: 600; color: #185FA5;">€${data.amountPaid.toFixed(2)}</td></tr>
          </table>
        </div>
        <p><a href="${process.env.NEXT_PUBLIC_APP_URL}/booking/${data.bookingId}" style="background: #185FA5; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; display: inline-block;">View Ticket & Download PDF</a></p>
        <p style="color: #6b7280; font-size: 14px;">Booking Reference: ${data.bookingId}</p>
      </div>
    </div>
  `

  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM ?? 'Zhitia Turist <noreply@zhitiaturist.com>',
      to: data.to,
      subject: `Booking Confirmed – ${data.tripDetails.origin} → ${data.tripDetails.destination}`,
      html,
    })

    if (process.env.NODE_ENV === 'development' || !process.env.EMAIL_SERVER_HOST) {
      console.log('📧 Email (console fallback):')
      console.log(`  To: ${data.to}`)
      console.log(`  Subject: Booking Confirmed – ${data.tripDetails.origin} → ${data.tripDetails.destination}`)
      console.log(`  Booking ID: ${data.bookingId}`)
    }

    return info
  } catch (err) {
    console.error('Email send error:', err)
  }
}
